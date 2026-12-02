import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import './panel-tools.css';
/** Compact disclosure for secondary controls; floating panels escape scrollable tables. */
export function PanelTools({label,children,icon,active=false,floating=false}:{label:string;children:ReactNode;icon?:ReactNode;active?:boolean;floating?:boolean}){
 const root=useRef<HTMLDetailsElement>(null),panel=useRef<HTMLDivElement>(null);const id=useId();const [open,setOpen]=useState(false),[position,setPosition]=useState({left:0,top:0});
 const place=()=>{if(!floating||!root.current?.open||!panel.current)return;const anchor=root.current.getBoundingClientRect(),box=panel.current.getBoundingClientRect();const left=Math.max(8,Math.min(anchor.right-box.width,window.innerWidth-box.width-8));const top=anchor.bottom+box.height+8<=window.innerHeight?anchor.bottom:Math.max(8,anchor.top-box.height);setPosition(previous=>previous.left===left&&previous.top===top?previous:{left,top});};
 useLayoutEffect(place,[open,floating,children]);
 useEffect(()=>{const dismiss=(event:PointerEvent)=>{if(root.current?.open&&!root.current.contains(event.target as Node)&&!panel.current?.contains(event.target as Node))root.current.open=false;};document.addEventListener('pointerdown',dismiss);return()=>document.removeEventListener('pointerdown',dismiss);},[]);
 useEffect(()=>{if(!open||!floating)return;const moved=()=>{if(root.current?.open)root.current.open=false;};window.addEventListener('resize',moved);const scroll=(event:Event)=>{if(!panel.current?.contains(event.target as Node))moved();};document.addEventListener('scroll',scroll,true);return()=>{window.removeEventListener('resize',moved);document.removeEventListener('scroll',scroll,true);};},[open,floating]);
 const content=<div ref={panel} id={id} className={`panel-tools-content${floating&&open?' panel-tools-floating':''}`} style={floating&&open?{left:position.left,top:position.top}:undefined} aria-label={label} onClick={event=>{const button=(event.target as HTMLElement).closest('button');if(button&&!button.disabled&&!button.closest('[data-keep-tools-open]')&&root.current)root.current.open=false;}}>{children}</div>;
 return <details ref={root} className={`panel-tools${active?' has-active-tools':''}`} onToggle={event=>setOpen(event.currentTarget.open)} onKeyDown={event=>{if(event.key==='Escape'&&root.current?.open){event.preventDefault();event.stopPropagation();root.current.open=false;root.current.querySelector('summary')?.focus();}}}><summary aria-label={label} aria-controls={id} title={label}>{icon??<span aria-hidden="true">•••</span>}</summary>{floating&&open?createPortal(content,document.body):content}</details>;
}
