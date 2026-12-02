//! Explicit hydration policy only; never grants staging/commit/filter execution.
use super::super::*;
pub(crate) fn config_supported(entries:&[(String,String)])->bool {
 config_supported_for(entries,false)
}
pub(crate) fn config_supported_for(entries:&[(String,String)],signed:bool)->bool {
 let rest:Vec<_>=entries.iter().filter(|(key,_)|!key.starts_with("filter.lfs.")).cloned().collect();
 if if signed {config_policy::signed_requires_read_only(&rest)} else {config_policy::requires_read_only(&rest)} {return false;}
 entries.iter().filter(|(key,_)|key.starts_with("filter.lfs.")).all(|(key,value)|match key.as_str(){
  "filter.lfs.clean"=>value=="git-lfs clean -- %f",
  "filter.lfs.smudge"=>value=="git-lfs smudge -- %f",
  "filter.lfs.process"=>value=="git-lfs filter-process",
  "filter.lfs.required"=>value=="true",
  _=>false,
 })
}
fn attributes(path:&Path)->Result<bool>{
 let bytes=bounded(path,1024*1024)?;attributes_bytes(&bytes)
}
pub(crate) fn attributes_bytes(bytes:&[u8])->Result<bool>{
 if bytes.len()>1024*1024{return Err("LFS_ATTRIBUTES_LIMIT".into());}
 let text=std::str::from_utf8(bytes).map_err(err)?;
 for line in text.lines(){
  let line=line.trim();if line.is_empty()||line.starts_with('#'){continue;}
  let fields:Vec<_>=line.split_whitespace().collect();
  if fields.len()!=5||fields[0].starts_with(['!','"','['])||fields[0].contains('\\'){return Ok(false);}
  let mut attributes=fields[1..].to_vec();attributes.sort_unstable();
  if attributes!=["-text","diff=lfs","filter=lfs","merge=lfs"]{return Ok(false);}
 }
 Ok(true)
}
pub(crate) fn attributes_supported(root:&Path,git:&Path)->Result<bool>{
 fn walk(path:&Path,count:&mut usize,depth:usize)->Result<bool>{
  if depth>64{return Err("LFS_ATTRIBUTES_LIMIT".into());}
  for entry in fs::read_dir(path).map_err(err)?{
   let entry=entry.map_err(err)?;*count+=1;if *count>100000{return Err("LFS_ATTRIBUTES_LIMIT".into());}
   if entry.file_name()==".git"{continue;}
   let meta=fs::symlink_metadata(entry.path()).map_err(err)?;
   if is_link(&meta){return Ok(false);}
   if entry.file_name()==".gitattributes"&&!attributes(&entry.path())?{return Ok(false);}
   if meta.is_dir()&&!walk(&entry.path(),count,depth+1)?{return Ok(false);}
  }Ok(true)
 }
 let info=git.join("info/attributes");
 if fs::symlink_metadata(&info).is_ok()&&!attributes(&info)?{return Ok(false);}
 walk(root,&mut 0,0)
}
