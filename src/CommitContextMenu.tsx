import {useEffect,useRef,useState,Fragment,type KeyboardEvent} from 'react';
type MenuAction={separatorBefore?:boolean;label:string;disabled?:boolean;action:()=>void};
export type CommitMenuItem=MenuAction|{separatorBefore?:boolean;label:string;disabled?:boolean;children:MenuAction[]};
export function CommitContextMenu({title,x,y,items,onClose,label='Commit actions',showHeading=true}:{title:string;x:number;y:number;items:CommitMenuItem[];onClose:()=>void;label?:string;showHeading?:boolean}) {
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
  <section className={`commit-context-menu${showHeading?'':' without-heading'}`} role="dialog" aria-modal="true" aria-label={label} style={{left:x,top:y,maxHeight:Math.max(80,window.innerHeight-y-8)}} onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();if(submenu)closeSubmenu();else onClose();}}}>
   {showHeading&&<div className="commit-context-heading" title={title}>{title}</div>}
   <div role="menu" aria-label={label} onKeyDown={navigate}>{items.map(item=><Fragment key={item.label}>{item.separatorBefore&&<div role="separator" className="context-menu-separator"/>}<button role="menuitem" disabled={item.disabled} aria-haspopup={'children' in item?'menu':undefined} aria-expanded={'children' in item?submenu?.item===item:undefined} onKeyDown={event=>{if(event.key==='ArrowRight'&&'children' in item){event.preventDefault();openSubmenu(item,event.currentTarget);}}} onClick={event=>{if('children' in item)openSubmenu(item,event.currentTarget);else{onClose();item.action();}}}>{item.label}{'children' in item&&<span aria-hidden="true" style={{float:'right'}}>›</span>}</button></Fragment>)}</div>
   {submenu&&<div ref={submenuRef} className="commit-context-menu" role="menu" aria-label={submenu.item.label} style={{left:submenu.x,top:submenu.y}} onKeyDown={event=>{if(event.key==='ArrowLeft'){event.preventDefault();event.stopPropagation();closeSubmenu();}else navigate(event);}}>{submenu.item.children.map(item=><button role="menuitem" key={item.label} disabled={item.disabled} onClick={()=>{onClose();item.action();}}>{item.label}</button>)}</div>}
   <button className="commit-context-close" data-modal-close onClick={onClose}>Close</button>
  </section>
 </div>;
}
