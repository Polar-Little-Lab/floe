import {LaunchpadRepositoryNavigation} from './ui/LaunchpadRepositoryNavigation';
import {LaunchpadCounts,useLaunchpadCounts} from './ui/LaunchpadCounts';
import {combinedTaskCount,taskCountLabel,taskCountDescription,type TaskCount} from './launchpadCounts';
import {snoozeActive,taskIdentityKey} from './taskSnoozes';
import {launchpadDestinations,type LaunchpadTaskView} from './launchpadDestinations';
export type {LaunchpadTaskView} from './launchpadDestinations';
import {SettingsPopover} from './ui/SettingsPopover';
import {LaunchpadSlots} from './ui/LaunchpadSlots';
import {LaunchpadSearchProvider,LaunchpadTaskToolbar} from './ui/LaunchpadSearch';
import {ProviderNavigation,useProviderNavigation} from './ProviderNavigation';
import {TaskGroupProvider} from './ui/TaskGroup';
import {ProviderTablePreferences} from './ui/ProviderTable';
import {LaunchpadViewSettings} from './LaunchpadViewSettings';
import {useLaunchpadViewPreferences} from './launchpadViewPreferences';
import {readGeneralPreferences} from './generalPreferences';
import {Users,Settings,Plus} from './OriginalIcons';
import {ScreenNavigation} from './ui/WorkspaceScreen';
import type {ReactNode,RefObject} from 'react';
import {SavedTaskPreferences,type TaskPreferences} from './TaskPreferenceControls';
import type {TaskSnooze,TaskIdentity} from './taskSnoozes';
import {WorkspaceTaskResults} from './WorkspaceTaskResults';
import {api} from './api';
import type {NamedWorkspaceGroup,NamedWorkspaceState,SavedWorkspaceView} from './namedWorkspaces';
import {LaunchpadWorkspaces} from './LaunchpadWorkspaces';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {LaunchpadPullRequests} from './LaunchpadPullRequests';
import {LaunchpadIssues} from './LaunchpadIssues';
type TaskView='all'|'pulls'|'issues'|'wips'|'snoozed';
export type LaunchpadViewRequest=RefObject<((view:LaunchpadTaskView,after?:()=>void)=>void)|null>;
export type RepositoryManagementActions={onNewWorkspace:()=>void;workspaceDisabled:boolean;workspaceLoading:boolean;groups:NamedWorkspaceGroup[];workspaceWarning:string;onWorkspace:(id:string,manage:boolean)=>void;onReloadWorkspaces:()=>void};
type LaunchpadTasksProps={onViewChange?:(view:LaunchpadTaskView)=>void;viewRequest?:LaunchpadViewRequest;initialView?:LaunchpadTaskView;disabled?:boolean;onSelect?:(id:string)=>void;onOpenPath?:(path:string)=>void;repositories?:ReactNode|((actions:RepositoryManagementActions)=>ReactNode);openWips?:ReactNode};
export function LaunchpadTasks(props:LaunchpadTasksProps){const navigation=useProviderNavigation();return <LaunchpadCounts><LaunchpadSearchProvider>{navigation?<LaunchpadTasksContent {...props}/>:<ProviderNavigation><LaunchpadTasksContent {...props}/></ProviderNavigation>}</LaunchpadSearchProvider></LaunchpadCounts>;}
function LaunchpadTasksContent({onViewChange,viewRequest,initialView,disabled=false,onSelect,onOpenPath,repositories,openWips}:LaunchpadTasksProps){
 const navigation=useProviderNavigation();
 const [workspaceEditorRequest,setWorkspaceEditorRequest]=useState(0);
 const [workspaceManageRequest,setWorkspaceManageRequest]=useState(0),[workspaceNavigationError,setWorkspaceNavigationError]=useState('');
 const [group,setGroup]=useState<NamedWorkspaceGroup|null>(null);
 const [settings,setSettings]=useState<NamedWorkspaceState|null>(null),[saving,setSaving]=useState(false),[managementBusy,setManagementBusy]=useState(false);
 const savingRef=useRef(false);
 const saveViews=async(views:SavedWorkspaceView[])=>{if(disabled||managementBusy||savingRef.current||!settings?.workspace||settings.warning||!group)throw Error('Workspace settings are not ready.');savingRef.current=true;setSaving(true);try{const workspace={...settings.workspace,groups:settings.workspace.groups.map(g=>g.id===group.id?{...g,views}:g)};setSettings(await api.saveNamedWorkspaces(settings.revision,workspace));}finally{savingRef.current=false;setSaving(false);}};
 const saveSnoozes=async(snoozes:TaskSnooze[])=>{if(disabled||managementBusy||savingRef.current||!settings||settings.warning)throw Error('Workspace settings are not ready.');savingRef.current=true;setSaving(true);try{setSettings(await api.saveNamedWorkspaces(settings.revision,{...(settings.workspace??{groups:[],selected:null}),snoozes}));}finally{savingRef.current=false;setSaving(false);}};
 const savePins=async(pins:TaskIdentity[])=>{if(disabled||managementBusy||savingRef.current||!settings||settings.warning)throw Error('Workspace settings are not ready.');savingRef.current=true;setSaving(true);try{setSettings(await api.saveNamedWorkspaces(settings.revision,{...(settings.workspace??{groups:[],selected:null}),pins}));}finally{savingRef.current=false;setSaving(false);}};
 const reloadViews=async()=>{if(savingRef.current||managementBusy)throw Error('Workspace settings are busy.');savingRef.current=true;setSaving(true);try{setSettings(await api.loadNamedWorkspaces());}finally{savingRef.current=false;setSaving(false);}};
 const preferencesReady=!!settings&&!settings.warning;
 const preferences:TaskPreferences={pins:settings?.workspace?.pins??[],snoozes:settings?.workspace?.snoozes??[],savePins,saveSnoozes};
 const [view,setView]=useState<TaskView|'repositories'>(()=>initialView??readGeneralPreferences().launchpadView);
 useEffect(()=>{onViewChange?.(view);},[view,onViewChange]);
 const changeView=(next:TaskView|'repositories',applied?:()=>void)=>{if(next===view&&!applied)return;navigation?.request(()=>{setView(next);applied?.();});};
 const openWorkspace=(id:string,manage:boolean)=>{if(disabled||managementBusy||savingRef.current||!settings?.workspace||settings.warning||!settings.workspace.groups.some(group=>group.id===id))return;navigation?.request(()=>{void(async()=>{if(savingRef.current)return;savingRef.current=true;setSaving(true);setWorkspaceNavigationError('');try{const result=settings.workspace!.selected===id?settings:await api.saveNamedWorkspaces(settings.revision,{...settings.workspace!,selected:id});setSettings(result);setView('all');if(manage)setWorkspaceManageRequest(value=>value+1);}catch(error){setWorkspaceNavigationError(String(error));}finally{savingRef.current=false;setSaving(false);}})();});};
 const [viewSelectionVersion,setViewSelectionVersion]=useState(0);
 useLayoutEffect(()=>{if(!viewRequest)return;viewRequest.current=(next,after)=>{if(disabled||saving||managementBusy)return;if(next===view){after?.();return;}changeView(next,()=>{setViewSelectionVersion(value=>value+1);after?.();});};return()=>{viewRequest.current=null;};});
 const [wipsVisited,setWipsVisited]=useState(view==='wips'||view==='all');
 useEffect(()=>{if(view==='wips'||view==='all')setWipsVisited(true);},[view]);
 const countScope=group?JSON.stringify([group.id,group.repositories.map(r=>[r.owner,r.repo])]):'single';
 const counts=useLaunchpadCounts(countScope);
 const [countNow,setCountNow]=useState(Date.now);
 useEffect(()=>{const timer=window.setInterval(()=>setCountNow(Date.now()),1000);return()=>window.clearInterval(timer);},[]);
 const memberships=group?new Set(group.repositories.map(repo=>(repo.owner+'/'+repo.repo).toLowerCase())):null;
 const snoozedCount=new Set(preferences.snoozes.filter(entry=>snoozeActive(entry,countNow)&&(!memberships||memberships.has(entry.task.repository.toLowerCase()))).map(entry=>taskIdentityKey(entry.task))).size;
 const destinations=launchpadDestinations.filter(item=>item.id!=='repositories'||!!repositories).map(item=>{
  if(item.id==='repositories')return item;
  const count:TaskCount|undefined=item.id==='snoozed'?(preferencesReady?{value:snoozedCount,partial:false}:undefined):item.id==='all'?combinedTaskCount(counts):counts[item.id];
  return {...item,badge:taskCountLabel(count),badgeDescription:item.id==='snoozed'&&preferencesReady?`${snoozedCount} active saved snoozes on this device`:taskCountDescription(count)};
 });
 const tablePreferences=useLaunchpadViewPreferences();
 const [filterHost,setFilterHost]=useState<HTMLSpanElement|null>(null),[refreshHost,setRefreshHost]=useState<HTMLSpanElement|null>(null);
 const [saveViewActionHost,setSaveViewActionHost]=useState<HTMLSpanElement|null>(null);
 return <LaunchpadRepositoryNavigation groups={settings?.warning?[]:settings?.workspace?.groups??[]} selected={settings?.warning?null:group} disabled={disabled||saving||managementBusy} onOpen={onOpenPath} onManage={id=>{if(disabled||saving||managementBusy||!settings||settings.warning)return;if(id)openWorkspace(id,true);else changeView('repositories');}}><LaunchpadSlots.Provider value={{scope:view==='repositories'?null:group?'workspace':view==='pulls'?'pulls':view==='issues'?'issues':null,filters:filterHost,refresh:refreshHost}}><TaskGroupProvider><ProviderTablePreferences.Provider value={tablePreferences.value}><section aria-label="Launchpad tasks">
 <div className="launchpad-navigation-bar" hidden={view==='repositories'}>
  <ScreenNavigation label="Task view" value={view} disabled={disabled||saving||managementBusy} onChange={next=>changeView(next,()=>setViewSelectionVersion(value=>value+1))} items={destinations}/>
  <span className="launchpad-save-view-slot" ref={setSaveViewActionHost} hidden={view==='repositories'}>{!group&&<button className="save-view-entry" disabled title="Select a workspace to save its task view"><Plus size={13}/>Save a View</button>}</span>
  <div className="launchpad-scope"><button aria-pressed="true" title="Tasks and workspaces on this device"><Users size={15}/>Personal</button><button disabled title="Team accounts and shared workspaces are not implemented">Team</button><SettingsPopover label="View Settings" icon={<Settings size={15}/>} disabled={disabled||saving||managementBusy}>{close=><LaunchpadViewSettings value={tablePreferences.value} onChange={tablePreferences.save} onReset={tablePreferences.reset} warning={tablePreferences.warning} onClose={close}/>}</SettingsPopover></div></div>
  <div hidden={view!=='repositories'}>{typeof repositories==='function'?repositories({workspaceLoading:saving||managementBusy,groups:settings?.workspace?.groups??[],workspaceWarning:workspaceNavigationError||settings?.warning||'',onWorkspace:openWorkspace,onReloadWorkspaces:()=>{void reloadViews().then(()=>setWorkspaceNavigationError('')).catch(error=>setWorkspaceNavigationError(String(error)));},workspaceDisabled:disabled||saving||managementBusy||!settings||!!settings.warning,onNewWorkspace:()=>{if(disabled||saving||managementBusy||!settings||settings.warning)return;navigation?.request(()=>{setView('all');setWorkspaceEditorRequest(value=>value+1);},undefined,{preserveWorkspaceDraft:true});}}):repositories}</div>
  <div hidden={view==='repositories'}>
  <LaunchpadTaskToolbar onRefreshHost={setRefreshHost}/>
  <div className="workspace-management">
   <LaunchpadWorkspaces manageRequest={workspaceManageRequest} editorRequest={workspaceEditorRequest} onFilterHost={setFilterHost} compact disabled={disabled||saving} onSelection={setGroup} externalState={settings} onState={setSettings} onBusy={setManagementBusy}/>
  </div>
  {/* Workspace storage failures do not block independent personal repository actions. */}
  {!group&&!managementBusy&&!saving&&!preferencesReady&&<p role="status" className="history-base">Workspace preferences are unavailable. Personal repository actions remain available; saved pins and snoozes are not applied until workspace settings recover.</p>}
  {group&&<WorkspaceTaskResults viewSelectionVersion={viewSelectionVersion} saveViewActionHost={saveViewActionHost} key={JSON.stringify([group.id,group.repositories.map(r=>[r.owner,r.repo])])} group={group} view={view==='repositories'?'all':view} onSelect={onSelect} onOpenPath={onOpenPath} snoozes={settings?.workspace?.snoozes??[]} onSaveSnoozes={saveSnoozes} pins={settings?.workspace?.pins??[]} onSavePins={savePins} disabled={disabled||saving||managementBusy} onViewChange={changeView} onSaveViews={saveViews} onReloadViews={reloadViews}/>}
  {!group&&wipsVisited&&<div hidden={view!=='wips'&&view!=='all'}>{openWips??<p>Open a repository to check local changes.</p>}</div>}
  {!group&&view!=='wips'&&(view==='snoozed'||preferences.pins.length>0)&&<SavedTaskPreferences kind={view==='pulls'||view==='issues'?view:'all'} preferences={preferences} mode={view==='snoozed'?'snoozes':'pins'} disabled={disabled||saving||managementBusy||!settings||!!settings.warning}/>}
  <div hidden={!!group||view==='issues'||view==='wips'||view==='snoozed'}><LaunchpadPullRequests disabled={disabled||saving||managementBusy} preferences={preferencesReady?preferences:undefined}/></div>
  <div hidden={!!group||view==='pulls'||view==='wips'||view==='snoozed'}><LaunchpadIssues disabled={disabled||saving||managementBusy} preferences={preferencesReady?preferences:undefined}/></div>
  </div>
 </section></ProviderTablePreferences.Provider></TaskGroupProvider></LaunchpadSlots.Provider></LaunchpadRepositoryNavigation>;
}
