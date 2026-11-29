import {LfsEndpointSuggestions} from './LfsEndpointSuggestions';
import {useEffect,useRef,useState} from 'react';
import {api} from './api';
import {FilterSelect} from './ui/FilterSelect';
import type {Snapshot} from './types';
import type {LfsIndexCatalog} from './lfsIndexCatalog';
type Row={path:string;state:'checking'|'applied'|'alreadyPresent'|'cancelled'|'failed';detail?:string};
export function LfsBatchCheckoutPanel({catalog,snapshot,disabled,onRun,onSnapshot,initialMode='checkout'}:{initialMode?:'checkout'|'pull';catalog:LfsIndexCatalog;snapshot:Snapshot;disabled:boolean;onRun:(task:()=>Promise<void>)=>Promise<void>;onSnapshot:(next:Snapshot)=>void}){
 const [mode,setMode]=useState<'checkout'|'pull'>(initialMode),[endpoint,setEndpoint]=useState('');
 const [rows,setRows]=useState<Row[]>([]),[running,setRunning]=useState(false),[stopping,setStopping]=useState(false),[message,setMessage]=useState('');
 const active=useRef(false),mounted=useRef(true),stop=useRef(false),request=useRef<string|null>(null);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;stop.current=true;if(request.current)void api.cancelLfsDownload(request.current).catch(()=>{});};},[]);
 const start=async()=>{
  if(disabled||active.current||(snapshot.lfsCheckoutBlock===undefined?snapshot.writeBlock:snapshot.lfsCheckoutBlock)||catalog.skippedNonUtf8||!catalog.pointerPaths)return;
  const address=endpoint.trim();
  if(mode==='pull'){try{const url=new URL(address);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw new Error();}catch{setMessage('Enter an HTTPS LFS base URL without credentials, query or fragment.');return;}}
  active.current=true;stop.current=false;setRunning(true);setStopping(false);setRows([]);setMessage('');
  const results:Row[]=[];let current=snapshot,started=false;
  const report=()=>{if(mounted.current)setRows(results.map(row=>({...row})));};
  try{await onRun(async()=>{
   started=true;
   try{
    // Expand every path: one object may hydrate several independent files.
    for(const object of catalog.objects)for(const path of object.paths){
     if(stop.current||!mounted.current){if(mounted.current)setMessage('Stopped before the next file. Completed files are retained.');return;}
     const row:Row={path,state:'checking'};results.push(row);report();
     try{
      let preview=await api.previewLfsCheckout(current,path,object.oid,object.size);
      if(stop.current||!mounted.current){row.state='cancelled';report();return;}
      if(preview.worktreeState==='hydrated'){row.state='alreadyPresent';report();continue;}
      if(!['pointer','missing'].includes(preview.worktreeState))throw new Error('Working file contains local edits or an unsupported path. No later files were changed.');
      if(mode==='pull'&&preview.cache.state==='missing'){
       row.detail='Fetching missing object…';report();
       const downloadId=crypto.randomUUID();request.current=downloadId;
       const downloaded=await api.downloadLfsObject(current,object.oid,object.size,address,downloadId);
       request.current=null;
       if(downloaded===null||downloaded==='cancelled'||stop.current||!mounted.current){row.state='cancelled';row.detail='Fetch stopped; this file was not checked out.';report();return;}
       if(downloaded!=='created'&&downloaded!=='alreadyPresent')throw new Error('Unexpected LFS fetch result.');
       preview=await api.previewLfsCheckout(current,path,object.oid,object.size);
       if(stop.current||!mounted.current){row.state='cancelled';row.detail='Object retained in cache; checkout cancelled.';report();return;}
       if(!['pointer','missing'].includes(preview.worktreeState))throw new Error('Working file changed during fetch. It was not overwritten.');
       row.detail='Object fetched; preparing checkout.';report();
      }
      if(!['verified','presentUnverified'].includes(preview.cache.state))throw new Error('Cached object is missing or invalid. Fetch it before checking out this file.');
      const id=crypto.randomUUID();request.current=id;
      const next=await api.checkoutLfs(current,path,object.oid,object.size,id);
      request.current=null;
      if(next===null){row.state='cancelled';report();if(mounted.current)setMessage('Confirmation cancelled. Remaining files were not changed.');return;}
      current=next;onSnapshot(next);row.state='applied';row.detail=undefined;report();
     }catch(error){row.state='failed';row.detail=String(error);report();if(mounted.current)setMessage('Batch stopped. Inspect this file and recover any interrupted operation before starting again.');return;}
     finally{request.current=null;}
    }
    if(mounted.current)setMessage('All scanned LFS paths are checked out or already contain the verified object.');
   }finally{try{onSnapshot(await api.refresh(current.repoId));}catch(error){if(mounted.current)setMessage('Repository refresh failed; inspect the repository before another batch. '+String(error));}}
  });if(!started)throw new Error('Another operation prevented the batch from starting.');}
  catch(error){if(mounted.current)setMessage(String(error));}
  finally{active.current=false;request.current=null;if(mounted.current){setRunning(false);setStopping(false);}}
 };
 const cancel=async()=>{stop.current=true;setStopping(true);if(request.current){try{await api.cancelLfsDownload(request.current);}catch(error){if(mounted.current)setMessage('Current cancellation could not be delivered. The queue will stop before its next file. '+String(error));}}};
 const complete=rows.filter(row=>row.state==='applied'||row.state==='alreadyPresent').length;
 return <section className="lfs-pointer-notice" aria-label="Checkout indexed LFS files"><h3>{mode==='pull'?'Pull':'Checkout'} all indexed LFS files</h3><FilterSelect label="LFS working file operation" placeholder="Choose operation" value={mode} disabled={disabled||running} options={[{value:'checkout',label:'Checkout cached files'},{value:'pull',label:'Pull missing objects and checkout'}]} onChange={value=>{if(value==='checkout'||value==='pull'){setMode(value);setRows([]);setMessage('');}}}/><p>{catalog.pointerPaths} paths from the complete index scan, including filtered-out paths. Cached objects are verified before use. Each file still requires native confirmation. Completed files remain if a later file fails.</p>
  {mode==='pull'&&<><LfsEndpointSuggestions remotes={snapshot.remotes??[]} value={endpoint} disabled={disabled||running} onChange={setEndpoint}/><p>Downloads missing objects, then checks out each eligible path. Existing corrupt cache entries stop the operation. Each network destination requires native approval. Git branches and refs are unchanged.</p><label>LFS server URL <input type="url" value={endpoint} placeholder="https://host/owner/repository.git/info/lfs" disabled={disabled||running} onChange={event=>setEndpoint(event.target.value)}/></label></>}
  {catalog.skippedNonUtf8>0&&<p role="alert">The scan omitted non-UTF-8 paths. Whole-index checkout is unavailable.</p>}
  {(snapshot.lfsCheckoutBlock===undefined?snapshot.writeBlock:snapshot.lfsCheckoutBlock)&&<p role="status">{(snapshot.lfsCheckoutBlock===undefined?snapshot.writeBlock:snapshot.lfsCheckoutBlock)}</p>}
  <button disabled={disabled||running||!!(snapshot.lfsCheckoutBlock===undefined?snapshot.writeBlock:snapshot.lfsCheckoutBlock)||catalog.skippedNonUtf8>0||!catalog.pointerPaths||(mode==='pull'&&!endpoint.trim())} onClick={()=>void start()}>{rows.length?'Start new batch':mode==='pull'?'Pull indexed files':'Checkout indexed files'}</button>
  {running&&<button disabled={stopping} onClick={()=>void cancel()}>{stopping?'Stopping…':'Stop checkout batch'}</button>}
  {!!rows.length&&<><p role="status">{complete}/{catalog.pointerPaths} files complete</p><div className="selected-file-review">{rows.slice(-200).map(row=><p key={row.path}>{row.path} · {row.state}{row.detail&&<> · {row.detail}</>}</p>)}</div>{rows.length>200&&<p>Showing the most recent 200 file results.</p>}</>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
