//! Bounded Git LFS Locking API. Writes require native approval and durable request ownership.
use serde::{Deserialize,Serialize};
use std::io::Read;
use crate::network_worker::auth::TransportCredential;
type Result<T>=std::result::Result<T,String>;
#[derive(Deserialize,Serialize)]
pub struct Owner{pub name:String}
#[derive(Deserialize,Serialize)]
pub struct Lock{pub id:String,pub path:String,pub locked_at:String,pub owner:Option<Owner>,#[serde(default)] pub ownership:Option<String>}
#[derive(Deserialize,Serialize)]
pub struct Page{pub locks:Vec<Lock>,pub next_cursor:Option<String>}
fn text(value:&str,limit:usize,empty:bool)->bool{value.len()<=limit&&(empty||!value.is_empty())&&!value.chars().any(char::is_control)}
pub(crate) fn list(endpoint:&str,cursor:Option<&str>,credential:Option<&TransportCredential>)->Result<Page>{
 if cursor.is_some_and(|value|!text(value,4096,false)){return Err("INVALID_LFS_LOCK_CURSOR".into());}
 let mut url=super::super::remote_endpoint::https(endpoint)?;
 url.set_path(&format!("{}/locks",url.path().trim_end_matches('/')));
 url.query_pairs_mut().append_pair("limit","100");
 if let Some(cursor)=cursor{url.query_pairs_mut().append_pair("cursor",cursor);}
 let request=super::transport::client(30)?.get(url)
  .header(reqwest::header::ACCEPT,"application/vnd.git-lfs+json")
  .header(reqwest::header::CONTENT_TYPE,"application/vnd.git-lfs+json")
  .header(reqwest::header::ACCEPT_ENCODING,"identity");
 let response=super::transport::successful(super::transport::authenticated(request,endpoint,credential)?.send().map_err(|_|"LFS_LOCK_LIST_REQUEST_FAILED")?)?;
 const LIMIT:u64=1024*1024;
 if response.content_length().is_some_and(|length|length>LIMIT){return Err("LFS_LOCK_LIST_LIMIT".into());}
 let mut bytes=Vec::new();response.take(LIMIT+1).read_to_end(&mut bytes).map_err(|_|"LFS_LOCK_LIST_READ_FAILED")?;
 if bytes.len() as u64>LIMIT{return Err("LFS_LOCK_LIST_LIMIT".into());}
 let mut page:Page=serde_json::from_slice(&bytes).map_err(|_|"INVALID_LFS_LOCK_LIST")?;
 if page.locks.len()>1000{return Err("LFS_LOCK_LIST_LIMIT".into());}
 let mut ids=std::collections::HashSet::new();
 for lock in &mut page.locks{
  lock.ownership=None;
  if !text(&lock.id,1024,false)||!ids.insert(lock.id.clone())||!text(&lock.path,4096,false)||!text(&lock.locked_at,128,false)||lock.owner.as_ref().is_some_and(|owner|!text(&owner.name,512,true)){return Err("INVALID_LFS_LOCK_LIST".into());}
 }
 if page.next_cursor.as_deref()==Some(""){page.next_cursor=None;}
 if page.next_cursor.as_deref().is_some_and(|next|!text(next,4096,false)||Some(next)==cursor){return Err("INVALID_LFS_LOCK_CURSOR".into());}
 Ok(page)
}

#[derive(Deserialize)]
struct Verification {ours:Vec<Lock>,theirs:Vec<Lock>,next_cursor:Option<String>}
pub(crate) fn verify(endpoint:&str,cursor:Option<&str>,credential:Option<&TransportCredential>)->Result<Page>{
 if credential.is_none(){return Err("LFS_LOCK_AUTH_REQUIRED: select an authenticated credential to verify ownership".into());}
 if cursor.is_some_and(|value|!text(value,4096,false)){return Err("INVALID_LFS_LOCK_CURSOR".into());}
 let mut url=super::super::remote_endpoint::https(endpoint)?;
 url.set_path(&format!("{}/locks/verify",url.path().trim_end_matches('/')));
 let mut body=serde_json::json!({"limit":100});if let Some(cursor)=cursor{body["cursor"]=cursor.into();}
 let request=super::transport::client(30)?.post(url)
  .header(reqwest::header::ACCEPT,"application/vnd.git-lfs+json")
  .header(reqwest::header::CONTENT_TYPE,"application/vnd.git-lfs+json")
  .header(reqwest::header::ACCEPT_ENCODING,"identity")
  .body(serde_json::to_vec(&body).map_err(|_|"INVALID_LFS_LOCK_REQUEST")?);
 let response=super::transport::successful(super::transport::authenticated(request,endpoint,credential)?.send().map_err(|_|"LFS_LOCK_VERIFY_REQUEST_FAILED")?)?;
 const LIMIT:u64=1024*1024;
 if response.content_length().is_some_and(|size|size>LIMIT){return Err("LFS_LOCK_LIST_LIMIT".into());}
 let mut bytes=Vec::new();response.take(LIMIT+1).read_to_end(&mut bytes).map_err(|_|"LFS_LOCK_VERIFY_READ_FAILED")?;
 if bytes.len() as u64>LIMIT{return Err("LFS_LOCK_LIST_LIMIT".into());}
 let wire:Verification=serde_json::from_slice(&bytes).map_err(|_|"INVALID_LFS_LOCK_VERIFICATION")?;
 if wire.ours.len()+wire.theirs.len()>1000{return Err("LFS_LOCK_LIST_LIMIT".into());}
 let mut ids=std::collections::HashSet::new();let mut locks=Vec::new();
 for (group,ownership) in [(wire.ours,"ours"),(wire.theirs,"theirs")]{for mut lock in group{
  if !text(&lock.id,1024,false)||!ids.insert(lock.id.clone())||!text(&lock.path,4096,false)||!text(&lock.locked_at,128,false)||lock.owner.as_ref().is_some_and(|owner|!text(&owner.name,512,true)){return Err("INVALID_LFS_LOCK_VERIFICATION".into());}
  lock.ownership=Some(ownership.into());locks.push(lock);
 }}
 let next_cursor=wire.next_cursor.filter(|value|!value.is_empty());
 if next_cursor.as_deref().is_some_and(|next|!text(next,4096,false)||Some(next)==cursor){return Err("INVALID_LFS_LOCK_CURSOR".into());}
 Ok(Page{locks,next_cursor})
}

pub(crate) fn validate_path(path:&str)->Result<()>{
 if !text(path,4096,false)||path.starts_with('/')||path.contains('\\')||path.contains(':')||path.split('/').any(|part|part.is_empty()||part=="."||part==".."||part.eq_ignore_ascii_case(".git")){return Err("INVALID_LFS_LOCK_PATH".into());}Ok(())
}
pub(crate) fn require_owned(endpoint:&str,id:&str,path:&str,locked_at:&str,credential:&TransportCredential)->Result<()>{
 let mut cursor=None;let mut seen=std::collections::HashSet::new();
 for _ in 0..100{
  let page=verify(endpoint,cursor.as_deref(),Some(credential))?;
  if let Some(lock)=page.locks.iter().find(|lock|lock.id==id){
   if lock.ownership.as_deref()!=Some("ours")||lock.path!=path||lock.locked_at!=locked_at{return Err("LFS_LOCK_CHANGED_OR_NOT_OWNED".into());}return Ok(());
  }
  let Some(next)=page.next_cursor else{return Err("LFS_LOCK_NO_LONGER_PRESENT".into())};
  if !seen.insert(next.clone()){return Err("INVALID_LFS_LOCK_CURSOR".into());}cursor=Some(next);
 }Err("LFS_LOCK_VERIFICATION_LIMIT".into())
}
#[derive(Deserialize)]
struct Receipt{lock:Lock}
pub(crate) fn write(endpoint:&str,path:&str,unlock:Option<(&str,&str)>,credential:&TransportCredential)->Result<Lock>{
 validate_path(path)?;
 let mut url=super::super::remote_endpoint::https(endpoint)?;
 // Path segments encode IDs rather than interpreting them as URL syntax.
 {let mut parts=url.path_segments_mut().map_err(|_|"INVALID_LFS_LOCK_ENDPOINT")?;parts.pop_if_empty().push("locks");if let Some((id,_))=unlock{if !text(id,1024,false)||matches!(id,"."|".."){return Err("INVALID_LFS_LOCK_ID".into());}parts.push(id).push("unlock");}}
 let body=if unlock.is_some(){serde_json::json!({"force":false})}else{serde_json::json!({"path":path})};
 let request=super::transport::client(30)?.post(url).header(reqwest::header::ACCEPT,"application/vnd.git-lfs+json").header(reqwest::header::CONTENT_TYPE,"application/vnd.git-lfs+json").header(reqwest::header::ACCEPT_ENCODING,"identity").body(serde_json::to_vec(&body).map_err(|_|"INVALID_LFS_LOCK_REQUEST")?);
 let response=super::transport::authenticated(request,endpoint,Some(credential))?.send().map_err(|_|"LFS_LOCK_WRITE_OUTCOME_UNKNOWN")?;
 let expected=if unlock.is_some(){200}else{201};
 if response.status().as_u16()!=expected{return Err(format!("LFS_LOCK_WRITE_HTTP_{}: inspect server state before another write",response.status().as_u16()));}
 if response.headers().get(reqwest::header::CONTENT_ENCODING).is_some_and(|v|v.as_bytes()!=b"identity")||response.content_length().is_some_and(|v|v>1024*1024){return Err("LFS_LOCK_WRITE_OUTCOME_UNKNOWN".into());}
 let mut bytes=Vec::new();response.take(1024*1024+1).read_to_end(&mut bytes).map_err(|_|"LFS_LOCK_WRITE_OUTCOME_UNKNOWN")?;
 if bytes.len()>1024*1024{return Err("LFS_LOCK_WRITE_OUTCOME_UNKNOWN".into());}
 let mut lock=serde_json::from_slice::<Receipt>(&bytes).map_err(|_|"LFS_LOCK_WRITE_OUTCOME_UNKNOWN")?.lock;
 if !text(&lock.id,1024,false)||lock.path!=path||!text(&lock.locked_at,128,false)||lock.owner.as_ref().is_some_and(|v|!text(&v.name,512,true))||unlock.is_some_and(|(id,time)|lock.id!=id||lock.locked_at!=time){return Err("LFS_LOCK_WRITE_OUTCOME_UNKNOWN".into());}
 lock.ownership=None;Ok(lock)
}

pub(crate) fn observe(endpoint:&str,path:&str,original_id:Option<&str>,credential:&TransportCredential)->Result<(usize,usize,bool)>{
 let mut cursor=None;let mut cursors=std::collections::HashSet::new();let mut ids=std::collections::HashSet::new();let(mut matching,mut owned,mut original)=(0,0,false);
 for _ in 0..100{
  let page=verify(endpoint,cursor.as_deref(),Some(credential))?;
  for lock in page.locks{
   if !ids.insert(lock.id.clone()){return Err("LFS_LOCK_LIST_CHANGED: duplicate lock across pages; inspect again".into());}
   if lock.path==path{matching+=1;if lock.ownership.as_deref()==Some("ours"){owned+=1;}
   if original_id==Some(lock.id.as_str()){original=true;}}
  }
  let Some(next)=page.next_cursor else{return Ok((matching,owned,original))};
  if !cursors.insert(next.clone()){return Err("INVALID_LFS_LOCK_CURSOR".into());}cursor=Some(next);
 }Err("LFS_LOCK_VERIFICATION_LIMIT".into())
}
