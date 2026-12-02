import {useEffect,useRef} from 'react';
import type {ReactNode} from 'react';
import './panel-tools.css';
/** Compact disclosure for secondary panel controls; Escape restores its trigger. */
export function PanelTools({label,children,icon,active=false}:{label:string;children:ReactNode;icon?:ReactNode;active?:boolean}){
 const root=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const dismiss=(event:PointerEvent)=>{if(root.current?.open&&!root.current.contains(event.target as Node))root.current.open=false;};document.addEventListener('pointerdown',dismiss);return()=>document.removeEventListener('pointerdown',dismiss);},[]);
 return <details ref={root} className={`panel-tools${active?' has-active-tools':''}`} onKeyDown={event=>{if(event.key==='Escape'&&root.current?.open){event.preventDefault();event.stopPropagation();root.current.open=false;root.current.querySelector('summary')?.focus();}}}><summary aria-label={label} title={label}>{icon??<span aria-hidden="true">•••</span>}</summary><div className="panel-tools-content" aria-label={label} onClick={event=>{const button=(event.target as HTMLElement).closest('button');if(button&&!button.disabled&&!button.closest('[data-keep-tools-open]')&&root.current)root.current.open=false;}}>{children}</div></details>;
}
