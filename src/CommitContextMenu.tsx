import {useEffect,useLayoutEffect,useRef,useState,Fragment,type KeyboardEvent} from 'react';
type MenuAction={title?:string;separatorBefore?:boolean;label:string;disabled?:boolean;action:()=>void};
export type CommitMenuItem=MenuAction|{title?:string;separatorBefore?:boolean;label:string;disabled?:boolean;children:MenuAction[]};
export function CommitContextMenu({title,x,y,items,onClose,label='Commit actions',showHeading=true}:{title:string;x:number;y:number;items:CommitMenuItem[];onClose:()=>void;label?:string;showHeading?:boolean}) {
 const menuRoot=useRef<HTMLElement>(null);const [top,setTop]=useState(y);
 useLayoutEffect(()=>{const fit=()=>{const height=Math.min(menuRoot.current?.scrollHeight??0,window.innerHeight-16);setTop(Math.max(8,Math.min(y,window.innerHeight-height-8)));};fit();window.addEventListener('resize',fit);return()=>window.removeEventListener('resize',fit);},[y,items]);
 const [submenu,setSubmenu]=useState<{item:Extract<CommitMenuItem,{children:MenuAction[]}>;x:number;y:number}|null>(null);
 const submenuRef=useRef<HTMLDivElement>(null);
 const trigger=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{if(submenu)submenuRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();},[submenu]);
 function navigate(event:KeyboardEvent<HTMLDivElement>) {
  if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  event.preventDefault();event.stopPropagation();
  const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > [role="menuitem"]:not(:disabled)'));
  if(!buttons.length)return;
  const current=buttons.indexOf(document.activeElement as HTMLButtonElement);
  const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:event.key==='ArrowDown'?(current+1)%buttons.length:(current-1+buttons.length)%buttons.length;
  buttons[next]?.focus();
 }
 function closeSubmenu(){setSubmenu(null);trigger.current?.focus();}
 function openSubmenu(item:Extract<CommitMenuItem,{children:MenuAction[]}>,button:HTMLButtonElement){
  const rect=button.getBoundingClientRect();trigger.current=button;
  const left=rect.right+300<=window.innerWidth-8?rect.right:Math.max(8,rect.left-300);
  setSubmenu({item,x:left,y:Math.max(8,Math.min(rect.top,window.innerHeight-(item.children.length*40+24)))});
 }
 return <div className="commit-context-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)onClose();}} onContextMenu={event=>{event.preventDefault();onClose();}}>
  <section ref={menuRoot} className={`commit-context-menu${showHeading?'':' without-heading'}`} role="dialog" aria-modal="true" data-modal-escape-owner aria-label={label} style={{left:x,top,maxHeight:Math.max(80,window.innerHeight-top-8)}} onKeyDown={event=>{if(event.nativeEvent.isComposing)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(submenu)closeSubmenu();else onClose();}}}>
   {showHeading&&<div className="commit-context-heading" title={title}>{title}</div>}
   <div role="menu" aria-label={label} onKeyDown={navigate}>{items.map(item=><Fragment key={item.label}>{item.separatorBefore&&<div role="separator" className="context-menu-separator"/>}<button role="menuitem" title={item.title} disabled={item.disabled} aria-haspopup={'children' in item?'menu':undefined} aria-expanded={'children' in item?submenu?.item===item:undefined} onKeyDown={event=>{if(event.key==='ArrowRight'&&'children' in item){event.preventDefault();openSubmenu(item,event.currentTarget);}}} onClick={event=>{if('children' in item)openSubmenu(item,event.currentTarget);else{onClose();item.action();}}}>{item.label}{'children' in item&&<span aria-hidden="true" style={{float:'right'}}>›</span>}</button></Fragment>)}</div>
   {submenu&&<div ref={submenuRef} className="commit-context-menu" role="menu" aria-label={submenu.item.label} style={{left:submenu.x,top:submenu.y}} onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();event.stopPropagation();closeSubmenu();}else navigate(event);}}>{submenu.item.children.map(item=><button role="menuitem" title={item.title} key={item.label} disabled={item.disabled} onClick={()=>{onClose();item.action();}}>{item.label}</button>)}</div>}
   <button className="commit-context-close" data-modal-close onClick={onClose}>Close</button>
  </section>
 </div>;
}
