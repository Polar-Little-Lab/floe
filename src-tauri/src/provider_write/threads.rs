//! Read-only authoritative thread resolution. Never infer resolution from comments.
use super::*;
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Thread {pub id:String,pub root_comment_id:Option<u64>,pub resolved:bool,pub outdated:bool,pub resolved_by:Option<String>}
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Page {pub threads:Vec<Thread>,pub next_cursor:Option<String>}
#[allow(clippy::too_many_arguments)]
pub fn read(owner:&str,repo:&str,number:u64,head:&str,base:&str,cursor:Option<String>,credential:&crate::credential_vault::Credential)->Result<Page,String>{
 validate_files(owner,repo,number,1,head,base)?;
 if cursor.as_ref().is_some_and(|s|s.len()>1024||s.chars().any(char::is_control)){return Err("INVALID_PROVIDER_CURSOR".into());}
 let query="query($owner:String!,$repo:String!,$number:Int!,$cursor:String){repository(owner:$owner,name:$repo){pullRequest(number:$number){headRefOid baseRefOid reviewThreads(first:100,after:$cursor){nodes{id isResolved isOutdated resolvedBy{login} comments(first:1){nodes{databaseId}}} pageInfo{hasNextPage endCursor}}}}}";
 let value=send(&client(credential)?,"https://api.github.com/graphql",reqwest::Method::POST,Some(&json!({"query":query,"variables":{"owner":owner,"repo":repo,"number":number,"cursor":cursor}})),false)?;
 if value.get("errors").is_some(){return Err("PROVIDER_THREAD_READ_FAILED".into());}
 let pull=&value["data"]["repository"]["pullRequest"];
 if pull["headRefOid"].as_str()!=Some(head)||pull["baseRefOid"].as_str()!=Some(base){return Err("PROVIDER_SNAPSHOT_CHANGED".into());}
 let connection=&pull["reviewThreads"];
 let nodes=connection["nodes"].as_array().filter(|a|a.len()<=100).ok_or("INVALID_PROVIDER_THREADS")?;
 let mut threads=Vec::new();
 for node in nodes {
  threads.push(Thread{id:node["id"].as_str().filter(|s|s.len()<=512).ok_or("INVALID_PROVIDER_THREAD")?.into(),root_comment_id:node["comments"]["nodes"][0]["databaseId"].as_u64(),resolved:node["isResolved"].as_bool().ok_or("INVALID_PROVIDER_THREAD")?,outdated:node["isOutdated"].as_bool().ok_or("INVALID_PROVIDER_THREAD")?,resolved_by:node["resolvedBy"]["login"].as_str().map(str::to_owned)});
 }
 let more=connection["pageInfo"]["hasNextPage"].as_bool().ok_or("INVALID_PROVIDER_THREADS")?;
 let next_cursor=if more {Some(connection["pageInfo"]["endCursor"].as_str().filter(|s|!s.is_empty()&&s.len()<=1024).ok_or("INVALID_PROVIDER_CURSOR")?.to_owned())}else{None};
 Ok(Page{threads,next_cursor})
}
