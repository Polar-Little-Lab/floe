//! Root .gitattributes pattern editing; no staging or filter execution.
use super::super::*;
use std::io::Write;
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Tracking {pub patterns:Vec<String>,pub digest:String,pub text:String}
fn contents(root:&Path)->Result<Option<Vec<u8>>>{
 let path=rel(root,Path::new(".gitattributes"))?;
 match fs::symlink_metadata(&path){Ok(_)=>bounded(&path,1024*1024).map(Some),Err(e) if e.kind()==std::io::ErrorKind::NotFound=>Ok(None),Err(e)=>Err(err(e))}
}
fn digest(bytes:&Option<Vec<u8>>)->String{let mut hash=Sha256::new();hash.update([u8::from(bytes.is_some())]);if let Some(bytes)=bytes{hash.update(bytes);}format!("{:x}",hash.finalize())}
fn tracked(line:&str)->Option<&str>{let fields:Vec<_>=line.split_whitespace().collect();if fields.len()!=5{return None;}let mut attributes=fields[1..].to_vec();attributes.sort_unstable();(attributes==["-text","diff=lfs","filter=lfs","merge=lfs"]).then_some(fields[0])}
impl Session{
 pub fn lfs_tracking(&mut self,revision:&str)->Result<Tracking>{
  self.fresh(revision)?;let bytes=contents(&self.root)?;let text=String::from_utf8(bytes.clone().unwrap_or_default()).map_err(err)?;
  let mut patterns:Vec<String>=text.lines().filter_map(tracked).map(str::to_owned).collect();patterns.sort();patterns.dedup();
  Ok(Tracking{patterns,digest:digest(&bytes),text})
 }
}
pub(crate) fn set(session:&mut Session,revision:&str,pattern:&str,enabled:bool,expected:&str)->Result<()> {
 if pattern.is_empty()||pattern.len()>1024||pattern.chars().any(|c|c.is_whitespace()||c.is_control())||pattern.starts_with(['!','#','"','['])||pattern.contains('\\')||pattern.ends_with('/'){
  return Err("UNSUPPORTED_LFS_PATTERN: use a simple pattern such as *.zip or assets/**".into());
 }
 session.fresh(revision)?;
 let before=contents(&session.root)?;if digest(&before)!=expected{return Err("STALE_LFS_ATTRIBUTES: reload tracking patterns".into());}
 let text=std::str::from_utf8(before.as_deref().unwrap_or_default()).map_err(err)?;
 let present=text.lines().any(|line|tracked(line)==Some(pattern));
 if present==enabled{return Ok(());}
 let mut output=if enabled{text.to_owned()}else{text.split_inclusive('\n').filter(|line|tracked(line)!=Some(pattern)).collect::<String>()};
 if enabled{if !output.is_empty()&&!output.ends_with('\n'){output.push('\n');}output.push_str(&format!("{pattern} filter=lfs diff=lfs merge=lfs -text\n"));}
 if output.len()>1024*1024{return Err("LFS_ATTRIBUTES_LIMIT".into());}
 let target=rel(&session.root,Path::new(".gitattributes"))?;
 let mut temp=tempfile::NamedTempFile::new_in(session.root.join(".git")).map_err(err)?;
 if before.is_some(){temp.as_file().set_permissions(fs::metadata(&target).map_err(err)?.permissions()).map_err(err)?;}
 temp.write_all(output.as_bytes()).map_err(err)?;temp.as_file().sync_all().map_err(err)?;
 // Keep exact prior bytes for manual recovery before an atomic replacement.
 let backup=session.root.join(".git").join(format!("branchdesk-lfs-attributes-{}",Uuid::new_v4()));fs::create_dir(&backup).map_err(err)?;
 if let Some(bytes)=&before{checkout::save(&backup.join("before"),bytes)?;}
 checkout::save(&backup.join("change.json"),&serde_json::to_vec(&serde_json::json!({"version":1,"beforePresent":before.is_some(),"beforeDigest":expected,"pattern":pattern,"tracked":enabled})).map_err(err)?)?;
 checkout::sync_dir(&backup)?;checkout::sync_dir(&session.root.join(".git"))?;
 session.fresh(revision)?;if contents(&session.root)?!=before{return Err("STALE_LFS_ATTRIBUTES".into());}
 if before.is_some(){temp.persist(&target).map_err(err)?;}else{temp.persist_noclobber(&target).map_err(err)?;}
 checkout::sync_dir(&session.root).map_err(|e|format!("LFS_ATTRIBUTES_APPLIED_SYNC_FAILED: backup {}; {e}",backup.display()))
}
