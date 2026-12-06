import {OpenLaunchpadRepository} from './ui/LaunchpadRepositoryNavigation';
import {PanelTools} from './ui/PanelTools';
import {CopyTextButton} from './CopyTextButton';
import {LaunchpadSearchField} from './ui/LaunchpadSearchField';
import {RepositoryLocateActions} from './ui/RepositoryStartActions';
import {useEffect,useRef,useState} from 'react';
import {api} from './api';
import type {NamedWorkspaceGroup,NamedRepository} from './namedWorkspaces';
import type {OpenRepositoryPath} from './workspaceWips';
import {FilterSelect} from './ui/FilterSelect';

export function WorkspaceLocalLinks({group,disabled,onLink}:{group:NamedWorkspaceGroup;disabled:boolean;onLink:(repository:NamedRepository,path:string|null)=>void}){
 const [paths,setPaths]=useState<OpenRepositoryPath[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState('');
 const [query,setQuery]=useState(''),[unlinkedOnly,setUnlinkedOnly]=useState(false);
 const generation=useRef(0);
 const reload=async()=>{const request=++generation.current;setLoading(true);setError('');try{const result=await api.openRepositoryPaths();if(request===generation.current)setPaths(result);}catch{if(request===generation.current){setPaths([]);setError('Open repositories could not be loaded. Retry to choose a local repository.');}}finally{if(request===generation.current)setLoading(false);}};
 useEffect(()=>{void reload();return()=>{generation.current++;};},[]);
 const unique=[...new Map(paths.map(item=>[item.path,item])).values()];
 const terms=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const visible=group.repositories.filter(repository=>(!unlinkedOnly||!repository.localPath)&&terms.every(term=>`${repository.owner}/${repository.repo} ${repository.localPath??''}`.toLocaleLowerCase().includes(term)));
 return <section aria-label="Workspace local links"><h4>Local repositories</h4>
  <p className="history-base">Link an open repository to show its local changes in WIPs and open it from pull requests and issues.</p><RepositoryLocateActions disabled={disabled||loading}/>
  <button disabled={disabled||loading} onClick={()=>void reload()}>{loading?'Loading open repositories…':'Refresh open repositories'}</button>
  {error&&<p role="alert">{error}</p>}
  {!loading&&!error&&!unique.length&&<p role="status">Locate or clone a repository, then return to this workspace and refresh the list to link it.</p>}
  {!group.repositories.length&&<p>No repositories in this workspace. Use Edit workspace to add one.</p>}
  {group.repositories.length>0&&<div className="setting-row"><LaunchpadSearchField label="Filter workspace local links" placeholder="Search repositories or paths" value={query} onChange={setQuery}/><label><input type="checkbox" checked={unlinkedOnly} onChange={event=>setUnlinkedOnly(event.target.checked)}/>Unlinked only</label><small>{visible.length} / {group.repositories.length}</small></div>}
  {group.repositories.length>0&&!visible.length&&<p role="status">No repositories match these filters.</p>}
  {visible.map(repository=>{const key=repository.owner+'/'+repository.repo;const missing=repository.localPath&&!unique.some(item=>item.path===repository.localPath);return <div className="setting-row" key={key}><span>{key}</span><FilterSelect searchable label={`Local repository for ${key}`} placeholder="Not linked" disabled={disabled||loading||!!error} value={repository.localPath??''} options={[{value:'',label:'Not linked'},...unique.map(item=>({value:item.path,label:item.path})),...(missing?[{value:repository.localPath!,label:repository.localPath+' (not open)'}]:[])]} onChange={path=>{if(disabled||loading||error||(path&&!unique.some(item=>item.path===path)))return;onLink(repository,path||null);}}/>{repository.localPath&&<PanelTools label={`Local link actions: ${key}`} floating><OpenLaunchpadRepository repository={key} disabled={disabled||loading}/><CopyTextButton text={repository.localPath} label="Copy local path" disabled={disabled}/><button disabled={disabled||loading} title="Remove this workspace association; files and repository remain unchanged" onClick={()=>{if(!disabled&&!loading)onLink(repository,null);}}>Unlink from workspace</button></PanelTools>}</div>;})}
 </section>;
}
