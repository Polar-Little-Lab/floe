import {useEffect,useRef} from 'react';
import {Search,X} from '../OriginalIcons';

/** Shared search entry for task and repository views; hidden views never claim shortcuts. */
export function LaunchpadSearchField({label,value,onChange,placeholder='Search',title}:{label:string;value:string;onChange:(value:string)=>void;placeholder?:string;title?:string}){
 const input=useRef<HTMLInputElement>(null);
 useEffect(()=>{
  const focusSearch=(event:KeyboardEvent)=>{
   const target=input.current;
   if(event.defaultPrevented||event.isComposing||event.altKey||event.shiftKey||!(event.metaKey||event.ctrlKey)||(event.code!=='KeyF'&&event.key.toLowerCase()!=='f'))return;
   if(!target||!target.getClientRects().length||target.closest('[hidden]')||document.querySelector('[aria-modal="true"]')||document.activeElement?.closest('[role="dialog"]'))return;
   event.preventDefault();target.focus();target.select();
  };
  window.addEventListener('keydown',focusSearch);
  return()=>window.removeEventListener('keydown',focusSearch);
 },[]);
 return <label className="provider-search"><Search size={16}/><input ref={input} aria-label={label} aria-keyshortcuts="Meta+F Control+F" placeholder={placeholder} title={title} maxLength={4096} value={value} onChange={event=>onChange(event.target.value)} onKeyDown={event=>{
  if(event.key==='Escape'&&!event.nativeEvent.isComposing){event.preventDefault();event.stopPropagation();if(value)onChange('');else input.current?.blur();}
 }}/>{value&&<button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={()=>{onChange('');input.current?.focus();}}><X size={14}/></button>}</label>;
}
