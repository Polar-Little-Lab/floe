import {PreferencesLeaveGate} from '../preferencesLeaveGate';
import {createContext,useCallback,useContext,useEffect,useId,useLayoutEffect,useRef,useState,type ReactNode,type RefObject} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';

export type PreferencesLeaveGuard=RefObject<((action:()=>void,onCancel?:()=>void)=>void)|null>;
const DraftContext=createContext<((id:string,dirty:boolean)=>void)|null>(null);
export function usePreferencesDraft(dirty:boolean){
 const register=useContext(DraftContext),id=useId();
 useEffect(()=>{register?.(id,dirty);return()=>register?.(id,false);},[register,id,dirty]);
 return ()=>register?.(id,false);
}

/** Category switches keep visited panels mounted; only leaving discards their drafts. */
export function PreferencesDrafts({onClose,children,leaveGuard}:{onClose:()=>void;leaveGuard?:PreferencesLeaveGuard;children:(close:()=>void)=>ReactNode}){
 const gate=useRef(new PreferencesLeaveGate()),returnFocus=useRef<HTMLElement|null>(null);
 const [confirm,setConfirm]=useState(false);
 const register=useCallback((id:string,dirty:boolean)=>{gate.current.register(id,dirty);},[]);
 const request=(action:()=>void,onCancel?:()=>void)=>{if(!gate.current.request(action,onCancel))return;returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setConfirm(true);};
 useLayoutEffect(()=>{if(!leaveGuard)return;leaveGuard.current=request;return()=>{leaveGuard.current=null;};});
 useEffect(()=>()=>{gate.current.keep();},[]);
 const close=()=>request(onClose);
 const discard=()=>{setConfirm(false);gate.current.discard();};
 const keep=()=>{gate.current.keep();setConfirm(false);requestAnimationFrame(()=>returnFocus.current?.isConnected&&returnFocus.current.focus());};
 return <DraftContext.Provider value={register}><div onKeyDown={event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&!event.nativeEvent.isComposing){event.preventDefault();event.stopPropagation();if(confirm)keep();else close();}
 }}>{children(close)}{confirm&&<DiscardDraftDialog title="Discard unsaved preferences?" description="Changes that have not been saved in Preferences will be lost. Saved settings stay applied." onCancel={keep} onDiscard={discard}/>}</div></DraftContext.Provider>;
}
