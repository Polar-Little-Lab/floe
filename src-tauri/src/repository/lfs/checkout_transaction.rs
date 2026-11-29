//! Durable, explicit LFS hydration. Does not stage data or invoke Git filters.
//! Command integration must hold the application operation gate and confirm the path.
use super::super::*;
use std::io::Read;
const JOURNAL:&str="branchdesk-lfs-checkout";
fn journal(root:&Path)->Result<PathBuf>{Ok(layout::Layout::read(root)?.private.join(JOURNAL))}
pub(crate) fn pending(root:&Path)->bool{journal(root).map(|p|fs::symlink_metadata(p).is_ok()).unwrap_or(true)}
pub(super) fn hash(path:&Path,size:u64)->Result<String>{
 let meta=fs::symlink_metadata(path).map_err(err)?;
 if !meta.is_file()||is_link(&meta)||meta.len()!=size{return Err("LFS_CHECKOUT_FILE_CHANGED".into());}
 let mut file=fs::File::open(path).map_err(err)?;let mut sha=Sha256::new();let mut bytes=[0u8;65536];let mut total=0u64;
 loop{let n=file.read(&mut bytes).map_err(err)?;if n==0{break;}total=total.checked_add(n as u64).ok_or("LFS_CHECKOUT_FILE_CHANGED")?;if total>size{return Err("LFS_CHECKOUT_FILE_CHANGED".into());}sha.update(&bytes[..n]);}
 if total!=size{return Err("LFS_CHECKOUT_FILE_CHANGED".into());}Ok(format!("{:x}",sha.finalize()))
}
fn absent(path:&Path)->Result<()> {match fs::symlink_metadata(path){Err(e) if e.kind()==std::io::ErrorKind::NotFound=>Ok(()),Err(e)=>Err(err(e)),Ok(_)=>Err("LFS_CHECKOUT_DESTINATION_EXISTS".into())}}
fn before_matches(path:&Path,m:&super::checkout_prepare::Manifest)->Result<()> {
 if !m.before_present{return absent(path);}
 let bytes=bounded(path,1023)?;
 if Some(checkout::digest(&bytes))!=m.before_digest{return Err("LFS_CHECKOUT_POINTER_CHANGED".into());}
 #[cfg(unix)]{use std::os::unix::fs::PermissionsExt;if Some(fs::metadata(path).map_err(err)?.permissions().mode()&0o777)!=m.before_mode{return Err("LFS_CHECKOUT_MODE_CHANGED".into());}}
 Ok(())
}
fn load(root:&Path)->Result<(PathBuf,super::checkout_prepare::Manifest)> {
 let directory=journal(root)?;let meta=fs::symlink_metadata(&directory).map_err(err)?;
 if !meta.is_dir()||is_link(&meta){return Err("INVALID_LFS_CHECKOUT_JOURNAL".into());}
 let manifest:super::checkout_prepare::Manifest=serde_json::from_slice(&bounded(&directory.join("manifest.json"),16384)?).map_err(err)?;
 if manifest.version!=1||!matches!(manifest.after_mode,0o644|0o755)||manifest.before_present!=manifest.before_digest.is_some()||manifest.before_present!=manifest.before_mode.is_some(){return Err("INVALID_LFS_CHECKOUT_JOURNAL".into());}
 let _=rel(root,Path::new(&manifest.path))?;
 let size=manifest.size.parse::<u64>().map_err(|_|"INVALID_LFS_CHECKOUT_JOURNAL")?;
 if manifest.oid.len()!=64||!manifest.oid.bytes().all(|b|b.is_ascii_digit()||(b'a'..=b'f').contains(&b))||hash(&directory.join("after"),size)?!=manifest.oid{return Err("LFS_CHECKOUT_STAGED_OBJECT_CHANGED".into());}
 if manifest.before_present{before_matches(&directory.join("before"),&manifest)?;}
 Ok((directory,manifest))
}
fn archive(root:&Path,directory:&Path)->Result<()> {
 let parent=layout::Layout::read(root)?.private;
 let target=parent.join(format!("branchdesk-lfs-checkout-record-{}",Uuid::new_v4()));
 crate::exclusive_rename::rename(directory,&target)?;checkout::sync_dir(&parent)
}
pub(super) fn execute<F:Fn()->bool>(session:&mut Session,revision:&str,path:&str,oid:&str,size:&str,cancelled:&F)->Result<()> {
 if pending(&session.root){return Err("LFS_CHECKOUT_RECOVERY_REQUIRED".into());}
 let snapshot=session.fresh(revision)?;
 if let Some(reason)=snapshot.lfs_checkout_block{return Err(format!("READ_ONLY: {reason}"));}
 let prepared=super::checkout_prepare::prepare(session,revision,path,oid,size,cancelled)?;
 let destination=rel(&session.root,Path::new(path))?;
 let parent=destination.parent().ok_or("INVALID_LFS_CHECKOUT_PATH")?;
 let meta=fs::symlink_metadata(parent).map_err(err)?;
 if !meta.is_dir()||is_link(&meta){return Err("UNSUPPORTED_LFS_CHECKOUT_PARENT".into());}
 before_matches(&destination,&prepared.manifest)?;
 if cancelled(){return Err("LFS_TRANSFER_CANCELLED".into());}
 // Persist before any worktree write; keep the lease alive through publication.
 let directory=journal(&session.root)?;
 let prepared=prepared.persist(&directory)?;
 checkout::sync_dir(directory.parent().ok_or("INVALID_LFS_CHECKOUT_JOURNAL")?)?;
 let result=(||{
  // No index mutation, but re-read the indexed object and mode immediately before applying.
  let latest=super::checkout_preview::read(session,revision,path,oid,size)?;
  if latest.index_oid!=prepared.manifest.index_oid||latest.executable!=(prepared.manifest.after_mode==0o755){return Err("LFS_CHECKOUT_INDEX_CHANGED".into());}
  before_matches(&destination,&prepared.manifest)?;
  if prepared.manifest.before_present{
   crate::exclusive_rename::rename(&destination,&directory.join("original"))?;
   checkout::sync_dir(parent)?;checkout::sync_dir(&directory)?;
   // A changed source is retained in original; never publish over an unexpected edit.
   before_matches(&directory.join("original"),&prepared.manifest)?;
  }
  // hard_link is exclusive: a path recreated by another process is never replaced.
  fs::hard_link(directory.join("after"),&destination).map_err(err)?;
  checkout::sync_dir(parent)?;
  if hash(&destination,size.parse().map_err(|_|"INVALID_LFS_OBJECT_SIZE")?)?!=oid{return Err("LFS_CHECKOUT_APPLIED_FILE_CHANGED".into());}
  archive(&session.root,&directory)
 })();
 result.map_err(|e:String|format!("LFS_CHECKOUT_RECOVERY_REQUIRED: {e}; record {}",directory.display()))
}
/// Restore the original pointer (or absence). Refuse edits made after hydration.
/// The caller must own the repository operation lease; this never rewrites index/refs.
pub(crate) fn recover(root:&Path)->Result<()> {
 let (directory,m)=load(root)?;let destination=rel(root,Path::new(&m.path))?;
 if before_matches(&destination,&m).is_ok(){return archive(root,&directory);}
 match fs::symlink_metadata(&destination){
  Ok(_)=>{
   if hash(&destination,m.size.parse().map_err(|_|"INVALID_LFS_OBJECT_SIZE")?)?!=m.oid{return Err("LFS_CHECKOUT_RECOVERY_LOCAL_EDITS".into());}
   crate::exclusive_rename::rename(&destination,&directory.join("hydrated"))?;
   checkout::sync_dir(destination.parent().ok_or("INVALID_LFS_CHECKOUT_PATH")?)?;checkout::sync_dir(&directory)?;
   if hash(&directory.join("hydrated"),m.size.parse().map_err(|_|"INVALID_LFS_OBJECT_SIZE")?)?!=m.oid{
    return Err(format!("LFS_CHECKOUT_RECOVERY_LOCAL_EDITS: moved file retained at {}",directory.join("hydrated").display()));
   }
  },
  Err(e) if e.kind()==std::io::ErrorKind::NotFound=>{},Err(e)=>return Err(err(e)),
 }
 let hydrated=directory.join("hydrated");
 if fs::symlink_metadata(&hydrated).is_ok()&&hash(&hydrated,m.size.parse().map_err(|_|"INVALID_LFS_OBJECT_SIZE")?)?!=m.oid{
  return Err(format!("LFS_CHECKOUT_RECOVERY_LOCAL_EDITS: inspect {}",hydrated.display()));
 }
 if m.before_present{
  let original=directory.join("original");
  // If publication moved an unexpected edit, preserve it for explicit manual recovery.
  if fs::symlink_metadata(&original).is_ok(){before_matches(&original,&m)?;}
  fs::hard_link(directory.join("before"),&destination).map_err(err)?;
  checkout::sync_dir(destination.parent().ok_or("INVALID_LFS_CHECKOUT_PATH")?)?;
 }
 before_matches(&destination,&m)?;archive(root,&directory)
}

impl Session {
 pub fn checkout_lfs<F:Fn()->bool>(&mut self,revision:&str,path:&str,oid:&str,size:&str,cancelled:&F)->Result<Snapshot>{
  execute(self,revision,path,oid,size,cancelled)?;
  self.snapshot().map_err(|e|format!("LFS_CHECKOUT_APPLIED_REFRESH_FAILED: {e}"))
 }
}
