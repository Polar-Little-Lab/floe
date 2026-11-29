import {useRef,useState} from 'react';
import {useDraftPresence,type DraftPresence} from '../useDraftPresence';
export function MilestoneEditor({number,title,disabled,onSave,onDirty}:{number:number|null;title:string|null;disabled:boolean;onSave:(previous:number|null,next:number|null)=>Promise<boolean>;onDirty?:DraftPresence}){
 const [draft,setDraft]=useState<string|null>(null),[original,setOriginal]=useState<number|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const working=useRef(false);
 const next=draft?.trim()?Number(draft):null;
 const valid=draft!==null&&(draft.trim()===''||(/^\d+$/.test(draft.trim())&&Number.isSafeInteger(next)&&next!>0));
 useDraftPresence('metadata-milestone',draft!==null&&(!valid||next!==original),onDirty);
 async function save(){
  if(working.current||disabled||!valid||next===original)return;
  working.current=true;setBusy(true);setError('');
  try{if(await onSave(original,next))setDraft(null);}catch(e){setError(String(e));}finally{working.current=false;setBusy(false);}
 }
 return <section className="provider-metadata-section"><div className="provider-discussion-heading"><h3>Milestone</h3>{draft===null&&<button disabled={disabled} onClick={()=>{setOriginal(number);setDraft(number===null?'':String(number));setError('');}}>Edit milestone</button>}</div>{draft===null?<p>{title??(number===null?'None':`#${number}`)}</p>:<form onSubmit={event=>{event.preventDefault();void save();}}><input aria-label="Milestone number" inputMode="numeric" value={draft} maxLength={16} disabled={disabled||busy} onChange={event=>setDraft(event.target.value)}/><p className="history-base">Enter this repository’s milestone number, or leave empty to remove it.</p><div className="setting-row"><button disabled={disabled||busy||!valid||next===original}>Save milestone</button><button type="button" disabled={disabled||busy} onClick={()=>{setDraft(null);setError('');}}>Cancel</button></div></form>}{error&&<p role="alert">{error}</p>}</section>;
}
