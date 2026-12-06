//! Interactive local shell sessions. Inputs are forwarded only to an explicitly opened PTY.
use portable_pty::{native_pty_system,CommandBuilder,MasterPty,PtySize,Child};
use serde::Serialize;
use std::{collections::{HashMap,VecDeque},io::{Read,Write},path::Path,sync::{Arc,Mutex}};
struct Output {bytes:VecDeque<u8>,dropped:bool,closed:bool}
struct Session {master:Box<dyn MasterPty+Send>,writer:Box<dyn Write+Send>,child:Box<dyn Child+Send+Sync>,output:Arc<Mutex<Output>>}
#[derive(Default)]
pub struct Terminals(Mutex<HashMap<String,Session>>);
#[derive(Serialize)]
pub struct ReadResult {pub bytes:Vec<u8>,pub dropped:bool,pub closed:bool}
fn size(cols:u16,rows:u16)->Result<PtySize,String>{if !(2..=500).contains(&cols)||!(2..=300).contains(&rows){return Err("INVALID_TERMINAL_SIZE".into())}Ok(PtySize{rows,cols,pixel_width:0,pixel_height:0})}
impl Terminals {
 pub fn open(&self,root:&Path,cols:u16,rows:u16)->Result<String,String>{
  let mut sessions=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;
  if sessions.len()>=8{return Err("TERMINAL_SESSION_LIMIT".into())}
  let pair=native_pty_system().openpty(size(cols,rows)?).map_err(|e|e.to_string())?;
  #[cfg(windows)] let shell=std::env::var_os("COMSPEC").unwrap_or_else(||"cmd.exe".into());
  #[cfg(not(windows))] let shell=std::env::var_os("SHELL").filter(|s|Path::new(s).is_absolute()).unwrap_or_else(||"/bin/sh".into());
  let mut command=CommandBuilder::new(shell);command.cwd(root);command.env("TERM","xterm-256color");
  #[cfg(not(windows))] command.arg("-l");
  let mut reader=pair.master.try_clone_reader().map_err(|e|e.to_string())?;
  let writer=pair.master.take_writer().map_err(|e|e.to_string())?;
  let child=pair.slave.spawn_command(command).map_err(|e|e.to_string())?;
  drop(pair.slave);
  let output=Arc::new(Mutex::new(Output{bytes:VecDeque::new(),dropped:false,closed:false}));
  let sink=output.clone();
  std::thread::spawn(move||{let mut chunk=[0u8;8192];while let Ok(count)=reader.read(&mut chunk){if count==0{break}let Ok(mut out)=sink.lock()else{break};let overflow=(out.bytes.len()+count).saturating_sub(1024*1024);if overflow>0{out.bytes.drain(..overflow);out.dropped=true;}out.bytes.extend(&chunk[..count]);}if let Ok(mut out)=sink.lock(){out.closed=true;}});
  let id=uuid::Uuid::new_v4().to_string();sessions.insert(id.clone(),Session{master:pair.master,writer,child,output});Ok(id)
 }
 pub fn read(&self,id:&str)->Result<ReadResult,String>{let mut all=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;let s=all.get_mut(id).ok_or("TERMINAL_NOT_FOUND")?;let mut out=s.output.lock().map_err(|_|"TERMINAL_LOCK")?;let count=out.bytes.len().min(65536);let bytes=out.bytes.drain(..count).collect();let dropped=std::mem::take(&mut out.dropped);let _=s.child.try_wait().map_err(|e|e.to_string())?;Ok(ReadResult{bytes,dropped,closed:out.closed&&out.bytes.is_empty()})}
 pub fn write(&self,id:&str,data:&str)->Result<(),String>{if data.len()>65536{return Err("TERMINAL_INPUT_LIMIT".into())}let mut all=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;let s=all.get_mut(id).ok_or("TERMINAL_NOT_FOUND")?;s.writer.write_all(data.as_bytes()).and_then(|()|s.writer.flush()).map_err(|e|e.to_string())}
 pub fn resize(&self,id:&str,cols:u16,rows:u16)->Result<(),String>{self.0.lock().map_err(|_|"TERMINAL_LOCK")?.get(id).ok_or("TERMINAL_NOT_FOUND")?.master.resize(size(cols,rows)?).map_err(|e|e.to_string())}
 pub fn close(&self,id:&str)->Result<(),String>{let session=self.0.lock().map_err(|_|"TERMINAL_LOCK")?.remove(id);if let Some(mut s)=session{let _=s.child.kill();std::thread::spawn(move||{let _=s.child.wait();});}Ok(())}
 pub fn close_all(&self){if let Ok(mut all)=self.0.lock(){for (_,mut s) in all.drain(){let _=s.child.kill();std::thread::spawn(move||{let _=s.child.wait();});}}}
}
impl Drop for Terminals {fn drop(&mut self){self.close_all();}}
