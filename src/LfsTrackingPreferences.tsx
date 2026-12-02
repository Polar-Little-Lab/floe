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
 return <SettingsSection title="Tracking Patterns"><p>Repository: {snapshot.name}</p><SettingField label="New Pattern"><input aria-label="New LFS tracking pattern" placeholder="Enter a pattern (e.g. *.zip)" value={pattern} maxLength={1024} disabled={!available||busy||pending} onChange={e=>setPattern(e.target.value)}/><button disabled={!available||busy||pending||!!block||!data||!pattern.trim()} onClick={()=>void change(pattern.trim(),true)}>Add tracking pattern</button></SettingField>
  <p>Edits root .gitattributes only. Nested and info attributes may add other rules. Whole-file staging stores matching content in the local LFS cache and stages a pointer. Adding a pattern alone does not convert existing files or rewrite commits.</p>
  {block&&<p role="status">{block}</p>}
  {data?.patterns.map(value=><div className="setting-row" key={value}><code>{value}</code><button disabled={busy||pending||!!block} onClick={()=>void change(value,false)}>Remove tracking pattern</button></div>)}
  {data&&!data.patterns.length&&<p>No supported LFS tracking patterns in root .gitattributes.</p>}
  <div className="setting-row"><button disabled={!available||busy||pending} onClick={()=>void load()}>Reload tracking patterns</button>{onObjects&&<button disabled={!available||busy||pending} onClick={onObjects}>Open LFS objects and transfers</button>}</div>
  {data&&<details><summary>View .gitattributes</summary><pre>{data.text||'(empty)'}</pre></details>}
  {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </SettingsSection>;
}
