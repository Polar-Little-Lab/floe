import {useEffect,useRef} from 'react';
import {listen} from '@tauri-apps/api/event';
export const desktopMenuActions=['new-tab','close-tab','clone','init','open','repositories','editor','terminal','reveal','preferences','sidebar','support','shortcuts'] as const;
export type DesktopMenuAction=typeof desktopMenuActions[number];
export function useDesktopMenu(enabled:boolean,onAction:(action:DesktopMenuAction)=>void,onError:(message:string)=>void){
 const latest=useRef({onAction,onError});latest.current={onAction,onError};
 useEffect(()=>{
  if(!enabled)return;
  let active=true,stop:(()=>void)|undefined;
  void listen<string>('floe://menu-action',event=>{
   if(active&&desktopMenuActions.includes(event.payload as DesktopMenuAction))latest.current.onAction(event.payload as DesktopMenuAction);
  }).then(unlisten=>{if(active)stop=unlisten;else unlisten();}).catch(error=>{if(active)latest.current.onError(`Native menu actions unavailable: ${String(error)}`);});
  return()=>{active=false;stop?.();};
 },[enabled]);
}
