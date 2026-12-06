//! GitLab.com adapter with fixed endpoints, native credentials, bounded reads and no write retries.
use serde::{Deserialize,Serialize};
use serde_json::{json,Value};
use std::{io::Read,time::Duration};
#[derive(Clone,Copy,Deserialize,Serialize)]
#[serde(rename_all="camelCase")]
pub enum Kind{MergeRequests,Issues}
impl Kind{fn path(self)->&'static str{match self{Self::MergeRequests=>"merge_requests",Self::Issues=>"issues"}}}
#[derive(Deserialize)]
#[serde(tag="kind",rename_all="camelCase",deny_unknown_fields)]
pub enum Action{
 List{page:u32},Detail{iid:u64},Discussions{iid:u64,page:u32},Diffs{iid:u64,page:u32},
 Create{title:String,description:String,source:String,target:String},
 Update{iid:u64,title:String,description:String,updated:String},
 Comment{iid:u64,body:String},State{iid:u64,close:bool,updated:String},
 Approve{iid:u64,sha:String},Merge{iid:u64,sha:String,squash:bool},
}
impl Action{
 pub fn description(&self)->String{match self{
 Self::List{page}=>format!("Read list, page {page}"),Self::Detail{iid}=>format!("Read item #{iid}"),Self::Discussions{iid,page}=>format!("Read discussions for #{iid}, page {page}"),Self::Diffs{iid,page}=>format!("Read changed files for #{iid}, page {page}"),
 Self::Create{title,source,target,..}=>format!("Create item: {title}\nSource: {source} → Target: {target}"),Self::Update{iid,title,..}=>format!("Update title and description of #{iid}: {title}"),Self::Comment{iid,..}=>format!("Post comment to #{iid}"),Self::State{iid,close,..}=>format!("{} #{iid}",if *close{"Close"}else{"Reopen"}),Self::Approve{iid,sha}=>format!("Approve merge request !{iid} at {sha}"),Self::Merge{iid,sha,squash}=>format!("Merge request !{iid} at {sha}; squash: {squash}"),}}
 pub fn write(&self)->bool{!matches!(self,Self::List{..}|Self::Detail{..}|Self::Discussions{..}|Self::Diffs{..})}}
#[derive(Serialize)]
#[serde(rename_all="camelCase")]
pub struct Response{pub data:Value,pub next_page:Option<u32>}
pub fn endpoint(project:&str)->Result<String,String>{
 if project.len()>1024||project.split('/').count()<2||project.split('/').any(|s|s.is_empty()||s=="."||s==".."||!s.bytes().all(|c|c.is_ascii_alphanumeric()||b"-_.".contains(&c))){return Err("INVALID_GITLAB_PROJECT".into());}
 Ok(format!("https://gitlab.com/api/v4/projects/{}",project.replace('/',"%2F")))
}
fn text(s:&str,max:usize)->Result<(),String>{if s.len()>max||s.contains('\0'){Err("INVALID_GITLAB_TEXT".into())}else{Ok(())}}
fn iid(n:u64)->Result<(),String>{if n==0||n>u32::MAX as u64{Err("INVALID_GITLAB_IID".into())}else{Ok(())}}
fn page(n:u32)->Result<(),String>{if !(1..=1000).contains(&n){Err("GITLAB_PAGE_LIMIT".into())}else{Ok(())}}
fn send(client:&reqwest::blocking::Client,url:&str,method:reqwest::Method,body:Option<Value>,write:bool)->Result<Response,String>{
 let mut req=client.request(method,url).header("User-Agent","FLOE/0.1").header("Accept","application/json");
 if let Some(body)=body{req=req.header("Content-Type","application/json").body(serde_json::to_vec(&body).map_err(|_|"INVALID_GITLAB_ACTION")?);}
 let unknown=if write{"GITLAB_WRITE_OUTCOME_UNKNOWN: refresh the item before retrying"}else{"GITLAB_READ_FAILED"};
 let response=req.send().map_err(|_|unknown)?;
 match response.status().as_u16(){200..=202=>(),401=>return Err("GITLAB_AUTH_REQUIRED".into()),403|429=>return Err("GITLAB_ACCESS_OR_RATE_LIMIT".into()),404=>return Err("GITLAB_NOT_FOUND_OR_PRIVATE".into()),400|405|409|422=>return Err("GITLAB_WRITE_REJECTED: refresh item and permissions".into()),_=>return Err(unknown.into())}
 let next_page=response.headers().get("x-next-page").and_then(|h|h.to_str().ok()).filter(|s|!s.is_empty()).map(|s|s.parse::<u32>().map_err(|_|"INVALID_GITLAB_PAGE")).transpose()?;
 if next_page.is_some_and(|p|!(1..=1000).contains(&p)){return Err("GITLAB_PAGE_LIMIT".into());}
 if response.content_length().is_some_and(|n|n>2*1024*1024){return Err("GITLAB_RESPONSE_TOO_LARGE".into())}
 let mut bytes=Vec::new();response.take(2*1024*1024+1).read_to_end(&mut bytes).map_err(|_|unknown)?;
 if bytes.len()>2*1024*1024{return Err("GITLAB_RESPONSE_TOO_LARGE".into())}
 let data=serde_json::from_slice(&bytes).map_err(|_|unknown)?;Ok(Response{data,next_page})
}
pub fn execute(project:&str,kind:Kind,action:Action,credential:Option<&crate::credential_vault::Credential>)->Result<Response,String>{
 use reqwest::Method;
 let root=endpoint(project)?;let collection=format!("{root}/{}",kind.path());
 let mut headers=reqwest::header::HeaderMap::new();if let Some(c)=credential{headers.insert(reqwest::header::AUTHORIZATION,c.bearer_authorization()?);}
 let client=reqwest::blocking::Client::builder().https_only(true).no_proxy().redirect(reqwest::redirect::Policy::none()).retry(reqwest::retry::never()).default_headers(headers).connect_timeout(Duration::from_secs(8)).timeout(Duration::from_secs(25)).build().map_err(|_|"GITLAB_CLIENT_FAILED")?;
 if action.write()&&credential.is_none(){return Err("GITLAB_AUTH_REQUIRED".into());}
 let read=|url:&str|send(&client,url,Method::GET,None,false);
 let preflight=|n:u64,updated:Option<&str>,sha:Option<&str>|->Result<(),String>{iid(n)?;let result=read(&format!("{collection}/{n}"))?;
 if updated.is_some_and(|s|result.data["updated_at"].as_str()!=Some(s))||sha.is_some_and(|s|result.data["sha"].as_str()!=Some(s)){return Err("GITLAB_STALE_ITEM: reload before writing".into());}Ok(())};
 let mr=||if matches!(kind,Kind::MergeRequests){Ok(())}else{Err("GITLAB_MERGE_REQUEST_REQUIRED".to_string())};
 match action{
 Action::List{page:p}=>{page(p)?;read(&format!("{collection}?state=opened&order_by=updated_at&sort=desc&per_page=50&page={p}"))},
 Action::Detail{iid:n}=>{iid(n)?;read(&format!("{collection}/{n}"))},
 Action::Discussions{iid:n,page:p}=>{iid(n)?;page(p)?;read(&format!("{collection}/{n}/discussions?per_page=50&page={p}"))},
 Action::Diffs{iid:n,page:p}=>{mr()?;iid(n)?;page(p)?;read(&format!("{collection}/{n}/diffs?per_page=50&page={p}"))},
 Action::Create{title,description,source,target}=>{text(&title,1024)?;text(&description,65536)?;if title.trim().is_empty(){return Err("GITLAB_TITLE_REQUIRED".into())}let mut body=json!({"title":title,"description":description});if matches!(kind,Kind::MergeRequests){text(&source,1024)?;text(&target,1024)?;if source.is_empty()||target.is_empty()||source==target{return Err("GITLAB_BRANCHES_REQUIRED".into())}body["source_branch"]=json!(source);body["target_branch"]=json!(target);}send(&client,&collection,Method::POST,Some(body),true)},
 Action::Update{iid:n,title,description,updated}=>{text(&title,1024)?;text(&description,65536)?;if title.trim().is_empty(){return Err("GITLAB_TITLE_REQUIRED".into())}preflight(n,Some(&updated),None)?;send(&client,&format!("{collection}/{n}"),Method::PUT,Some(json!({"title":title,"description":description})),true)},
 Action::Comment{iid:n,body}=>{iid(n)?;text(&body,65536)?;if body.trim().is_empty(){return Err("GITLAB_COMMENT_REQUIRED".into())}send(&client,&format!("{collection}/{n}/notes"),Method::POST,Some(json!({"body":body})),true)},
 Action::State{iid:n,close,updated}=>{preflight(n,Some(&updated),None)?;send(&client,&format!("{collection}/{n}"),Method::PUT,Some(json!({"state_event":if close{"close"}else{"reopen"}})),true)},
 Action::Approve{iid:n,sha}=>{mr()?;preflight(n,None,Some(&sha))?;send(&client,&format!("{collection}/{n}/approve"),Method::POST,Some(json!({"sha":sha})),true)},
 Action::Merge{iid:n,sha,squash}=>{mr()?;preflight(n,None,Some(&sha))?;send(&client,&format!("{collection}/{n}/merge"),Method::PUT,Some(json!({"sha":sha,"squash":squash})),true)},
 }
}
