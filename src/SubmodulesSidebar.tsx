import {useState} from 'react';
import {api,type SubmoduleListing} from './api';
import type {Snapshot} from './types';
import {Folder} from './OriginalIcons';
import {useSidebarRead} from './useSidebarRead';
import {ReferenceGroupHeading} from './ui/ReferenceGroupHeading';
import {ReferenceRow} from './ui/ReferenceRow';
import {referenceMatcher} from './referenceFilter';

export function SubmoduleRows({listing,filter,busy,onOpen,onInspect,onManage,onCopy}:{listing:SubmoduleListing;filter:string;busy:boolean;onOpen:(path:string)=>void;onInspect:(path:string)=>void;onManage:()=>void;onCopy:(text:string)=>void}){
 const matches=referenceMatcher(filter);
 const paths=[...new Set([...listing.entries.map(entry=>entry.path),...listing.declarations.flatMap(entry=>entry.path?[entry.path]:[])])].sort();
 const visible=paths.filter(path=>matches(`${path} ${listing.declarations.find(entry=>entry.path===path)?.name??''}`));
 return <>{visible.map(path=>{
  const entry=listing.entries.find(item=>item.path===path),declaration=listing.declarations.find(item=>item.path===path);
  const available=!!entry?.directoryPresent&&!entry.pathError&&!declaration?.pathError;
  const description=entry?.pathError||declaration?.pathError?'Invalid path':!entry?'No recorded Gitlink':!entry.directoryPresent?'Directory missing':entry.conflicted?'Unmerged Gitlink':undefined;
  return <ReferenceRow key={path} label={path} description={description} icon={<Folder size={13}/>} busy={busy} disabled={busy||!available} title={`${path}${description?` · ${description}`:''}`} onSelect={()=>onOpen(path)} menuLabel={`Submodule actions ${path}`} actions={[
   {label:`Open ${path}`,disabled:!available,action:()=>onOpen(path)},
   {label:'Inspect checkout…',disabled:!available,action:()=>onInspect(path)},
   {label:'Copy path',separatorBefore:true,action:()=>onCopy(path)},
   {label:'Submodule details…',separatorBefore:true,action:onManage},
  ]}/>;
 })}{!visible.length&&<p className="reference-empty">{filter.trim()?'No matching submodules.':'No submodules.'}</p>}{listing.warning&&<p className="reference-empty" role="alert">{listing.warning}</p>}{listing.truncated&&<p className="reference-empty">Submodule listing is limited. Open details for scope.</p>}<button className="branch-item" disabled={busy} onClick={onManage}>Submodule details…</button></>;
}

/** Existing read/open/inspect operations, exposed from the original sidebar entry point. */
export function SubmodulesSidebar({snapshot,busy,demo,filter,run,onManage,onOpen,onInspect,onCopy}:{snapshot:Snapshot;busy:boolean;demo:boolean;filter:string;run:(task:()=>Promise<void>)=>Promise<void>;onManage:()=>void;onOpen:(path:string)=>void;onInspect:(listing:SubmoduleListing,path:string)=>void;onCopy:(text:string)=>void}){
 const [expanded,setExpanded]=useState(false);
 const {value:listing,error,reload}=useSidebarRead(snapshot,expanded&&!demo,busy,api.submodules,run);
 const count=listing?new Set([...listing.entries.map(entry=>entry.path),...listing.declarations.flatMap(entry=>entry.path?[entry.path]:[])]).size:undefined;
 return <section aria-label="Submodules"><ReferenceGroupHeading label="SUBMODULES" icon={<Folder size={16}/>} expanded={expanded} count={count} busy={busy||demo} onToggle={()=>setExpanded(!expanded)} onOpen={onManage}/>{expanded&&(demo?<p className="reference-empty">Open a repository to view submodules.</p>:error?<div className="reference-empty"><p role="alert">{error}</p><button disabled={busy} onClick={reload}>Reload submodules</button></div>:!listing?<p className="reference-empty" role="status">Loading submodules…</p>:<SubmoduleRows listing={listing} filter={filter} busy={busy} onManage={onManage} onOpen={onOpen} onInspect={path=>onInspect(listing,path)} onCopy={onCopy}/>)}</section>;
}
