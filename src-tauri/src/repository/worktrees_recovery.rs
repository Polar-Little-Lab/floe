//! Restoration of paired checkout/registration archives created by FLOE removal.
use super::worktrees::*;
use super::*;
#[derive(Deserialize)]
#[serde(rename_all="camelCase",deny_unknown_fields)]
struct Manifest {
    version:u32, repository:String, name:String, original_path:String,
    metadata_path:String, metadata_digest:String, token:String,
    head_oid:Option<String>, branch:String,
}
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Archive {pub id:String,pub name:String,pub path:String,pub backup_path:String,pub token:Option<String>,pub blocker:Option<String>}
struct Candidate {metadata_backup:PathBuf,checkout_backup:PathBuf,manifest:Manifest,token:String}
fn read(root:&Path,id:&str)->Result<Candidate>{
    if Uuid::parse_str(id).map_err(err)?.to_string()!=id{return Err("INVALID_WORKTREE_ARCHIVE".into());}
    let metadata_backup=root.join(".git").join(format!("branchdesk-removed-worktree-{id}"));
    real_directory(&metadata_backup)?;
    let link=bounded(&metadata_backup.join("checkout-backup.txt"),8192)?;
    let checkout_backup=PathBuf::from(std::str::from_utf8(&link).map_err(err)?);
    if !checkout_backup.is_absolute(){return Err("INVALID_WORKTREE_ARCHIVE".into());}
    real_directory(&checkout_backup)?;
    let suffix=checkout_backup.file_name().and_then(|s|s.to_str()).and_then(|s|s.strip_prefix(".branchdesk-removed-worktree-")).ok_or("INVALID_WORKTREE_ARCHIVE")?;
    if Uuid::parse_str(suffix).map_err(err)?.to_string()!=suffix{return Err("INVALID_WORKTREE_ARCHIVE".into());}
    let bytes=bounded(&checkout_backup.join("removal.json"),32768)?;
    let manifest:Manifest=serde_json::from_slice(&bytes).map_err(err)?;
    let target=Path::new(&manifest.original_path);
    let parent=target.parent().ok_or("INVALID_WORKTREE_PATH")?;
    // Removal records store canonical checkout paths. Reject replaced parent links.
    if !target.is_absolute()||parent.canonicalize().map_err(err)?!=parent||checkout_backup.parent()!=Some(parent)
        ||target.starts_with(root)||root.starts_with(target)||target==checkout_backup {
        return Err("UNSUPPORTED_WORKTREE_RESTORE_PATH".into());
    }
    if manifest.version!=1||Path::new(&manifest.repository)!=root
        ||Path::new(&manifest.metadata_path)!=metadata_dir(root,&manifest.name)?
        ||manifest.metadata_digest.len()!=64||!manifest.metadata_digest.bytes().all(|b|b.is_ascii_hexdigit()) {
        return Err("UNSUPPORTED_WORKTREE_ARCHIVE".into());
    }
    let mut digest=Sha256::new();digest.update(bytes);digest.update(link);
    let token=format!("{:x}",digest.finalize());
    Ok(Candidate{metadata_backup,checkout_backup,manifest,token})
}
fn ready(root:&Path,c:&Candidate)->Result<()> {
    let m=&c.manifest;
    verify_removal_archive(&c.checkout_backup,&c.metadata_backup,&m.metadata_digest)?;
    let target=Path::new(&m.original_path);absent(target)?;
    let metadata=metadata_dir(root,&m.name)?;absent(&metadata)?;
    real_directory(metadata.parent().ok_or("INVALID_WORKTREE_LINK")?)?;
    let marker=bounded(&c.checkout_backup.join("checkout/.git"),8192)?;
    let marker=std::str::from_utf8(&marker).map_err(err)?.trim().strip_prefix("gitdir: ").ok_or("WORKTREE_BACKUP_LINK_CHANGED")?;
    if Path::new(marker)!=metadata{return Err("WORKTREE_BACKUP_LINK_CHANGED".into());}
    let gitdir=bounded(&c.metadata_backup.join("metadata/gitdir"),8192)?;
    if Path::new(std::str::from_utf8(&gitdir).map_err(err)?.trim())!=target.join(".git"){return Err("WORKTREE_BACKUP_LINK_CHANGED".into());}
    let common=bounded(&c.metadata_backup.join("metadata/commondir"),2048)?;
    if std::str::from_utf8(&common).map_err(err)?.trim()!="../.."{return Err("WORKTREE_BACKUP_LINK_CHANGED".into());}
    let head=bounded(&c.metadata_backup.join("metadata/HEAD"),2048)?;
    let head=std::str::from_utf8(&head).map_err(err)?.trim();
    let repo=open(root)?;
    if let Some(reference)=head.strip_prefix("ref: "){
        let branch=reference.strip_prefix("refs/heads/").ok_or("UNSUPPORTED_WORKTREE_HEAD")?;
        if repo.head().ok().and_then(|h|h.name().ok().map(str::to_owned)).as_deref()==Some(reference){return Err("BRANCH_IN_MAIN_WORKTREE".into());}
        require_branch_available(root,&repo,branch)?;
        let oid=repo.find_reference(reference).map_err(err)?.target().ok_or("UNSUPPORTED_WORKTREE_HEAD")?;
        if m.head_oid.as_deref()!=Some(oid.to_string().as_str()){return Err("WORKTREE_BACKUP_BRANCH_CHANGED".into());}
    }else {
        if m.head_oid.as_deref()!=Some(head){return Err("WORKTREE_BACKUP_HEAD_CHANGED".into());}
        repo.find_commit(Oid::from_str(head).map_err(err)?).map_err(err)?;
    }
    // Fields retained for compatibility with the original removal manifest.
    let _=(&m.token,&m.branch);
    Ok(())
}
pub(super) fn list(root:&Path)->Result<(Vec<Archive>,bool)>{
    let mut found=Vec::new();let mut truncated=false;
    for item in fs::read_dir(root.join(".git")).map_err(err)? {
        let item=item.map_err(err)?;
        let name=item.file_name();let name=name.to_string_lossy();
        let Some(id)=name.strip_prefix("branchdesk-removed-worktree-") else{continue;};
        if found.len()==200{truncated=true;break;}
        match read(root,id){
            Ok(c)=>{
                if matches!(fs::symlink_metadata(c.metadata_backup.join("restored.json")),Ok(ref m) if m.is_file()&&!is_link(m)){continue;}
                let blocker=ready(root,&c).err();
                found.push(Archive{id:id.into(),name:c.manifest.name,path:c.manifest.original_path,backup_path:c.checkout_backup.to_string_lossy().into_owned(),token:if blocker.is_none(){Some(c.token)}else{None},blocker});
            },
            Err(e)=>found.push(Archive{id:id.into(),name:"Unreadable removal backup".into(),path:String::new(),backup_path:item.path().to_string_lossy().into_owned(),token:None,blocker:Some(e)}),
        }
    }
    found.sort_by(|a,b|a.name.cmp(&b.name).then(a.id.cmp(&b.id)));Ok((found,truncated))
}
pub(super) fn restore(session:&mut Session,revision:&str,id:&str,expected:&str)->Result<()> {
    use std::io::Write;
    session.fresh(revision)?;
    let c=read(&session.root,id)?;
    if c.token!=expected{return Err("WORKTREE_BACKUP_CHANGED: reload recovery records".into());}
    ready(&session.root,&c)?;
    let target=Path::new(&c.manifest.original_path);
    let metadata=metadata_dir(&session.root,&c.manifest.name)?;
    let record=c.metadata_backup.join(format!("restore-attempt-{}.json",Uuid::new_v4()));
    let bytes=serde_json::to_vec(&serde_json::json!({"version":1,"token":expected,"checkout":target,"metadata":metadata,"checkoutBackup":c.checkout_backup,"metadataBackup":c.metadata_backup})).map_err(err)?;
    let mut file=fs::OpenOptions::new().write(true).create_new(true).open(&record).map_err(err)?;
    file.write_all(&bytes).map_err(err)?;file.sync_all().map_err(err)?;drop(file);
    checkout::sync_dir(&c.metadata_backup)?;
    ready(&session.root,&c)?;
    crate::exclusive_rename::rename(&c.checkout_backup.join("checkout"),target)?;
    let sync=checkout::sync_dir(&c.checkout_backup).and_then(|_|checkout::sync_dir(target.parent().ok_or("INVALID_WORKTREE_PATH")?));
    if let Err(e)=sync{return Err(format!("WORKTREE_RESTORE_PARTIAL: checkout restored, registration still archived; inspect {}; {e}",record.display()));}
    if let Err(e)=crate::exclusive_rename::rename(&c.metadata_backup.join("metadata"),&metadata){
        // An external process may have edited/replaced the restored path. Never
        // move that path back automatically without proving its ownership.
        return Err(format!("WORKTREE_RESTORE_PARTIAL: checkout restored at {}; registration remains at {}; inspect {}; {e}",target.display(),c.metadata_backup.join("metadata").display(),record.display()));
    }
    checkout::sync_dir(&c.metadata_backup).and_then(|_|checkout::sync_dir(metadata.parent().ok_or("INVALID_WORKTREE_LINK")?))
        .map_err(|e|format!("WORKTREE_RESTORE_APPLIED_SYNC_FAILED: inspect {}; {e}",record.display()))?;
    open(&session.root)?.find_worktree(&c.manifest.name).map_err(err)?.validate().map_err(|e|format!("WORKTREE_RESTORE_APPLIED_VERIFY_FAILED: inspect {}; {e}",record.display()))?;
    let mut done=fs::OpenOptions::new().write(true).create_new(true).open(c.metadata_backup.join("restored.json")).map_err(|e|format!("WORKTREE_RESTORE_APPLIED_RECEIPT_FAILED: {}; {e}",record.display()))?;
    done.write_all(&bytes).and_then(|_|done.sync_all()).map_err(|e|format!("WORKTREE_RESTORE_APPLIED_RECEIPT_FAILED: {}; {e}",record.display()))?;
    checkout::sync_dir(&c.metadata_backup).map_err(|e|format!("WORKTREE_RESTORE_APPLIED_SYNC_FAILED: {}; {e}",record.display()))?;
    Ok(())
}
