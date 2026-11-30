//! GPG signing primitive. Call only after native approval of program/key/payload.
//! Used by explicit signed commit/amend/tag commands with app-local tool selection.
#![allow(dead_code)]
use std::{fs,io::{Read,Seek,SeekFrom,Write},path::{Path,PathBuf},process::{Command,Stdio},time::{Duration,Instant}};
type Result<T>=std::result::Result<T,String>;
#[derive(Debug, serde::Serialize)]
#[serde(rename_all="camelCase")]
pub(crate) struct Verification {pub fingerprint:String,pub primary_fingerprint:Option<String>}
pub(crate) struct Gpg {pub program:PathBuf,pub fingerprint:String,pub program_digest:String}
impl Gpg {
 fn validate(&self)->Result<PathBuf>{
  if !self.program.is_absolute(){return Err("INVALID_SIGNING_CONFIGURATION".into());}
  let path=self.program.canonicalize().map_err(|_|"SIGNING_PROGRAM_UNAVAILABLE")?;
  if !fs::metadata(&path).map_err(|_|"SIGNING_PROGRAM_UNAVAILABLE")?.is_file(){return Err("INVALID_SIGNING_PROGRAM".into());}
  if crate::signing_settings::program_digest(&path)?!=self.program_digest{return Err("SIGNING_PROGRAM_CHANGED: select the GPG executable again".into());}Ok(path)
 }
 fn command(&self,program:&Path,directory:&Path)->Command{
  let mut command=Command::new(program);
  command.current_dir(directory).args(["--no-options","--batch","--no-tty","--no-auto-key-retrieve"])
   .stdin(Stdio::null()).stderr(Stdio::null());
  command
 }
 pub(crate) fn sign(&self,payload:&[u8],cancelled:impl Fn()->bool)->Result<String>{
  if !matches!(self.fingerprint.len(),40|64)||!self.fingerprint.bytes().all(|b|b.is_ascii_hexdigit()){return Err("SIGNING_KEY_REQUIRED: configure a full signing key fingerprint in Preferences".into());}
  if payload.is_empty()||payload.len()>1024*1024||payload.contains(&0){return Err("SIGNING_PAYLOAD_LIMIT".into());}
  let program=self.validate()?;
  let directory=tempfile::Builder::new().prefix("floe-sign-").tempdir().map_err(|_|"SIGNING_TEMP_FAILED")?;
  let input=directory.path().join("payload");let signature=directory.path().join("signature.asc");
  let mut file=fs::OpenOptions::new().write(true).create_new(true).open(&input).map_err(|_|"SIGNING_TEMP_FAILED")?;
  file.write_all(payload).and_then(|_|file.sync_all()).map_err(|_|"SIGNING_TEMP_FAILED")?;drop(file);
  let mut command=self.command(&program,directory.path());
  command.args(["--armor","--detach-sign","--digest-algo","SHA256","--local-user"]).arg(&self.fingerprint).args(["--output","-"]).arg("--").arg(&input);
  let armor=run(command,directory.path(),&cancelled)?;
  let armor=String::from_utf8(armor).map_err(|_|"INVALID_SIGNING_OUTPUT")?;
  if !armor.starts_with("-----BEGIN PGP SIGNATURE-----")||!armor.trim_end().ends_with("-----END PGP SIGNATURE-----")||armor.contains('\0'){return Err("INVALID_SIGNING_OUTPUT".into());}
  let mut file=fs::OpenOptions::new().write(true).create_new(true).open(&signature).map_err(|_|"SIGNING_TEMP_FAILED")?;
  file.write_all(armor.as_bytes()).map_err(|_|"SIGNING_TEMP_FAILED")?;drop(file);
  let mut verify=self.command(&program,directory.path());
  verify.args(["--status-fd","1","--verify","--"]).arg(&signature).arg(&input);
  let result=verify_output(run_output(verify,directory.path(),&cancelled)?)?;
  if !result.fingerprint.eq_ignore_ascii_case(&self.fingerprint)&&!result.primary_fingerprint.as_ref().is_some_and(|key|key.eq_ignore_ascii_case(&self.fingerprint)){return Err("SIGNING_KEY_MISMATCH".into());}
  if cancelled(){return Err("SIGNING_CANCELLED".into());}Ok(armor)
 }
 /// Cryptographic verification against the local public keyring only. This does
 /// not establish author identity or trust, and never fetches missing keys.
 pub(crate) fn verify(&self,payload:&[u8],armor:&[u8],cancelled:impl Fn()->bool)->Result<Verification>{
  if payload.is_empty()||payload.len()>1024*1024||payload.contains(&0)||armor.len()>65536||!armor.starts_with(b"-----BEGIN PGP SIGNATURE-----")||armor.contains(&0){return Err("INVALID_VERIFICATION_PAYLOAD".into());}
  let program=self.validate()?;
  let directory=tempfile::Builder::new().prefix("floe-verify-").tempdir().map_err(|_|"SIGNING_TEMP_FAILED")?;
  let input=directory.path().join("payload");let signature=directory.path().join("signature.asc");
  fs::write(&input,payload).map_err(|_|"SIGNING_TEMP_FAILED")?;
  fs::write(&signature,armor).map_err(|_|"SIGNING_TEMP_FAILED")?;
  let mut command=self.command(&program,directory.path());
  command.args(["--status-fd","1","--verify","--"]).arg(&signature).arg(&input);
  let result=verify_output(run_output(command,directory.path(),&cancelled)?)?;
  if cancelled(){return Err("SIGNING_CANCELLED".into());}
  Ok(result)
 }

}
fn verified_status(status:&str)->Result<Verification>{
 let records:Vec<_>=status.lines().filter_map(|line|line.strip_prefix("[GNUPG:] ")).collect();
 // Prefer the actionable specific status over ERRSIG/FAILURE that may accompany it.
 for (token,message) in [
  ("NO_PUBKEY","SIGNATURE_PUBLIC_KEY_MISSING: the public key is not in the local keyring; no key was downloaded"),
  ("REVKEYSIG","SIGNATURE_KEY_REVOKED: the signing key has been revoked"),
  ("EXPKEYSIG","SIGNATURE_KEY_EXPIRED: the signing key has expired"),
  ("EXPSIG","SIGNATURE_EXPIRED: the signature has expired"),
  ("BADSIG","SIGNATURE_BAD: the signature does not match this Git object"),
  ("NODATA","SIGNATURE_UNREADABLE: GPG could not read OpenPGP signature data"),
  ("ERRSIG","SIGNATURE_UNVERIFIABLE: GPG could not verify this signature"),
  ("FAILURE","SIGNATURE_VERIFICATION_FAILED: GPG reported a verification error"),
 ] {if records.iter().any(|line|line.split_whitespace().next()==Some(token)){return Err(message.into());}}
 let valid:Vec<_>=records.iter().filter_map(|line|line.strip_prefix("VALIDSIG ")).collect();
 if valid.len()!=1{return Err("SIGNING_VERIFICATION_FAILED".into());}
 let fields:Vec<_>=valid[0].split_whitespace().collect();
 let fingerprint=|value:&str|matches!(value.len(),40|64)&&value.bytes().all(|b|b.is_ascii_hexdigit());
 if !(fields.len()==9||fields.len()==10)||!fingerprint(fields[0])||fields.get(9).is_some_and(|key|!fingerprint(key)){return Err("INVALID_SIGNING_STATUS".into());}
 Ok(Verification{fingerprint:fields[0].to_ascii_uppercase(),primary_fingerprint:fields.get(9).map(|key|key.to_ascii_uppercase())})
}
struct ProcessOutput {success:bool,bytes:Vec<u8>}
fn verify_output(output:ProcessOutput)->Result<Verification>{
 let status=String::from_utf8(output.bytes).map_err(|_|"INVALID_SIGNING_STATUS")?;
 let result=verified_status(&status)?;
 if !output.success{return Err("SIGNATURE_VERIFICATION_FAILED: GPG did not finish successfully".into());}
 Ok(result)
}
fn run(command:Command,directory:&Path,cancelled:&impl Fn()->bool)->Result<Vec<u8>>{
 let output=run_output(command,directory,cancelled)?;
 if !output.success{return Err("SIGNING_FAILED: check the selected GPG key and native pinentry".into());}
 Ok(output.bytes)
}
fn run_output(mut command:Command,directory:&Path,cancelled:&impl Fn()->bool)->Result<ProcessOutput>{
 if cancelled(){return Err("SIGNING_CANCELLED".into());}
 let mut output=tempfile::NamedTempFile::new_in(directory).map_err(|_|"SIGNING_TEMP_FAILED")?;
 command.stdout(Stdio::from(output.as_file().try_clone().map_err(|_|"SIGNING_TEMP_FAILED")?));
 let mut child=command.spawn().map_err(|_|"SIGNING_PROGRAM_START_FAILED")?;let started=Instant::now();
 let status=loop{
  if cancelled()||started.elapsed()>Duration::from_secs(90)||output.as_file().metadata().map(|m|m.len()>65536).unwrap_or(true){let _=child.kill();let _=child.wait();return Err(if cancelled(){"SIGNING_CANCELLED"}else{"SIGNING_TIMEOUT_OR_OUTPUT_LIMIT"}.into());}
  match child.try_wait(){Ok(Some(status))=>break status,Ok(None)=>std::thread::sleep(Duration::from_millis(50)),Err(_)=>{let _=child.kill();let _=child.wait();return Err("SIGNING_PROCESS_FAILED".into());}}
 };
 output.as_file_mut().seek(SeekFrom::Start(0)).map_err(|_|"SIGNING_READ_FAILED")?;
 let mut bytes=Vec::new();output.as_file_mut().take(65537).read_to_end(&mut bytes).map_err(|_|"SIGNING_READ_FAILED")?;
 if bytes.len()>65536{return Err("SIGNING_OUTPUT_LIMIT".into());}Ok(ProcessOutput{success:status.success(),bytes})
}

#[cfg(test)]
mod tests {
 use super::*;
 #[test]
 fn verification_only_tool_cannot_create_a_signature(){
  let gpg=Gpg{program:PathBuf::from("not-executed"),program_digest:String::new(),fingerprint:String::new()};
  assert!(gpg.sign(b"payload",||false).unwrap_err().starts_with("SIGNING_KEY_REQUIRED:"));
 }

 #[test]
 fn failed_process_never_becomes_verified_and_missing_key_is_actionable(){
  let bytes=format!("[GNUPG:] VALIDSIG {} 2026-11-30 1795996800 0 4 0 1 8 00\n","A".repeat(40)).into_bytes();
  assert!(verify_output(ProcessOutput{success:false,bytes:bytes.clone()}).is_err());
  assert!(verify_output(ProcessOutput{success:true,bytes}).is_ok());
  let missing=b"[GNUPG:] ERRSIG 1234 1 8 00 1 9\n[GNUPG:] NO_PUBKEY 1234\n".to_vec();
  assert!(verify_output(ProcessOutput{success:false,bytes:missing}).unwrap_err().starts_with("SIGNATURE_PUBLIC_KEY_MISSING:"));
  for (token,code) in [("BADSIG","SIGNATURE_BAD:"),("REVKEYSIG","SIGNATURE_KEY_REVOKED:"),("EXPKEYSIG","SIGNATURE_KEY_EXPIRED:"),("EXPSIG","SIGNATURE_EXPIRED:"),("NODATA","SIGNATURE_UNREADABLE:")] {
   assert!(verified_status(&format!("[GNUPG:] {token} 1234\n")).unwrap_err().starts_with(code));
  }
 }
 #[test]
 fn verification_requires_one_valid_fingerprint_and_rejects_revocation() {
  let key="A".repeat(40);let primary="B".repeat(40);
  let line=format!("[GNUPG:] VALIDSIG {key} 2026-11-30 1795996800 0 4 0 1 8 00 {primary}\n");
  let result=verified_status(&line).unwrap();assert_eq!(result.fingerprint,key);assert_eq!(result.primary_fingerprint,Some(primary));
  assert!(verified_status(&(line.clone()+&line)).is_err());
  for status in ["BADSIG","ERRSIG","EXPSIG","EXPKEYSIG","REVKEYSIG","NO_PUBKEY","FAILURE"] {assert!(verified_status(&format!("{line}[GNUPG:] {status} ignored\n")).is_err());}
  assert!(verified_status("[GNUPG:] GOODSIG short User\n").is_err());
  assert!(verified_status("[GNUPG:] VALIDSIG short 2026-11-30 1 0 4 0 1 8 00\n").is_err());
 }
}
