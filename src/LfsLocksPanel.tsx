import {useRef,useState} from 'react';
import {FilterSelect} from './ui/FilterSelect';
import {api} from './api';
import type {Snapshot} from './types';
export function LfsLocksPanel({snapshot,disabled,onRun}:{snapshot:Snapshot;disabled:boolean;onRun:(task:()=>Promise<void>)=>Promise<void>}){
 const [mode,setMode]=useState<'all'|'ownership'>('all');
 const [endpoint,setEndpoint]=useState(''),[page,setPage]=useState<Awaited<ReturnType<typeof api.lfsLocks>>>(null),[pageNumber,setPageNumber]=useState(0),[pending,setPending]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const active=useRef(false),seen=useRef(new Set<string>());
 const read=async(next:boolean)=>{
  if(disabled||active.current)return;
  const address=endpoint.trim();try{const url=new URL(address);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error();}catch{setError('Enter an HTTPS LFS base URL without credentials, query or fragment.');return;}
  const cursor=next?page?.next_cursor??null:null;if(next&&!cursor)return;
  active.current=true;setPending(true);setError('');setMessage('');
  try{await onRun(async()=>{
   const result=await api.lfsLocks(snapshot,address,cursor,mode==='ownership');
   if(result===null){setMessage('Lock listing cancelled. Displayed results, if any, are from the previous request.');return;}
   if(!next)seen.current.clear();
   if(result.next_cursor&&seen.current.has(result.next_cursor))throw new Error('Server repeated a pagination cursor. Reload the first page.');
   if(cursor)seen.current.add(cursor);
   setPage(result);setPageNumber(value=>next?value+1:1);setMessage('Remote snapshot only. Locks may change after this request.');
  });}catch(e){setError(String(e));setPage(null);setPageNumber(0);}finally{active.current=false;setPending(false);}
 };
 return <section className="lfs-pointer-notice" aria-label="Remote LFS locks"><h3>Remote locks</h3><FilterSelect label="Lock listing mode" placeholder="Choose mode" value={mode} disabled={disabled||pending} options={[{value:'all',label:'All locks'},{value:'ownership',label:'Verify my locks'}]} onChange={value=>{if(value==='all'||value==='ownership'){setMode(value);setPage(null);setPageNumber(0);seen.current.clear();setMessage('');setError('');}}}/><label>LFS server URL <input type="url" placeholder="https://host/owner/repository.git/info/lfs" value={endpoint} disabled={disabled||pending} onChange={e=>{setEndpoint(e.target.value);setPage(null);setPageNumber(0);seen.current.clear();}}/></label><div className="setting-row"><button disabled={disabled||pending||!endpoint.trim()} onClick={()=>void read(false)}>List locks</button><button disabled={disabled||pending||!page?.next_cursor} onClick={()=>void read(true)}>Next lock page</button></div>
  {page&&<><p>Page {pageNumber} · {page.locks.length} locks{page.next_cursor?' · more pages available':''}</p><div className="selected-file-review">{page.locks.map(lock=><p key={lock.id}><code>{lock.path}</code> · {lock.owner?.name||'Owner not provided'} · {lock.locked_at}{lock.ownership&&<> · {lock.ownership==='ours'?'Owned by selected credential':'Owned by another user'}</>}</p>)}</div>{!page.locks.length&&<p>No locks on this page.</p>}</>}
  <p>Ownership is verified by the server for the credential selected in the native prompt, not inferred from display names. Each page is a separate snapshot. Lock creation and release are not connected yet.</p>{message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </section>;
}
