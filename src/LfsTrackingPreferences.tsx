import {X} from './OriginalIcons';
import './ui/lfs-preferences.css';
import {useRef,useState} from 'react';
import {api} from './api';
import type {Snapshot} from './types';
import {SettingsSection,SettingField} from './ui/WorkspaceScreen';
import {useInitialVisibleRead} from './useInitialVisibleRead';
import {usePreferencesDraft} from './ui/PreferencesDrafts';
export function LfsTrackingPreferences({snapshot,available,busy,onRun,onSnapshot,onObjects}:{snapshot:Snapshot;onObjects?:()=>void;available:boolean;busy:boolean;onRun:(task:()=>Promise<void>)=>Promise<void>;onSnapshot:(next:Snapshot)=>void}){
 const [data,setData]=useState<Awaited<ReturnType<typeof api.lfsTracking>>|null>(null),[pattern,setPattern]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const active=useRef(false);const markSaved=usePreferencesDraft(!!pattern,pending);
 const block=snapshot.signedLfsWriteBlock===null?null:(snapshot.lfsCheckoutBlock===undefined?snapshot.writeBlock:snapshot.lfsCheckoutBlock);
 const run=async(task:()=>Promise<void>)=>{if(active.current||busy)return;active.current=true;setPending(true);setError('');try{await onRun(task);}catch(e){setError(String(e));}finally{active.current=false;setPending(false);}};
 const load=()=>run(async()=>{setData(await api.lfsTracking(snapshot));});
 useInitialVisibleRead(available,busy,load,snapshot.repoId);
 const change=(value:string,tracked:boolean)=>run(async()=>{
  if(!data)return;
  try{const next=await api.mutate(snapshot,{kind:'setLfsTracking',pattern:value,tracked,expected_digest:data.digest});onSnapshot(next);setData(await api.lfsTracking(next));if(tracked){setPattern('');markSaved();}setMessage('Root .gitattributes updated. The change is not staged; existing files were not converted.');}
  catch(e){setData(null);try{onSnapshot(await api.refresh(snapshot.repoId));}catch{}throw e;}
 });
 return <div className="lfs-tracking-preferences"><SettingsSection title="Tracking Patterns" divider="none"><SettingField label="New Pattern"><form className="lfs-pattern-form" onSubmit={event=>{event.preventDefault();if(available&&!busy&&!pending&&!block&&data&&pattern.trim())void change(pattern.trim(),true);}}><input aria-label="New LFS tracking pattern" placeholder="Enter a pattern (e.g. *.zip)" value={pattern} maxLength={1024} disabled={!available||busy||pending} onChange={e=>setPattern(e.target.value)}/><button className="btn btn-success" disabled={!available||busy||pending||!!block||!data||!pattern.trim()}>Add tracking pattern</button></form>
  {data&&<details className="lfs-attributes"><summary>View .gitattributes</summary><pre>{data.text||'(empty)'}</pre></details>}
  <ul className="lfs-pattern-list" aria-label="LFS tracking patterns">{data?.patterns.map(value=><li key={value}><code>{value}</code><button aria-label={`Remove tracking pattern ${value}`} title="Remove tracking pattern" disabled={busy||pending||!!block} onClick={()=>void change(value,false)}><X size={14}/></button></li>)}</ul>
  {data&&!data.patterns.length&&<p className="history-base">No supported LFS tracking patterns in root .gitattributes.</p>}
  {block&&<p role="status">{block}</p>}
  <details className="lfs-tracking-help"><summary>About tracking patterns</summary><p>Edits root .gitattributes only. Nested and info attributes may add other rules. Whole-file staging stores matching content in the local LFS cache and stages a pointer. Adding a pattern alone does not convert existing files or rewrite commits.</p></details>
  <div className="lfs-tracking-actions"><button disabled={!available||busy||pending} onClick={()=>void load()}>Reload tracking patterns</button>{onObjects&&<button disabled={!available||busy||pending} onClick={onObjects}>Open LFS objects and transfers</button>}</div>
  {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </SettingField></SettingsSection></div>;
}
