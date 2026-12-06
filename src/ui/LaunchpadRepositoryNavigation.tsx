import {createContext,useContext,type ReactNode} from 'react';
import type {NamedWorkspaceGroup} from '../namedWorkspaces';
type LocalDestination={path:string;open:()=>void;disabled:boolean;kind:'open'|'manage'};
const RepositoryNavigation=createContext<(repository:string)=>LocalDestination|null>(()=>null);
export function LaunchpadRepositoryNavigation({groups,selected,disabled,onOpen,onManage,children}:{groups:NamedWorkspaceGroup[];selected:NamedWorkspaceGroup|null;disabled:boolean;onOpen?: (path:string)=>void;onManage?:(groupId:string|null)=>void;children:ReactNode}){
 const resolve=(repository:string):LocalDestination|null=>{
  if(!onOpen&&!onManage)return null;
  const name=repository.toLocaleLowerCase();
  const paths=(source:NamedWorkspaceGroup[])=>[...new Set(source.flatMap(group=>group.repositories.filter(item=>`${item.owner}/${item.repo}`.toLocaleLowerCase()===name&&!!item.localPath).map(item=>item.localPath!)))];
  const matching=groups.filter(group=>group.repositories.some(item=>`${item.owner}/${item.repo}`.toLocaleLowerCase()===name));
  const selectedMatch=selected?.repositories.some(item=>`${item.owner}/${item.repo}`.toLocaleLowerCase()===name)?selected:null;
  const preferred=selectedMatch?paths([selectedMatch]):[];
  const candidates=selectedMatch?preferred:paths(groups);
  // Never guess between different clones belonging to different workspaces.
  if(candidates.length!==1||!onOpen){
   if(!onManage)return null;
   const groupId=selectedMatch?.id??(matching.length===1?matching[0].id:null);
   return {kind:'manage',path:'Choose or link a local repository in workspace settings',disabled,open:()=>{if(!disabled)onManage(groupId);}};
  }
  const path=candidates[0];return {kind:'open',path,disabled,open:()=>{if(!disabled)onOpen(path);}};
 };
 return <RepositoryNavigation.Provider value={resolve}>{children}</RepositoryNavigation.Provider>;
}
export const useLaunchpadRepositoryNavigation=()=>useContext(RepositoryNavigation);

export function OpenLaunchpadRepository({repository,disabled=false}:{repository:string;disabled?:boolean}){
 const resolve=useLaunchpadRepositoryNavigation();const destination=resolve(repository);
 if(!destination)return null;
 return <button disabled={disabled||destination.disabled} title={destination.path} onClick={event=>{event.stopPropagation();destination.open();}}>{destination.kind==='open'?'Open local repository':'Manage local repository link'}</button>;
}
