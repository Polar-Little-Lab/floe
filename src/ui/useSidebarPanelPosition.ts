import {useLayoutEffect,useState} from 'react';
/** Keep sidebar-triggered forms beside their originating section and inside the viewport. */
export function useSidebarPanelPosition(anchorSelector:string,width:number){
 const [position,setPosition]=useState({left:220,top:120});
 useLayoutEffect(()=>{
  const place=()=>{const sidebar=document.querySelector('.sidebar')?.getBoundingClientRect();const anchor=document.querySelector(anchorSelector)?.getBoundingClientRect();setPosition({left:Math.max(8,Math.min(sidebar?.right??220,window.innerWidth-width-20)),top:Math.max(92,Math.min((anchor?.top??160)-50,window.innerHeight-300))});};
  place();window.addEventListener('resize',place);
  return()=>window.removeEventListener('resize',place);
 },[anchorSelector,width]);
 return {...position,maxHeight:`calc(100dvh - ${position.top+24}px)`};
}
