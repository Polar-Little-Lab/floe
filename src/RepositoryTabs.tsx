import {useState} from 'react';
import {createPortal} from 'react-dom';
import {GitBranch,TreePine,X} from './OriginalIcons';
import {CommitContextMenu} from './CommitContextMenu';
import {repositoryTabGroups,type RepositoryTab} from './repositoryTabGroups';
export type {RepositoryTab} from './repositoryTabGroups';
import './ui/repository-tabs.css';
export function RepositoryTabs({tabs,active,busy,onSelect,onClose,onCloseMany}:{tabs:RepositoryTab[];active:string;busy:boolean;onSelect:(id:string)=>void;onClose:(id:string)=>void;onCloseMany?:(ids:string[])=>void}) {
 const [menu,setMenu]=useState<{id:string;x:number;y:number}|null>(null);
 const groups=repositoryTabGroups(tabs),visibleTabs=groups.flat();
 const current=menu?tabs.find(tab=>tab.repoId===menu.id):null;
 const others=current?tabs.filter(tab=>tab.repoId!==current.repoId).map(tab=>tab.repoId):[];
 const right=current?visibleTabs.slice(visibleTabs.findIndex(tab=>tab.repoId===current.repoId)+1).map(tab=>tab.repoId):[];
 const openMenu=(id:string,x:number,y:number)=>{if(!busy)setMenu({id,x:Math.max(8,Math.min(x,window.innerWidth-308)),y:Math.max(8,y)});};
 return <><div className="repository-tabs" role="tablist" aria-label="Repository tabs">{groups.map(group=><div className={`repository-tab-group${group.length>1?' linked-tabs':''}`} key={group[0].worktreeGroup??group[0].repoId}>{group.length>1&&<span className="repository-tab-group-marker" title="Checkouts sharing the same Git repository" aria-hidden="true"/>}{group.map(tab=><div className={`repository-tab top-tab ${tab.repoId===active?'active':''}`} key={tab.repoId} onContextMenu={event=>{if(event.target instanceof Element&&event.target.closest('[role=dialog]'))return;event.preventDefault();openMenu(tab.repoId,event.clientX,event.clientY);}} onKeyDown={event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();const rect=event.currentTarget.getBoundingClientRect();openMenu(tab.repoId,rect.left,rect.bottom);}}}><button type="button" role="tab" title={tab.linkedWorktree?`Linked worktree: ${tab.name}`:tab.name} aria-selected={tab.repoId===active} disabled={busy} onClick={()=>onSelect(tab.repoId)}>{tab.linkedWorktree?<TreePine size={13}/>:<GitBranch size={12}/>}<strong>{tab.name}</strong></button><button type="button" disabled={busy} aria-label={`Close repository ${tab.name}`} onClick={()=>onClose(tab.repoId)}><X size={14}/></button></div>)}</div>)}</div>{menu&&current&&createPortal(<CommitContextMenu showHeading={false} label={`Tab actions ${current.name}`} title={current.name} x={menu.x} y={menu.y} onClose={()=>setMenu(null)} items={[
 {label:'Close tab',disabled:busy,action:()=>onClose(current.repoId)},
 {label:'Close other tabs',disabled:busy||!onCloseMany||!others.length,action:()=>onCloseMany?.(others)},
 {label:'Close tabs to the right',disabled:busy||!onCloseMany||!right.length,action:()=>onCloseMany?.(right)},
 ]}/>,document.getElementById('root')??document.body)}</>;
}
