//! A pending request is never automatically replayed, including after app restart.
use super::super::*;
const DIRECTORY:&str="branchdesk-lfs-lock-write";
#[derive(Serialize,Deserialize)]
#[serde(rename_all="camelCase",deny_unknown_fields)]
pub struct Record{pub id:String,pub endpoint:String,pub path:String,pub lock_id:Option<String>,pub locked_at:Option<String>,#[serde(default,skip_serializing_if="Option::is_none")] pub observation:Option<Observation>}
#[derive(Serialize,Deserialize)]
#[serde(rename_all="camelCase",deny_unknown_fields)]
pub struct Observation{pub request_id:String,pub matching_locks:usize,pub owned_locks:usize,pub original_lock_present:bool,pub checked_at:u64}
fn directory(root:&Path)->Result<PathBuf>{Ok(layout::Layout::read(root)?.common.join(DIRECTORY))}
pub fn read(root:&Path)->Result<Option<Record>>{
 let directory=directory(root)?;
 match fs::symlink_metadata(&directory){Err(e) if e.kind()==std::io::ErrorKind::NotFound=>return Ok(None),Err(e)=>return Err(err(e)),Ok(m) if !m.is_dir()||is_link(&m)=>return Err("INVALID_LFS_LOCK_RECORD".into()),Ok(_)=>{}}
 let mut record:Record=serde_json::from_slice(&bounded(&directory.join("request.json"),32768)?).map_err(|_|"INVALID_LFS_LOCK_RECORD")?;
 super::locks::validate_path(&record.path)?;remote_endpoint::https(&record.endpoint)?;
 if Uuid::parse_str(&record.id).is_err()||record.lock_id.is_some()!=record.locked_at.is_some(){return Err("INVALID_LFS_LOCK_RECORD".into());}
 let observation=directory.join("observation.json");
 match fs::symlink_metadata(&observation){
  Err(e) if e.kind()==std::io::ErrorKind::NotFound=>{},Err(e)=>return Err(err(e)),Ok(_)=>{
   let value:Observation=serde_json::from_slice(&bounded(&observation,16384)?).map_err(|_|"INVALID_LFS_LOCK_OBSERVATION")?;
   if value.request_id!=record.id||value.owned_locks>value.matching_locks||value.matching_locks>100000||value.checked_at==0{return Err("INVALID_LFS_LOCK_OBSERVATION".into());}record.observation=Some(value);
  }
 }Ok(Some(record))
}
pub struct Pending{root:PathBuf,id:String,_lease:lease::OperationLease}
fn archive(root:&Path,id:&str)->Result<()>{
 if read(root)?.ok_or("NO_LFS_LOCK_RECORD")?.id!=id{return Err("STALE_LFS_LOCK_RECORD".into());}
 let parent=layout::Layout::read(root)?.common;
 crate::exclusive_rename::rename(&directory(root)?,&parent.join(format!("branchdesk-lfs-lock-record-{}",Uuid::new_v4())))?;checkout::sync_dir(&parent)
}
impl Pending{
 pub fn begin(root:&Path,endpoint:&str,path:&str,unlock:Option<(&str,&str)>)->Result<Self>{
  let lease=lease::OperationLease::acquire(root)?;
  if read(root)?.is_some(){return Err("LFS_LOCK_REVIEW_REQUIRED".into());}
  let record=Record{id:Uuid::new_v4().to_string(),endpoint:endpoint.into(),path:path.into(),lock_id:unlock.map(|v|v.0.into()),locked_at:unlock.map(|v|v.1.into()),observation:None};
  let common=layout::Layout::read(root)?.common;
  let staging=tempfile::Builder::new().prefix("branchdesk-lfs-lock-preparing-").tempdir_in(&common).map_err(err)?;
  checkout::save(&staging.path().join("request.json"),&serde_json::to_vec(&record).map_err(err)?)?;checkout::sync_dir(staging.path())?;
  let source=staging.keep();crate::exclusive_rename::rename(&source,&directory(root)?)?;checkout::sync_dir(&common)?;
  Ok(Self{root:root.into(),id:record.id,_lease:lease})
 }
 pub fn finish(self,receipt:&super::locks::Lock)->Result<()>{
  checkout::save(&directory(&self.root)?.join("receipt.json"),&serde_json::to_vec(receipt).map_err(err)?)?;
  checkout::sync_dir(&directory(&self.root)?)?;archive(&self.root,&self.id)
 }
}
pub fn acknowledge(root:&Path,id:&str)->Result<()>{let _lease=lease::OperationLease::acquire(root)?;archive(root,id)}

pub struct Check{root:PathBuf,before:Vec<u8>,pub record:Record,_lease:lease::OperationLease}
impl Check{
 pub fn begin(root:&Path,id:&str)->Result<Self>{
  let lease=lease::OperationLease::acquire(root)?;let record=read(root)?.ok_or("NO_LFS_LOCK_RECORD")?;
  if record.id!=id{return Err("STALE_LFS_LOCK_RECORD".into());}
  let before=bounded(&directory(root)?.join("request.json"),32768)?;
  Ok(Self{root:root.into(),before,record,_lease:lease})
 }
 pub fn finish(self,matching_locks:usize,owned_locks:usize,original_lock_present:bool)->Result<Observation>{
  let directory=directory(&self.root)?;
  if bounded(&directory.join("request.json"),32768)?!=self.before{return Err("STALE_LFS_LOCK_RECORD".into());}
  let observation=Observation{request_id:self.record.id,matching_locks,owned_locks,original_lock_present,checked_at:std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_err(|_|"INVALID_SYSTEM_TIME")?.as_secs()};
  let mut temp=tempfile::NamedTempFile::new_in(&directory).map_err(err)?;
  std::io::Write::write_all(&mut temp,&serde_json::to_vec(&observation).map_err(err)?).map_err(err)?;temp.as_file().sync_all().map_err(err)?;
  let target=directory.join("observation.json");
  match fs::symlink_metadata(&target){Err(e) if e.kind()==std::io::ErrorKind::NotFound=>{temp.persist_noclobber(&target).map_err(err)?;},Ok(m) if m.is_file()&&!is_link(&m)=>{temp.persist(&target).map_err(err)?;},_=>return Err("INVALID_LFS_LOCK_OBSERVATION".into())}
  checkout::sync_dir(&directory)?;Ok(observation)
 }
}
