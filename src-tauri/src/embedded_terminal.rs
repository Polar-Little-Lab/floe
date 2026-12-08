//! Interactive local shell sessions. Inputs are forwarded only to an explicitly opened PTY.
use portable_pty::{native_pty_system,CommandBuilder,MasterPty,PtySize,Child};
use serde::Serialize;
use std::{collections::{HashMap,VecDeque},io::{Read,Write},path::Path,sync::{Arc,Mutex}};
struct Output {bytes:VecDeque<u8>,dropped:bool,closed:bool}
struct Session {master:Box<dyn MasterPty+Send>,writer:Arc<Mutex<Box<dyn Write+Send>>>,child:Box<dyn Child+Send+Sync>,output:Arc<Mutex<Output>>}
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
  let id=uuid::Uuid::new_v4().to_string();sessions.insert(id.clone(),Session{master:pair.master,writer:Arc::new(Mutex::new(writer)),child,output});Ok(id)
 }
 pub fn read(&self,id:&str)->Result<ReadResult,String>{let mut all=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;let s=all.get_mut(id).ok_or("TERMINAL_NOT_FOUND")?;let mut out=s.output.lock().map_err(|_|"TERMINAL_LOCK")?;let count=out.bytes.len().min(65536);let bytes=out.bytes.drain(..count).collect();let dropped=std::mem::take(&mut out.dropped);let _=s.child.try_wait().map_err(|e|e.to_string())?;Ok(ReadResult{bytes,dropped,closed:out.closed&&out.bytes.is_empty()})}
 pub fn write(&self,id:&str,data:&str)->Result<(),String>{
  if data.len()>65536{return Err("TERMINAL_INPUT_LIMIT".into())}
  // PTY writes can block while a program is not reading input. Never retain the
  // registry lock here: closing/killing that session must remain possible.
  let writer={let all=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;all.get(id).ok_or("TERMINAL_NOT_FOUND")?.writer.clone()};
  let mut writer=writer.lock().map_err(|_|"TERMINAL_LOCK")?;
  writer.write_all(data.as_bytes()).and_then(|()|writer.flush()).map_err(|e|e.to_string())
 }
 pub fn resize(&self,id:&str,cols:u16,rows:u16)->Result<(),String>{self.0.lock().map_err(|_|"TERMINAL_LOCK")?.get(id).ok_or("TERMINAL_NOT_FOUND")?.master.resize(size(cols,rows)?).map_err(|e|e.to_string())}
 pub fn close(&self,id:&str)->Result<(),String>{
  let mut all=self.0.lock().map_err(|_|"TERMINAL_LOCK")?;
  if let Some(session)=all.get_mut(id){
   if session.child.try_wait().map_err(|e|format!("TERMINAL_CLOSE_FAILED: {e}"))?.is_none(){
    session.child.kill().map_err(|e|format!("TERMINAL_CLOSE_FAILED: {e}"))?;
   }
  }
  // Keep the registered session on failure so the UI can retain it and retry.
  let session=all.remove(id);drop(all);
  if let Some(mut session)=session{std::thread::spawn(move||{let _=session.child.wait();});}Ok(())
 }
 pub fn close_all(&self){if let Ok(mut all)=self.0.lock(){for (_,mut s) in all.drain(){let _=s.child.kill();std::thread::spawn(move||{let _=s.child.wait();});}}}
}
impl Drop for Terminals {fn drop(&mut self){self.close_all();}}

#[cfg(test)]
mod tests {
 use super::*;
 use std::sync::{mpsc,atomic::{AtomicBool,Ordering}};
 use std::time::Duration;
 #[derive(Debug,Clone)]
 struct TestChild(Arc<AtomicBool>,Arc<AtomicBool>);
 impl portable_pty::ChildKiller for TestChild {
  fn kill(&mut self)->std::io::Result<()>{if self.1.swap(false,Ordering::SeqCst){return Err(std::io::Error::other("fixture kill failure"));}self.0.store(true,Ordering::SeqCst);Ok(())}
  fn clone_killer(&self)->Box<dyn portable_pty::ChildKiller+Send+Sync>{Box::new(self.clone())}
 }
 impl Child for TestChild {
  fn try_wait(&mut self)->std::io::Result<Option<portable_pty::ExitStatus>>{Ok(None)}
  fn wait(&mut self)->std::io::Result<portable_pty::ExitStatus>{Ok(portable_pty::ExitStatus::with_exit_code(0))}
  fn process_id(&self)->Option<u32>{None}
  #[cfg(windows)] fn as_raw_handle(&self)->Option<std::os::windows::io::RawHandle>{None}
 }
 struct BlockedWriter{entered:mpsc::Sender<()>,release:mpsc::Receiver<()>}
 impl Write for BlockedWriter {
  fn write(&mut self,data:&[u8])->std::io::Result<usize>{let _=self.entered.send(());let _=self.release.recv();Ok(data.len())}
  fn flush(&mut self)->std::io::Result<()>{Ok(())}
 }
 #[test]
 fn blocked_input_does_not_block_session_close(){
  // Allocate a PTY without spawning a shell or reading user startup files.
  let pair=native_pty_system().openpty(size(80,24).unwrap()).unwrap();
  let (entered_tx,entered_rx)=mpsc::channel();let (release_tx,release_rx)=mpsc::channel();
  let killed=Arc::new(AtomicBool::new(false));let terminals=Arc::new(Terminals::default());
  terminals.0.lock().unwrap().insert("blocked".into(),Session{master:pair.master,writer:Arc::new(Mutex::new(Box::new(BlockedWriter{entered:entered_tx,release:release_rx}))),child:Box::new(TestChild(killed.clone(),Arc::new(AtomicBool::new(false)))),output:Arc::new(Mutex::new(Output{bytes:VecDeque::new(),dropped:false,closed:false}))});
  let worker_terminals=terminals.clone();let writer=std::thread::spawn(move||worker_terminals.write("blocked","input"));
  entered_rx.recv_timeout(Duration::from_secs(5)).expect("writer did not start");
  let registry_available=terminals.0.try_lock().is_ok();
  if registry_available{terminals.close("blocked").unwrap();}
  // Release even on regression so this test never strands a blocked worker.
  let _=release_tx.send(());writer.join().unwrap().unwrap();
  assert!(registry_available,"blocked PTY write held the session registry");
  assert!(killed.load(Ordering::SeqCst),"close did not reach the child while input was blocked");
  assert!(terminals.0.lock().unwrap().is_empty());
 }
 #[test]
 fn failed_close_keeps_session_for_retry(){
  let pair=native_pty_system().openpty(size(80,24).unwrap()).unwrap();
  let killed=Arc::new(AtomicBool::new(false));let terminals=Terminals::default();
  terminals.0.lock().unwrap().insert("retry".into(),Session{master:pair.master,writer:Arc::new(Mutex::new(Box::new(std::io::sink()))),child:Box::new(TestChild(killed.clone(),Arc::new(AtomicBool::new(true)))),output:Arc::new(Mutex::new(Output{bytes:VecDeque::new(),dropped:false,closed:false}))});
  assert!(terminals.close("retry").unwrap_err().contains("TERMINAL_CLOSE_FAILED"));
  assert!(terminals.0.lock().unwrap().contains_key("retry"));
  assert!(!killed.load(Ordering::SeqCst));
  terminals.close("retry").unwrap();
  assert!(killed.load(Ordering::SeqCst));
  assert!(terminals.0.lock().unwrap().is_empty());
 }

}
