import {providerWriteFailure} from './providerWriteFailure';
import {TaskQuickActions} from './ui/TaskQuickActions';
import {useReportTaskCount} from './ui/LaunchpadCounts';
import {ProviderItemStatus} from './ui/ProviderItemStatus';
import {ProviderItemActions} from './ui/ProviderItemActions';
import {ProviderFeedEmpty} from './ui/ProviderFeedEmpty';
import {ProviderItemSummary,ProviderRepositorySummary,ProviderPeople} from './ui/ProviderItemSummary';
import {MetadataFilter} from './ui/MetadataFilter';
import {Tag,Users,FileText} from './OriginalIcons';
import {useTaskSearch} from './ui/LaunchpadSearch';
import {useProviderPanel} from './useProviderPanel';
import {useLaunchpadRepositoryScope} from './launchpadRepositoryScope';
import {TaskGroup} from './ui/TaskGroup';
import {ProviderFilterBar} from './ui/ProviderFilterBar';
import {ProviderFeedHeader} from './ui/ProviderFeedHeader';
import {ProviderTable} from './ui/ProviderTable';
import {ProviderItemPanel} from './ProviderItemPanel';
import {TaskPreferenceControls,useTaskPreferences,visiblePreferenceItems,type TaskPreferences} from './TaskPreferenceControls';
import {taskIdentity,taskIdentityKey} from './taskSnoozes';
import {useEffect,useRef,useState} from 'react';
import {api} from './api';
import {CopyTextButton} from './CopyTextButton';
import {IssueFeed,filterIssues,type IssueState} from './providerIssues';
export function LaunchpadIssues({disabled=false,preferences}:{disabled?:boolean;preferences?:TaskPreferences}){
 const {scope,setScope}=useLaunchpadRepositoryScope();
 const [query,setQuery]=useTaskSearch();
 const {panel,setPanel,requestPanel,registerNavigationGuard}=useProviderPanel<{repository:string;number?:number}>(previous=>{void feed.current?.load(previous.repository);});
 const [assignee,setAssignee]=useState<string|null>(null),[label,setLabel]=useState<string|null>(null),[milestone,setMilestone]=useState<string|null>(null);
 const [state,setState]=useState<IssueState>({repository:'',items:[],nextPage:null,loading:false,error:'',loaded:false});
 const feed=useRef<IssueFeed|null>(null);
 if(!feed.current)feed.current=new IssueFeed(api.readGithubIssues,setState);
 useEffect(()=>()=>feed.current?.dispose(),[]);
 useEffect(()=>{setAssignee(null);setLabel(null);setMilestone(null);},[state.repository]);
 const preferenceState=useTaskPreferences(preferences);
 const visible=visiblePreferenceItems(filterIssues(state.items,query,{assignee,label,milestone}),state.repository,'issues',preferenceState);
 useReportTaskCount('single','issues',state.loaded?{value:visible.length,partial:state.nextPage!==null,stale:!!state.error||state.loading}:undefined);
 const labels=[...new Set(state.items.flatMap(item=>item.labels??[]))].sort();
 const assignees=[...new Map(state.items.flatMap(item=>item.assignees??[]).map(value=>[value.toLocaleLowerCase(),value])).values()].sort();
 const milestones=[...new Map(state.items.flatMap(item=>item.milestone?[[item.milestone.number,item.milestone] as const]:[])).values()];
 const select=(name:string,value:string|null,set:(v:string|null)=>void,options:{value:string;title:string}[])=>
  <MetadataFilter label={`Filter issue ${name}`} allLabel={`All ${name}s`} value={value} options={options} onChange={set} disabled={!state.loaded||disabled||state.loading} icon={name==='label'?<Tag size={15}/>:name==='assignee'?<Users size={15}/>:<FileText size={15}/>}/>;

 return <section aria-label="GitHub issues">
  <ProviderFeedHeader title="Issues" scope={scope} inputLabel="GitHub issue repository" loadLabel="Load issues" createLabel="Create Issue" disabled={disabled||state.loading} disabledReason={state.loading?'Loading issues…':undefined} onScope={setScope} onLoad={()=>void feed.current?.load(scope)} onCreate={()=>requestPanel({repository:scope.trim()})}><p>Public GitHub repositories. Filters apply to loaded results. Pins and snoozes are saved on this device.</p></ProviderFeedHeader>
  {panel&&<ProviderItemPanel registerNavigationGuard={registerNavigationGuard} repository={panel.repository} number={panel.number} pull={false} onClose={refresh=>{const repository=panel.repository;setPanel(null);if(refresh)void feed.current?.load(repository);}}/>}
  {state.loading&&<p role="status">Loading issues…</p>}
  {preferenceState.error&&<p role="alert">{preferenceState.error} Reload workspaces before retrying.</p>}
  {state.error&&<p role="alert">{providerWriteFailure(state.error).message}</p>}
  <ProviderFilterBar scope="issues" label="Issues" query={query} onQuery={setQuery} onRefresh={()=>void feed.current?.load(state.repository)} onReset={()=>{setQuery('');setAssignee(null);setLabel(null);setMilestone(null);}} active={!!query||assignee!==null||label!==null||milestone!==null} disabled={disabled||state.loading} loaded={state.loaded} summary={state.loaded?`${state.repository} · ${visible.length} of ${state.items.length} loaded${state.nextPage!==null?' · more available':''}`:undefined}>
    {select('assignee',assignee,setAssignee,assignees.map(value=>({value,title:value})))}
    {select('label',label,setLabel,labels.map(value=>({value,title:value})))}
    {select('milestone',milestone,setMilestone,milestones.map(m=>({value:m.number,title:`${m.title} (#${m.number})`})))}
  </ProviderFilterBar>
  <TaskGroup id={`single:issues:${state.repository}`} title={state.repository?`${state.repository} · Issues`:'Issues'} count={visible.length} warning={!!state.error}>
  {!visible.length&&<ProviderTable label="Issues" rows={[]} emptyPanel empty={<ProviderFeedEmpty loading={state.loading} failed={!!state.error} kind="issues" loaded={state.loaded} hasItems={state.items.length>0} hasMore={state.nextPage!==null}/>}/> }
  {visible.length>0&&<ProviderTable label="Issues" rows={visible.map(item=>({id:item.id,pin:preferences?<TaskQuickActions pinned={preferenceState.pinned.has(taskIdentityKey(taskIdentity(state.repository,'issues',item.id)))} disabled={disabled||state.loading} onPin={()=>void preferenceState.change(taskIdentity(state.repository,'issues',item.id),preferenceState.pinned.has(taskIdentityKey(taskIdentity(state.repository,'issues',item.id)))?'unpin':'pin')} onSnooze={hours=>void preferenceState.change(taskIdentity(state.repository,'issues',item.id),hours??'unsnooze')}/>:undefined,updatedAt:item.updatedAt,selected:panel?.number===item.number&&panel.repository.toLowerCase()===state.repository.toLowerCase(),onOpen:disabled||state.loading?undefined:()=>requestPanel({repository:state.repository,number:item.number}),status:<ProviderItemStatus pull={false}/>,item:<ProviderItemSummary number={item.number} title={item.title} labels={item.labels} milestone={item.milestone} disabled={disabled||state.loading} onOpen={()=>requestPanel({repository:state.repository,number:item.number})}/>,author:<ProviderPeople names={item.author?[item.author]:null}/>,collaborators:<ProviderPeople names={item.assignees}/>,repository:<ProviderRepositorySummary repository={state.repository}/>,actions:<ProviderItemActions repository={state.repository} pull={false} disabled={disabled||state.loading} onOpen={()=>requestPanel({repository:state.repository,number:item.number})}>{preferences&&<TaskPreferenceControls task={taskIdentity(state.repository,'issues',item.id)} pinned={preferenceState.pinned.has(taskIdentityKey(taskIdentity(state.repository,'issues',item.id)))} disabled={disabled||state.loading} change={preferenceState.change}/>}<CopyTextButton text={item.url} label={`Copy issue #${item.number} URL`} disabled={disabled||state.loading}/></ProviderItemActions>}))}/>}
  {state.nextPage!==null&&<button disabled={disabled||state.loading} onClick={()=>void feed.current?.load(state.repository,true)}>Load more issues</button>}
  </TaskGroup>
 </section>;
}
