import {useEffect,useId,useRef,useState,type ReactNode} from 'react';
import './settings-popover.css';

/** Non-modal settings surface anchored to its toolbar entry. */
export function SettingsPopover({label,icon,disabled=false,children}:{label:string;icon?:ReactNode;disabled?:boolean;children:(close:()=>void)=>ReactNode}){
 const [open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null);
 const id=useId();
 const close=(restoreFocus=false)=>{setOpen(false);if(restoreFocus)trigger.current?.focus();};
 useEffect(()=>{if(disabled)setOpen(false);},[disabled]);
 useEffect(()=>{
  if(!open)return;
  (panel.current?.querySelector<HTMLElement>('input:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex="0"]')??panel.current)?.focus();
  const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
  document.addEventListener('pointerdown',outside);
  return()=>document.removeEventListener('pointerdown',outside);
 },[open]);
 return <div ref={root} className="settings-popover" data-local-escape={open?true:undefined} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node|null))setOpen(false);}} onKeyDown={event=>{if(event.nativeEvent.isComposing)return;
  if(open&&event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);}
 }}>
  <button ref={trigger} type="button" disabled={disabled} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>setOpen(value=>!value)}>{icon}{label}</button>
  {open&&<div ref={panel} id={id} role="dialog" aria-label={label} tabIndex={-1} className="settings-popover-panel">{children(()=>close(true))}</div>}
 </div>;
}
