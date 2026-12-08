import {useEffect,useRef,type ReactNode} from 'react';
import {X} from '../OriginalIcons';
import './workspace-screen.css';
/** Full workspace surface under the native tab bar; nested dialogs stay above it. */
export function WorkspaceScreen({label,title,icon,sidebar,actions,children,busy=false,onClose,className='',modal=true,closeLabel}:{label:string;title?:string;icon?:ReactNode;sidebar?:ReactNode;actions?:ReactNode;children:ReactNode;busy?:boolean;onClose:()=>void;className?:string;modal?:boolean;closeLabel?:string}){
 const invoker=useRef(typeof document!=='undefined'&&document.activeElement instanceof HTMLElement?document.activeElement:null);
 const modalRef=useRef(modal);modalRef.current=modal;
 useEffect(()=>()=>{
  if(modalRef.current)return; // Modal focus restoration belongs to installModalFocus.
  const target=invoker.current;
  queueMicrotask(()=>{
   if(document.activeElement!==document.body||!target?.isConnected||target.closest('[hidden],[inert]')||target.matches(':disabled')||!target.getClientRects().length)return;
   target.focus({preventScroll:true});
  });
 },[]);
 return <section className={`workspace-screen ${className}`} role={modal?'dialog':'region'} aria-modal={modal?true:undefined} aria-label={label} onKeyDown={event=>{
  // Close the nearest workspace/detail first; do not let Escape also close its parent.
  if(event.key==='Escape'&&!event.defaultPrevented&&!event.nativeEvent.isComposing){
   event.preventDefault();event.stopPropagation();if(!busy)onClose();
  }
 }}>
  {sidebar&&<aside className="screen-sidebar">{sidebar}</aside>}
  <div className="screen-main">
   {title&&<header className="screen-heading"><h1>{icon}{title}</h1><div className="screen-actions">{actions}<button data-modal-close disabled={busy} aria-label={closeLabel??`Close ${label}`} onClick={onClose}><X size={20}/></button></div></header>}
   <div className="screen-content">{children}</div>
  </div>
 </section>;
}
export function ScreenNavigation<T extends string>({label,items,value,onChange,vertical=false,disabled=false}:{label:string;items:readonly {id:T;label:string;icon?:ReactNode;badge?:ReactNode;badgeDescription?:string;disabled?:boolean;unavailableReason?:string}[];value:T;onChange:(value:T)=>void;vertical?:boolean;disabled?:boolean}){
 return <nav className={`screen-navigation ${vertical?'vertical':'horizontal'}`} aria-label={label}>{items.map(item=><button key={item.id} disabled={disabled||item.disabled} title={item.unavailableReason??item.badgeDescription} aria-label={item.unavailableReason?`${item.label}: ${item.unavailableReason}`:item.badgeDescription?`${item.label}: ${item.badgeDescription}`:undefined} aria-pressed={value===item.id} aria-current={value===item.id?'page':undefined} onClick={()=>onChange(item.id)}>{item.icon}{item.label}{item.badge!==undefined&&<span className="screen-navigation-count" aria-hidden="true">{item.badge}</span>}</button>)}</nav>;
}
export function SettingsSection({title,children,divider='inline'}:{title:string;children:ReactNode;divider?:'inline'|'below'|'none'}){
 return <section className={`settings-section settings-divider-${divider}`} aria-label={title}><h3><span>{title}</span></h3>{children}</section>;
}
export function SettingField({label,children,hint,inlineHint=false}:{label:string;children:ReactNode;hint?:string;inlineHint?:boolean}){
 return <div className="settings-field"><div className="settings-field-label">{label}</div><div className={`settings-field-control${inlineHint?' settings-field-inline':''}`}>{children}{hint&&<p className="history-base">{hint}</p>}</div></div>;
}

export function SettingsActions({children}:{children:ReactNode}){return <div className="settings-actions">{children}</div>;}
export function SettingsControlRow({children}:{children:ReactNode}){return <div className="settings-control-row">{children}</div>;}
export function SettingsHelp({title,children}:{title:string;children:ReactNode}){return <details className="settings-help"><summary>{title}</summary>{children}</details>;}
