//! Validate the staged tree before an LFS commit or amend.
use super::super::*;
pub(crate) fn validate(root:&Path,repo:&Repository)->Result<()> {
 let index=repo.index().map_err(err)?;
 if index.has_conflicts(){return Err("LFS_COMMIT_CONFLICT".into());}
 if index.len()>100000{return Err("LFS_COMMIT_INDEX_LIMIT".into());}
 let head=match repo.head(){
  Ok(reference)=>Some(reference.peel_to_commit().map_err(err)?.tree().map_err(err)?),
  Err(e) if matches!(e.code(),git2::ErrorCode::UnbornBranch|git2::ErrorCode::NotFound)=>None,
  Err(e)=>return Err(err(e)),
 };
 let odb=repo.odb().map_err(err)?;
 let attributes=super::clean::Attributes::new(root)?;
 // Validate every staged attributes file before using any staged matching rule.
 for entry in index.iter(){
  let path=Path::new(std::str::from_utf8(&entry.path).map_err(err)?);
  if path.file_name().is_some_and(|name|name==".gitattributes") {
   let(size,kind)=odb.read_header(entry.id).map_err(err)?;
   if !matches!(entry.mode,0o100644|0o100755)||kind!=git2::ObjectType::Blob||size>1024*1024{return Err("UNSUPPORTED_STAGED_ATTRIBUTES".into());}
   let blob=repo.find_blob(entry.id).map_err(err)?;
   if !super::checkout_policy::attributes_bytes(blob.content())?{return Err("UNSUPPORTED_STAGED_ATTRIBUTES".into());}
  }
 }
 for entry in index.iter(){
  let path=Path::new(std::str::from_utf8(&entry.path).map_err(err)?);
  if !attributes.tracked(path,true)?{continue;}
  let(size,kind)=odb.read_header(entry.id).map_err(err)?;
  if !matches!(entry.mode,0o100644|0o100755)||kind!=git2::ObjectType::Blob||size>=1024{return Err(format!("LFS_POINTER_REQUIRED: {}",path.display()));}
  let blob=repo.find_blob(entry.id).map_err(err)?;
  let(oid,size)=std::str::from_utf8(blob.content()).ok().and_then(super::pointer).ok_or_else(||format!("LFS_POINTER_REQUIRED: {}",path.display()))?;
  let changed=head.as_ref().and_then(|tree|tree.get_path(path).ok()).is_none_or(|old|old.id()!=entry.id);
  if changed&&!super::cache::verify_if_present(root,&super::protocol::Object{oid:oid.into(),size},&||false)?{return Err(format!("LFS_CACHE_REQUIRED: {}",path.display()));}
 }
 Ok(())
}
