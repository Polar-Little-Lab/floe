import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {createPortal} from 'react-dom';
import {focusWhenAvailable} from './focusTransition';
import {GitBranch,TreePine,X} from './OriginalIcons';
import {CommitContextMenu} from './CommitContextMenu';
import {repositoryTabGroups,type RepositoryTab} from './repositoryTabGroups';
export type {RepositoryTab} from './repositoryTabGroups';
import './ui/repository-tabs.css';
export function RepositoryTabs({tabs,active,busy,onSelect,onClose,onCloseMany}:{tabs:RepositoryTab[];active:string;busy:boolean;onSelect:(id:string)=>void;onClose:(id:string)=>void;onCloseMany?:(ids:string[])=>void}) {
 const [menu,setMenu]=useState<{id:string;x:number;y:number}|null>(null);
 const groups=repositoryTabGroups(tabs),visibleTabs=groups.flat();
 const root=useRef<HTMLDivElement>(null);
 const focusedTab=useRef<{id:string;index:number}|null>(null);
 const closingTab=useRef<{id:string;index:number}|null>(null);
 useEffect(()=>{
  const previous=closingTab.current??focusedTab.current;
  if(!previous||busy||tabs.some(tab=>tab.repoId===previous.id))return;
  // WKWebView can suspend animation frames. Restore on DOM readiness instead.
  return focusWhenAvailable(document.documentElement,()=>{
   if(document.activeElement!==document.body&&document.activeElement!==document.documentElement)return null;
   const buttons=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('button[role="tab"]:not(:disabled)')??[]);
   return buttons.find(button=>button.getAttribute('aria-selected')==='true')??buttons[Math.min(previous.index,buttons.length-1)];
  },()=>{focusedTab.current=null;closingTab.current=null;});
 },[tabs,active,busy]);
 // Keep tab controls in the focus chain while IPC runs. Native disabled buttons
 // can relinquish the WKWebView focus; aria-disabled plus guarded handlers blocks
 // duplicate operations without losing the eventual keyboard destination.
 const rememberTab=(id:string)=>{focusedTab.current={id,index:visibleTabs.findIndex(tab=>tab.repoId===id)};};
 const current=menu?tabs.find(tab=>tab.repoId===menu.id):null;
 const others=current?tabs.filter(tab=>tab.repoId!==current.repoId).map(tab=>tab.repoId):[];
 const right=current?visibleTabs.slice(visibleTabs.findIndex(tab=>tab.repoId===current.repoId)+1).map(tab=>tab.repoId):[];
 const moveFocus=(event:KeyboardEvent<HTMLDivElement>)=>{
  if(event.nativeEvent.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  const target=event.target instanceof Element?event.target.closest('button[role="tab"]'):null;
  if(!target)return;
  const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="tab"]:not(:disabled)'));
  const current=buttons.indexOf(target as HTMLButtonElement);if(current<0||!buttons.length)return;
  const index=event.key==='Home'?0:event.key==='End'?buttons.length-1:(current+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
  event.preventDefault();event.stopPropagation();buttons[index].focus();buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});
 };
 const openMenu=(id:string,x:number,y:number)=>{if(!busy)setMenu({id,x:Math.max(8,Math.min(x,window.innerWidth-308)),y:Math.max(8,y)});};
 return <><div ref={root} className="repository-tabs" role="tablist" aria-label="Repository tabs" onKeyDown={moveFocus}>{groups.map(group=><div className={`repository-tab-group${group.length>1?' linked-tabs':''}`} key={group[0].worktreeGroup??group[0].repoId}>{group.length>1&&<span className="repository-tab-group-marker" title="Checkouts sharing the same Git repository" aria-hidden="true"/>}{group.map(tab=><div className={`repository-tab top-tab ${tab.repoId===active?'active':''}`} key={tab.repoId} onFocusCapture={()=>rememberTab(tab.repoId)} onBlurCapture={event=>{if(event.relatedTarget&&event.relatedTarget!==document.body&&event.relatedTarget!==document.documentElement&&!event.currentTarget.contains(event.relatedTarget as Node))focusedTab.current=null;}} onContextMenu={event=>{if(event.target instanceof Element&&event.target.closest('[role=dialog]'))return;event.preventDefault();openMenu(tab.repoId,event.clientX,event.clientY);}} onKeyDown={event=>{if(event.nativeEvent.isComposing)return;if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();const rect=event.currentTarget.getBoundingClientRect();openMenu(tab.repoId,rect.left,rect.bottom);}}}><button type="button" tabIndex={0} role="tab" title={tab.linkedWorktree?`Linked worktree: ${tab.name}`:tab.name} aria-selected={tab.repoId===active} aria-disabled={busy} onClick={()=>{if(!busy)onSelect(tab.repoId);}}>{tab.linkedWorktree?<TreePine size={13}/>:<GitBranch size={12}/>}<strong>{tab.name}</strong></button><button type="button" tabIndex={0} aria-disabled={busy} aria-label={`Close repository ${tab.name}`} onClick={event=>{if(busy)return;event.currentTarget.focus({preventScroll:true});rememberTab(tab.repoId);closingTab.current=focusedTab.current;onClose(tab.repoId);}}><X size={14}/></button></div>)}</div>)}</div>{menu&&current&&createPortal(<CommitContextMenu showHeading={false} label={`Tab actions ${current.name}`} title={current.name} x={menu.x} y={menu.y} onClose={()=>setMenu(null)} items={[
 {label:'Close tab',disabled:busy,action:()=>onClose(current.repoId)},
 {label:'Close other tabs',disabled:busy||!onCloseMany||!others.length,action:()=>onCloseMany?.(others)},
 {label:'Close tabs to the right',disabled:busy||!onCloseMany||!right.length,action:()=>onCloseMany?.(right)},
 ]}/>,document.getElementById('root')??document.body)}</>;
}
