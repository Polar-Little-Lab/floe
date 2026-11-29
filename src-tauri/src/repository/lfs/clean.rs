//! Explicit full-file cleaning of an already indexed LFS pointer.
use super::super::*;
use std::io::{Read,Seek};
pub(crate) fn entry(root:&Path,repo:&Repository,index:&git2::Index,path:&Path)->Result<Option<IndexEntry>> {
 let mut entry=index.get_path(path,0).ok_or("LFS_NOT_INDEXED: stage a tracked LFS file")?;
 if !matches!(entry.mode,0o100644|0o100755){return Err("UNSUPPORTED_LFS_MODE".into());}
 let (size,kind)=repo.odb().map_err(err)?.read_header(entry.id).map_err(err)?;
 if size>=1024||kind!=git2::ObjectType::Blob{return Err("LFS_NOT_INDEXED_POINTER".into());}
 let blob=repo.find_blob(entry.id).map_err(err)?;
 if std::str::from_utf8(blob.content()).ok().and_then(super::pointer).is_none(){return Err("LFS_NOT_INDEXED_POINTER".into());}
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
