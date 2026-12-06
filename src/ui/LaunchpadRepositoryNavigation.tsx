import {createContext,useContext,type ReactNode} from 'react';
import type {NamedWorkspaceGroup} from '../namedWorkspaces';
type LocalDestination={path:string;open:()=>void;disabled:boolean};
const RepositoryNavigation=createContext<(repository:string)=>LocalDestination|null>(()=>null);
export function LaunchpadRepositoryNavigation({groups,selected,disabled,onOpen,children}:{groups:NamedWorkspaceGroup[];selected:NamedWorkspaceGroup|null;disabled:boolean;onOpen?: (path:string)=>void;children:ReactNode}){
 const resolve=(repository:string):LocalDestination|null=>{
  if(!onOpen)return null;
  const name=repository.toLocaleLowerCase();
  const paths=(source:NamedWorkspaceGroup[])=>[...new Set(source.flatMap(group=>group.repositories.filter(item=>`${item.owner}/${item.repo}`.toLocaleLowerCase()===name&&!!item.localPath).map(item=>item.localPath!)))];
  const preferred=selected?paths([selected]):[];
  const candidates=preferred.length?preferred:paths(groups);
  // Never guess between different clones belonging to different workspaces.
  if(candidates.length!==1)return null;
  const path=candidates[0];return {path,disabled,open:()=>{if(!disabled)onOpen(path);}};
 };
 return <RepositoryNavigation.Provider value={resolve}>{children}</RepositoryNavigation.Provider>;
}
export const useLaunchpadRepositoryNavigation=()=>useContext(RepositoryNavigation);

export function OpenLaunchpadRepository({repository,disabled=false}:{repository:string;disabled?:boolean}){
 const resolve=useLaunchpadRepositoryNavigation();const destination=resolve(repository);
 if(!destination)return null;
 return <button disabled={disabled||destination.disabled} title={destination.path} onClick={event=>{event.stopPropagation();destination.open();}}>Open local repository</button>;
}
