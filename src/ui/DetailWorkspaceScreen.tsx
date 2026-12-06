import {useState,type ReactNode} from 'react';
import {WorkspaceScreen} from './WorkspaceScreen';

/** Launchpad master/detail surface; expanding preserves the mounted editor and drafts. */
export function DetailWorkspaceScreen({label,title,icon,busy,onClose,children,actions,reviewMode=false}:{label:string;title:string;icon:ReactNode;busy:boolean;onClose:()=>void;children:ReactNode;actions?:ReactNode;reviewMode?:boolean}){
 const [preferredExpanded,setExpanded]=useState(false);
 const expanded=reviewMode||preferredExpanded;
 return <WorkspaceScreen modal={expanded} label={label} title={title} icon={icon} busy={busy} onClose={onClose} closeLabel="Close provider panel"
  className={`provider-item-screen detail-workspace-screen${expanded?' detail-expanded':' detail-docked'}${reviewMode?' provider-review-screen':''}`}
  actions={<>{actions}{!reviewMode&&<button className="detail-layout-toggle" title={expanded?'Show list beside detail':'Expand detail'} aria-label={expanded?'Show list beside detail':'Expand detail'} aria-pressed={expanded} onClick={()=>setExpanded(value=>!value)}>
   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{expanded?<><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M10 4v16"/></>:<><path d="M14 3h7v7M21 3l-9 9"/><path d="M10 4H4v16h16v-6"/></>}</svg>
  </button>}</>}>
  {children}
 </WorkspaceScreen>;
}
