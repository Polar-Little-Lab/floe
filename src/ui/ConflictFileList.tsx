import type {ReactNode} from 'react';
import type {MergeResolution} from '../types';
import {Check,ChevronRight} from '../OriginalIcons';
import './conflict-file-list.css';
export interface ConflictFileItem {id:string;path:string;resolution?:MergeResolution;onOpen?:()=>void;details:ReactNode}
/** Shared merge/replay conflict rows. A saved choice is not yet a Git write. */
export function ConflictFileList({items,busy,showResolved=true}:{items:ConflictFileItem[];busy:boolean;showResolved?:boolean}){
 return <div className="conflict-file-list">{(showResolved?[false,true]:[false]).map(resolved=>{
  const group=items.filter(item=>(item.resolution!==undefined)===resolved);
  return <details key={String(resolved)} className="conflict-file-group" open><summary>{resolved?'Resolved Files':'Conflicted Files'} ({group.length})</summary>
   {!group.length&&<p className="conflict-files-empty">{resolved?'No saved resolutions yet.':'No unresolved files.'}</p>}
   {group.map(item=><article key={item.id} className={`conflict-file-row${resolved?' resolved':''}`}>
    <div className="conflict-file-title"><span className="conflict-file-state" aria-label={resolved?'Resolution saved':'Needs resolution'}>{resolved?<Check size={15}/>:<span aria-hidden="true">⚠</span>}</span>{item.onOpen?<button disabled={busy} title={item.path} onClick={item.onOpen}><span>{item.path}</span><ChevronRight size={14}/></button>:<span>{item.path}</span>}</div>
    {item.resolution&&<small className="conflict-saved-choice">Saved choice: {item.resolution.kind==='text'?'Edited content':item.resolution.kind==='ours'?'Current':item.resolution.kind==='theirs'?'Incoming':'Delete file'}</small>}
    <details className="conflict-file-options"><summary>{item.onOpen?'Versions and quick resolution':'Resolve file'}</summary>{item.details}</details>
   </article>)}
  </details>;
 })}</div>;
}
