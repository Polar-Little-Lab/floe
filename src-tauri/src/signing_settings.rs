//! App-local signing tool selection. Stores no secret keys or passphrases.
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{Read, Write},
    path::Path,
};
const FILE: &str = "git-signing.json";
const LIMIT: u64 = 16384;
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Configuration {
    pub program:String,
    pub program_digest:String,
    pub fingerprint:String,
}
#[derive(Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Record {
    version: u32,
    configuration: Option<Configuration>,
}
#[derive(Debug, Serialize)]
pub struct State {
    pub configuration: Option<Configuration>,
    pub revision: String,
    pub warning: Option<String>,
}
pub(crate) fn validate(value:&Configuration)->Result<(),String>{
 if !Path::new(&value.program).is_absolute()||value.program.len()>4096||value.program.chars().any(char::is_control)||value.program_digest.len()!=64||!value.program_digest.bytes().all(|b|b.is_ascii_hexdigit())||(!value.fingerprint.is_empty()&&(!matches!(value.fingerprint.len(),40|64)||!value.fingerprint.bytes().all(|b|b.is_ascii_hexdigit()))){return Err("INVALID_SIGNING_CONFIGURATION".into());}Ok(())
}
pub(crate) fn program_digest(path:&Path)->Result<String,String>{
 let metadata=fs::metadata(path).map_err(|_|"SIGNING_PROGRAM_UNAVAILABLE")?;
 if !metadata.is_file()||metadata.len()>512*1024*1024{return Err("INVALID_SIGNING_PROGRAM".into());}
 let mut file=fs::File::open(path).map_err(|_|"SIGNING_PROGRAM_UNAVAILABLE")?;let mut hash=Sha256::new();let mut total=0u64;let mut buffer=[0u8;65536];
 loop{let n=file.read(&mut buffer).map_err(|_|"SIGNING_PROGRAM_READ_FAILED")?;if n==0{break;}total+=n as u64;if total>metadata.len(){return Err("SIGNING_PROGRAM_CHANGED".into());}hash.update(&buffer[..n]);}
 if total!=metadata.len(){return Err("SIGNING_PROGRAM_CHANGED".into());}Ok(format!("{:x}",hash.finalize()))
}
fn check(path: &Path) -> Result<(), String> {
    for p in path.ancestors() {
        match fs::symlink_metadata(p) {
            Ok(m) if m.file_type().is_symlink() => return Err("SIGNING_SYMLINK".into()),
            Ok(_) => (),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => (),
            Err(_) => return Err("SIGNING_ACCESS_FAILED".into()),
        }
    }
    Ok(())
}
fn bytes(dir: &Path) -> Result<Option<Vec<u8>>, String> {
    let path = dir.join(FILE);
    check(&path)?;
    match fs::symlink_metadata(&path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(_) => return Err("SIGNING_ACCESS_FAILED".into()),
        Ok(m) if !m.is_file() || m.len() > LIMIT => return Err("INVALID_SIGNING_FILE".into()),
        Ok(_) => (),
    }
    let mut bytes = vec![];
    fs::File::open(path)
        .map_err(|_| "SIGNING_ACCESS_FAILED")?
        .take(LIMIT + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| "SIGNING_READ_FAILED")?;
    if bytes.len() as u64 > LIMIT {
        return Err("INVALID_SIGNING_FILE".into());
    }
    Ok(Some(bytes))
}
fn revision(bytes: &Option<Vec<u8>>) -> String {
    match bytes {
        None => "missing".into(),
        Some(bytes) => format!("{:x}", Sha256::digest(bytes)),
    }
}
pub fn read(dir: &Path) -> Result<State, String> {
    let bytes = bytes(dir)?;
    let revision = revision(&bytes);
    let Some(bytes) = bytes else {
        return Ok(State {
            configuration: None,
            revision,
            warning: None,
        });
    };
    let parsed = serde_json::from_slice::<Record>(&bytes)
        .ok()
        .filter(|r| r.version == 1 && r.configuration.as_ref().is_none_or(|i| validate(i).is_ok()));
    match parsed {
        Some(r) => Ok(State {
            configuration: r.configuration,
            revision,
            warning: None,
        }),
        None => Ok(State {
            configuration: None,
            revision,
            warning: Some(
                "Saved configuration is invalid. Save or clear it to replace the damaged settings."
                    .into(),
            ),
        }),
    }
}
pub fn save(dir: &Path, expected: &str, configuration: Option<Configuration>) -> Result<State, String> {
    if expected.len() > 64 {
        return Err("INVALID_SIGNING_REVISION".into());
    }
    if let Some(i) = &configuration {
        validate(i)?;
    }
    check(dir)?;
    fs::create_dir_all(dir).map_err(|_| "SIGNING_ACCESS_FAILED")?;
    let lock_path = dir.join("git-signing.lock");
    check(&lock_path)?;
    if fs::symlink_metadata(&lock_path).is_ok_and(|m| !m.is_file()) {
        return Err("INVALID_SIGNING_LOCK".into());
    }
    let mut options = fs::OpenOptions::new();
    options.read(true).write(true).create(true).truncate(false);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.mode(0o600);
    }
    let lock = options
        .open(lock_path)
        .map_err(|_| "SIGNING_LOCK_FAILED")?;
    lock.try_lock().map_err(|_| "SIGNING_BUSY")?;
    // Persistent inode, released by closing handle, including on errors/process exit.
    if revision(&bytes(dir)?) != expected {
        return Err("STALE_SIGNING: Reload settings before saving.".into());
    }
    let mut temp = tempfile::NamedTempFile::new_in(dir).map_err(|_| "SIGNING_WRITE_FAILED")?;
    temp.write_all(
        &serde_json::to_vec(&Record {
            version: 1,
            configuration,
        })
        .map_err(|_| "SIGNING_SERIALIZE_FAILED")?,
    )
    .map_err(|_| "SIGNING_WRITE_FAILED")?;
    temp.as_file()
        .sync_all()
        .map_err(|_| "SIGNING_SYNC_FAILED")?;
    temp.persist(dir.join(FILE))
        .map_err(|_| "SIGNING_WRITE_FAILED")?;
    #[cfg(unix)]
    fs::File::open(dir)
        .and_then(|f| f.sync_all())
        .map_err(|_| "SIGNING_SYNC_FAILED")?;
    read(dir)
}

#[cfg(test)]
mod tests {
 use super::*;
 #[test]
 fn verification_only_configuration_accepts_no_key_but_not_short_keys(){
  let mut config=Configuration{program:std::env::current_exe().unwrap().to_str().unwrap().into(),program_digest:"A".repeat(64),fingerprint:String::new()};
  assert!(validate(&config).is_ok());
  config.fingerprint="12345678".into();assert!(validate(&config).is_err());
  config.fingerprint="B".repeat(40);assert!(validate(&config).is_ok());
 }
}
