//! Bounded read-only Git LFS Locking API. No lock ownership inferred from names.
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
