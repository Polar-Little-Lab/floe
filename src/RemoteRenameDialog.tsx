import {useState} from 'react';
import {DialogHeader,DialogActions} from './ui/DialogChrome';
export function RemoteRenameDialog({name,busy,error,onClose,onRename}:{name:string;busy:boolean;error:string;onClose:()=>void;onRename:(value:string)=>void}){
 const [value,setValue]=useState(name);
 const valid=!!value.trim()&&value.trim()!==name;
 return <div className="modal-backdrop"><form className="modal reference-dialog" role="dialog" aria-modal="true" aria-label="Rename remote" onSubmit={e=>{e.preventDefault();if(!busy&&valid)onRename(value.trim());}}><DialogHeader busy={busy} onClose={onClose} closeLabel="Close remote rename">Rename remote {name}</DialogHeader><label>New remote name<input autoFocus className="wide-input" aria-label="New remote name" value={value} disabled={busy} maxLength={200} spellCheck={false} onChange={e=>setValue(e.target.value)}/></label><p>Updates local tracking references, default fetch rules, and branch upstream and push settings. Custom fetch destinations retain their existing paths.</p><p>The server repository and local branches stay unchanged.</p>{error&&<p role="alert" className="readonly-note">{error}</p>}<DialogActions><button className="primary" disabled={busy||!valid}>{busy?'Renaming…':'Rename remote'}</button></DialogActions></form></div>;
}
