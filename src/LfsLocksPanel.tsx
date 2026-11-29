import {LfsEndpointSuggestions} from './LfsEndpointSuggestions';
import {useRef,useState} from 'react';
import {FilterSelect} from './ui/FilterSelect';
import {useInitialVisibleRead} from './useInitialVisibleRead';
import {api} from './api';
import type {Snapshot} from './types';
export function LfsLocksPanel({snapshot,disabled,onRun,ready,initialPath}:{initialPath?:string;snapshot:Snapshot;disabled:boolean;ready:boolean;onRun:(task:()=>Promise<void>)=>Promise<void>}){
 const [path,setPath]=useState(initialPath??''),[record,setRecord]=useState<Awaited<ReturnType<typeof api.lfsLockWriteRecord>>>(null),[reviewed,setReviewed]=useState(false);
 const [recordLoaded,setRecordLoaded]=useState(false),[recordError,setRecordError]=useState('');
 const [mode,setMode]=useState<'all'|'ownership'>('all');
 const [endpoint,setEndpoint]=useState(''),[page,setPage]=useState<Awaited<ReturnType<typeof api.lfsLocks>>>(null),[pageNumber,setPageNumber]=useState(0),[pending,setPending]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const active=useRef(false),seen=useRef(new Set<string>());
 const loadRecord=async()=>{
  setReviewed(false);
  try{const result=await api.lfsLockWriteRecord(snapshot);setRecord(result);setRecordLoaded(true);setRecordError('');}
  catch(e){setRecordLoaded(false);setRecordError(String(e));throw e;}
 };
 const reloadRecord=async()=>{
  if(disabled||active.current)return;active.current=true;setPending(true);
  try{await onRun(loadRecord);}catch(e){setRecordLoaded(false);setRecordError(String(e));}finally{active.current=false;setPending(false);}
 };
 useInitialVisibleRead(ready,disabled,reloadRecord,snapshot.repoId);
 const writesBlocked=!recordLoaded||!!recordError||!!record;
 const read=async(next:boolean)=>{
  if(disabled||active.current)return;
  const address=endpoint.trim();try{const url=new URL(address);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error();}catch{setError('Enter an HTTPS LFS base URL without credentials, query or fragment.');return;}
  const cursor=next?page?.next_cursor??null:null;if(next&&!cursor)return;
  active.current=true;setPending(true);setError('');setMessage('');
  try{await onRun(async()=>{
   await loadRecord();
   const result=await api.lfsLocks(snapshot,address,cursor,mode==='ownership');
   if(result===null){setMessage('Lock listing cancelled. Displayed results, if any, are from the previous request.');return;}
   if(!next)seen.current.clear();
   if(result.next_cursor&&seen.current.has(result.next_cursor))throw new Error('Server repeated a pagination cursor. Reload the first page.');
   if(cursor)seen.current.add(cursor);
   setPage(result);setPageNumber(value=>next?value+1:1);setMessage('Remote snapshot only. Locks may change after this request.');
  });}catch(e){setError(String(e));setPage(null);setPageNumber(0);}finally{active.current=false;setPending(false);}
 };
 const write=async(lock?:{id:string;path:string;locked_at:string})=>{
  if(disabled||active.current||writesBlocked)return;active.current=true;setPending(true);setError('');setMessage('');
  try{await onRun(async()=>{try{const result=await api.writeLfsLock(snapshot,endpoint.trim(),lock?.path??path.trim(),lock?.id??null,lock?.locked_at??null);setMessage(result?`${lock?'Released':'Created'} lock for ${result.path}. Reload locks to see current state.`:'Lock request cancelled.');if(result){setPage(null);if(!lock)setPath('');}}finally{await loadRecord();}});}catch(e){setError(String(e));}finally{active.current=false;setPending(false);}
 };
 const inspect=async()=>{
  if(disabled||active.current||!record)return;active.current=true;setPending(true);setError('');setReviewed(false);
  try{await onRun(async()=>{const result=await api.inspectLfsLockWrite(snapshot,record.id);await loadRecord();setMessage(result?'Server observation saved. It describes current state, not proof that the previous request succeeded.':'Inspection cancelled.');});}catch(e){setError(String(e));}finally{active.current=false;setPending(false);}
 };
 const review=async()=>{
  if(disabled||active.current||!record||!reviewed)return;active.current=true;setPending(true);setError('');
  try{await onRun(async()=>{if(await api.acknowledgeLfsLockWrite(snapshot,record.id)){await loadRecord();setMessage('Request acknowledged locally. No remote operation was retried.');}});}catch(e){setError(String(e));}finally{active.current=false;setPending(false);}
 };
 return <section className="lfs-pointer-notice" aria-label="Remote LFS locks"><h3>Remote locks</h3><FilterSelect label="Lock listing mode" placeholder="Choose mode" value={mode} disabled={disabled||pending} options={[{value:'all',label:'All locks'},{value:'ownership',label:'Verify my locks'}]} onChange={value=>{if(value==='all'||value==='ownership'){setMode(value);setPage(null);setPageNumber(0);seen.current.clear();setMessage('');setError('');}}}/><LfsEndpointSuggestions remotes={snapshot.remotes??[]} value={endpoint} disabled={disabled||pending} onChange={value=>{setEndpoint(value);setPage(null);setPageNumber(0);seen.current.clear();setMessage('');setError('');}}/><label>LFS server URL <input type="url" placeholder="https://host/owner/repository.git/info/lfs" value={endpoint} disabled={disabled||pending} onChange={e=>{setEndpoint(e.target.value);setPage(null);setPageNumber(0);seen.current.clear();}}/></label><div className="setting-row"><button disabled={disabled||pending||!endpoint.trim()} onClick={()=>void read(false)}>List locks</button><button disabled={disabled||pending||!page?.next_cursor} onClick={()=>void read(true)}>Next lock page</button></div>
  {page&&<><p>Page {pageNumber} · {page.locks.length} locks{page.next_cursor?' · more pages available':''}</p><div className="selected-file-review">{page.locks.map(lock=><p key={lock.id}><code>{lock.path}</code> · {lock.owner?.name||'Owner not provided'} · {lock.locked_at}{lock.ownership&&<> · {lock.ownership==='ours'?'Owned by selected credential':'Owned by another user'}</>}{lock.ownership==='ours'&&<button disabled={disabled||pending||writesBlocked} onClick={()=>void write(lock)}>Release lock</button>}</p>)}</div>{!page.locks.length&&<p>No locks on this page.</p>}</>}
  <label>Repository-relative file path <input value={path} placeholder="assets/design.psd" disabled={disabled||pending||writesBlocked} onChange={e=>setPath(e.target.value)} maxLength={4096}/></label><button disabled={disabled||pending||writesBlocked||!path.trim()||!endpoint.trim()} onClick={()=>void write()}>Create lock</button>
  <button disabled={disabled||pending} onClick={()=>void reloadRecord()}>Reload local lock request</button>
  {!recordLoaded&&!recordError&&<p role="status">Reading local lock request before enabling writes…</p>}
  {recordError&&<p role="alert">Local lock request could not be read: {recordError}. Lock writes remain blocked.</p>}
  {record&&<section aria-label="Uncertain LFS lock request"><p>A previous {record.lockId?'release':'create'} request needs review: {record.path} · {record.endpoint}</p><button disabled={disabled||pending} onClick={()=>void inspect()}>Inspect this request on server</button>{record.observation&&<p>Observed {new Date(record.observation.checkedAt*1000).toLocaleString()}: {record.observation.matchingLocks} locks at this path, {record.observation.ownedLocks} owned by the selected credential.{record.lockId&&<> Original lock ID {record.observation.originalLockPresent?'is present':'was not found'}.</>} This snapshot does not establish the cause of the current state.</p>}<label><input type="checkbox" checked={reviewed} disabled={disabled||pending} onChange={e=>setReviewed(e.target.checked)}/>I inspected this request's remote lock state.</label><button disabled={disabled||pending||!reviewed} onClick={()=>void review()}>Acknowledge request outcome</button></section>}
  <p>Ownership is verified by the server for the credential selected in the native prompt, not inferred from display names. Each page is a separate snapshot. Release rechecks ownership with the chosen credential. Force unlock and automatic retry are not enabled.</p>{message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </section>;
}
