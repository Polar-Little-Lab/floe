import {TaskQuickActions} from './ui/TaskQuickActions';
import {TaskGroup} from './ui/TaskGroup';
import {ProviderTable} from './ui/ProviderTable';
import {ProviderRepositorySummary} from './ui/ProviderItemSummary';
import {OpenLaunchpadRepository} from './ui/LaunchpadRepositoryNavigation';
import {PanelTools} from './ui/PanelTools';
import {useTaskSearch} from './ui/LaunchpadSearch';
import {useEffect,useRef,useState} from 'react';
import {taskIdentity,taskIdentityKey,snoozeActive,snoozeTask,unsnoozeTask,setTaskPinned,type SnoozeDuration,type TaskIdentity,type TaskSnooze} from './taskSnoozes';
export interface TaskPreferences {pins:TaskIdentity[];snoozes:TaskSnooze[];savePins:(pins:TaskIdentity[])=>Promise<void>;saveSnoozes:(snoozes:TaskSnooze[])=>Promise<void>}
export function useTaskPreferences(preferences?:TaskPreferences){
 const [now,setNow]=useState(Date.now),[error,setError]=useState('');const working=useRef(false);
 useEffect(()=>{if(!preferences)return;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[!!preferences]);
 const pinned=new Set((preferences?.pins??[]).map(taskIdentityKey)),snoozed=new Set((preferences?.snoozes??[]).filter(e=>snoozeActive(e,now)).map(e=>taskIdentityKey(e.task)));
 const change=async(task:TaskIdentity,action:'pin'|'unpin'|'unsnooze'|SnoozeDuration)=>{if(!preferences||working.current)return;working.current=true;setError('');try{if(action==='pin'||action==='unpin')await preferences.savePins(setTaskPinned(preferences.pins,task,action==='pin'));else await preferences.saveSnoozes(action==='unsnooze'?unsnoozeTask(preferences.snoozes,task):snoozeTask(preferences.snoozes,task,action,Date.now()));setNow(Date.now());}catch(e){setError(String(e));}finally{working.current=false;}};
 return {pinned,snoozed,error,change};
}
export function TaskPreferenceControls({task,pinned,disabled,change}:{task:TaskIdentity;pinned:boolean;disabled:boolean;change:ReturnType<typeof useTaskPreferences>['change']}){return <><button disabled={disabled} aria-pressed={pinned} onClick={()=>void change(task,pinned?'unpin':'pin')}>{pinned?'Unpin task':'Pin task'}</button><button disabled={disabled} onClick={()=>void change(task,1)}>Snooze 1 hour</button><button disabled={disabled} onClick={()=>void change(task,4)}>Snooze 4 hours</button><button disabled={disabled} title="Tomorrow at 9:00 AM in your current local timezone" onClick={()=>void change(task,'tomorrow')}>Snooze until tomorrow at 9:00 AM</button></>;}
export function visiblePreferenceItems<T extends {id:string}>(items:T[],repository:string,kind:'pulls'|'issues',state:ReturnType<typeof useTaskPreferences>):T[]{return items.filter(i=>!state.snoozed.has(taskIdentityKey(taskIdentity(repository,kind,i.id)))).sort((a,b)=>Number(state.pinned.has(taskIdentityKey(taskIdentity(repository,kind,b.id))))-Number(state.pinned.has(taskIdentityKey(taskIdentity(repository,kind,a.id)))));}
export function SavedTaskPreferences({preferences,mode,disabled,kind='all'}:{kind?:'all'|'pulls'|'issues';preferences:TaskPreferences;mode:'pins'|'snoozes';disabled:boolean}){
 const state=useTaskPreferences(preferences),[query]=useTaskSearch();
 const saved=mode==='pins'?preferences.pins.filter(task=>!state.snoozed.has(taskIdentityKey(task))):preferences.snoozes.filter(entry=>state.snoozed.has(taskIdentityKey(entry.task))).map(entry=>entry.task);
 const terms=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const entries=saved.filter(task=>(kind==='all'||task.kind===kind)&&terms.every(term=>`${task.repository} ${task.kind==='pulls'?'pull request':'issue'} ${task.id}`.toLocaleLowerCase().includes(term)));
 const title=mode==='pins'?'Saved task pins':'Snoozed tasks';
 return <section aria-label="Saved task preferences"><p className="history-base">Saved on this device. Task details are not loaded here; entries may refer to closed or deleted items.</p>{state.error&&<p role="alert">{state.error} Reload workspaces before retrying.</p>}<TaskGroup id={`saved-tasks:${mode}:${kind}`} title={title} count={entries.length}><ProviderTable label={title} empty={saved.length?'No saved tasks match these filters.':`No saved ${mode}.`} rows={entries.map(task=>{
 const until=preferences.snoozes.find(entry=>taskIdentityKey(entry.task)===taskIdentityKey(task))?.until;
 return {id:taskIdentityKey(task),pin:<TaskQuickActions pinned={state.pinned.has(taskIdentityKey(task))} snoozed={mode==='snoozes'} disabled={disabled} onPin={()=>void state.change(task,state.pinned.has(taskIdentityKey(task))?'unpin':'pin')} onSnooze={duration=>void state.change(task,duration??'unsnooze')}/>,status:<span>{mode==='pins'?'Pinned':'Snoozed'}</span>,item:<div><strong>{task.kind==='pulls'?'Pull request':'Issue'}</strong><small> · Saved ID {task.id}</small>{mode==='snoozes'&&until&&Number.isFinite(new Date(until).getTime())&&<p className="history-base">Until <time dateTime={new Date(until).toISOString()}>{new Date(until).toLocaleString()}</time></p>}</div>,author:<span>Not loaded</span>,collaborators:<span>Not loaded</span>,repository:<ProviderRepositorySummary repository={task.repository}/>,actions:<><button disabled={disabled} onClick={()=>void state.change(task,mode==='pins'?'unpin':'unsnooze')}>{mode==='pins'?'Unpin saved task':'Unsnooze saved task'}</button><PanelTools label="Saved task actions" floating><OpenLaunchpadRepository repository={task.repository} disabled={disabled}/></PanelTools></>};
 })}/></TaskGroup></section>;
}
