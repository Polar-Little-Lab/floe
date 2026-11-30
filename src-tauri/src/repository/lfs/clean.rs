//! Explicit full-file cleaning for indexed pointers or canonical repository LFS attributes.
use super::super::*;
use std::io::{Read,Seek};
pub(crate) fn entry(root:&Path,repo:&Repository,index:&git2::Index,path:&Path,attributes:&Attributes)->Result<Option<IndexEntry>> {
 let previous=index.get_path(path,0);
 if previous.as_ref().is_some_and(|entry|!matches!(entry.mode,0o100644|0o100755)){return Err("UNSUPPORTED_LFS_MODE".into());}
 if !candidate(repo,index,path,attributes)?{return Err("LFS_NOT_TRACKED: configure canonical LFS attributes before staging this file".into());}
 let mut entry=previous.unwrap_or(IndexEntry{ctime:IndexTime::new(0,0),mtime:IndexTime::new(0,0),dev:0,ino:0,mode:0o100644,uid:0,gid:0,file_size:0,id:Oid::ZERO_SHA1,flags:0,flags_extended:0,path:path.to_str().ok_or("UNSUPPORTED_PATH")?.as_bytes().to_vec()});
 let full=rel(root,path)?;
 let meta=match fs::symlink_metadata(&full){Ok(meta)=>meta,Err(e) if e.kind()==std::io::ErrorKind::NotFound=>return Ok(None),Err(e)=>return Err(err(e))};
 if !meta.is_file()||is_link(&meta){return Err("UNSUPPORTED_LFS_WORKTREE_FILE".into());}
 let mut source=fs::File::open(&full).map_err(err)?;
 if source.metadata().map_err(err)?.len()!=meta.len(){return Err("LFS_CLEAN_SOURCE_CHANGED".into());}
 let mut small=Vec::new();
 if meta.len()<1024{source.by_ref().take(1024).read_to_end(&mut small).map_err(err)?;source.rewind().map_err(err)?;}
 let bytes=if std::str::from_utf8(&small).ok().and_then(super::pointer).is_some(){small}else{
  let(object,_)=super::cache::clean_source(root,&mut source,meta.len(),&||false)?;
  super::cache::clean_pointer(&object)?
 };
 #[cfg(unix)] {use std::os::unix::fs::PermissionsExt;entry.mode=if meta.permissions().mode()&0o111!=0{0o100755}else{0o100644};}
 entry.id=repo.blob(&bytes).map_err(err)?;entry.file_size=bytes.len() as u32;
 entry.ctime=IndexTime::new(0,0);entry.mtime=IndexTime::new(0,0);entry.dev=0;entry.ino=0;entry.flags=0;entry.flags_extended=0;
 Ok(Some(entry))
}

/// Use a separate isolated repository handle: no inherited/global attributes or
/// external filter program is loaded/executed. Repository policy validates the
/// working attribute files before this helper is called.
pub(crate) struct Attributes {repo:Repository,_directory:tempfile::TempDir}
impl Attributes {
 pub(crate) fn new(root:&Path)->Result<Self>{
  let repo=open(root)?;
  // libgit2 replaces its config through a lockfile. An open NamedTempFile
  // handle prevents that replacement on Windows; retain a private directory
  // instead, with all preparation file handles closed before config writes.
  let directory=tempfile::Builder::new().prefix("floe-attributes-").tempdir().map_err(err)?;
  let config_file=directory.path().join("config");
  let attributes_file=directory.path().join("attributes");
  fs::write(&config_file,b"").map_err(err)?;
  fs::write(&attributes_file,b"").map_err(err)?;
  let mut config=Config::open(&config_file).map_err(err)?;
  config.set_str("core.attributesfile",attributes_file.to_str().ok_or("UNSUPPORTED_PATH")?).map_err(err)?;
  #[cfg(windows)] config.set_bool("core.filemode",false).map_err(err)?;
  repo.set_config(&config.snapshot().map_err(err)?).map_err(err)?;
  Ok(Self{repo,_directory:directory})
 }
 pub(super) fn tracked(&self,path:&Path,index_only:bool)->Result<bool>{
  let flags=(if index_only{git2::AttrCheckFlags::INDEX_ONLY}else{git2::AttrCheckFlags::FILE_THEN_INDEX})|git2::AttrCheckFlags::NO_SYSTEM;
  for name in ["filter","diff","merge"] {
   if !matches!(git2::AttrValue::from_bytes(self.repo.get_attr_bytes(path,name,flags).map_err(err)?),git2::AttrValue::String("lfs")){return Ok(false);}
  }
  Ok(matches!(git2::AttrValue::from_bytes(self.repo.get_attr_bytes(path,"text",flags).map_err(err)?),git2::AttrValue::False))
 }
}

pub(crate) fn candidate(repo:&Repository,index:&git2::Index,path:&Path,attributes:&Attributes)->Result<bool>{
 let previous=index.get_path(path,0);
 if previous.as_ref().is_some_and(|entry|!matches!(entry.mode,0o100644|0o100755)){return Ok(false);}
 let indexed_pointer=if let Some(entry)=&previous {
  let(size,kind)=repo.odb().map_err(err)?.read_header(entry.id).map_err(err)?;
  if size<1024&&kind==git2::ObjectType::Blob {let blob=repo.find_blob(entry.id).map_err(err)?;std::str::from_utf8(blob.content()).ok().and_then(super::pointer).is_some()}else{false}
 }else{false};
 Ok(indexed_pointer||attributes.tracked(path,false)?)
}
impl Session {
 pub fn lfs_stage_candidates(&mut self,revision:&str)->Result<Vec<String>> {
  let snapshot=self.fresh(revision)?;
  if let Some(reason)=snapshot.lfs_checkout_block{return Err(format!("READ_ONLY: {reason}"));}
  let repo=open(&self.root)?;let index=repo.index().map_err(err)?;let mut files=Vec::new();let attributes=Attributes::new(&self.root)?;
  for change in snapshot.changes.iter().filter(|change|change.unstaged){
   let path=self.files.get(&change.id).ok_or("INVALID_FILE_ID")?;
   if candidate(&repo,&index,path,&attributes)?{files.push(change.id.clone());}
  }
  self.fresh(revision)?;Ok(files)
 }
}

#[cfg(test)]
mod attributes_tests {
 use super::*;
 #[test]
 fn isolated_attributes_config_can_be_replaced_and_reused(){
  let root=tempfile::tempdir().unwrap();Repository::init(root.path()).unwrap();
  fs::write(root.path().join(".gitattributes"),b"*.bin filter=lfs diff=lfs merge=lfs -text\n").unwrap();
  let attributes=Attributes::new(root.path()).unwrap();
  assert!(attributes.tracked(Path::new("asset.bin"),false).unwrap());
  assert!(!attributes.tracked(Path::new("plain.txt"),false).unwrap());
  assert!(attributes.tracked(Path::new("nested/asset.bin"),false).unwrap());
  #[cfg(windows)] assert!(!attributes.repo.config().unwrap().get_bool("core.filemode").unwrap());
 }
}
