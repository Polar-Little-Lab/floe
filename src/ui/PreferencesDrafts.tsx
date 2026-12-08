import {PreferencesLeaveGate} from '../preferencesLeaveGate';
import {createContext,useCallback,useContext,useEffect,useId,useLayoutEffect,useRef,useState,type ReactNode,type RefObject} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';

export type PreferencesLeaveGuard=RefObject<((action:()=>void,onCancel?:()=>void)=>void)|null>;
const DraftContext=createContext<((id:string,dirty:boolean,busy?:boolean)=>void)|null>(null);
export function usePreferencesDraft(dirty:boolean,busy=false){
 const register=useContext(DraftContext),id=useId();
 useEffect(()=>{register?.(id,dirty,busy);return()=>register?.(id,false);},[register,id,dirty,busy]);
 return ()=>register?.(id,false);
}

/** Category switches keep visited panels mounted; only leaving discards their drafts. */
export function PreferencesDrafts({onClose,children,leaveGuard}:{onClose:()=>void;leaveGuard?:PreferencesLeaveGuard;children:(close:()=>void,notice:string)=>ReactNode}){
 const gate=useRef(new PreferencesLeaveGate()),returnFocus=useRef<HTMLElement|null>(null);
 const [confirm,setConfirm]=useState(false),[notice,setNotice]=useState('');
 const register=useCallback((id:string,dirty:boolean,busy=false)=>{gate.current.register(id,dirty,busy);},[]);
 const request=(action:()=>void,onCancel?:()=>void)=>{setNotice(gate.current.busy?'Wait for the settings operation to finish before leaving.':'');if(!gate.current.request(action,onCancel))return;returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setConfirm(true);};
 useLayoutEffect(()=>{if(!leaveGuard)return;leaveGuard.current=request;return()=>{leaveGuard.current=null;};});
 useEffect(()=>()=>{gate.current.keep();},[]);
 const close=()=>request(onClose);
 const discard=()=>{if(gate.current.busy)setNotice('Wait for the settings operation to finish before leaving.');setConfirm(false);gate.current.discard();};
 const keep=()=>{gate.current.keep();setConfirm(false);queueMicrotask(()=>{const target=returnFocus.current;if(target?.isConnected&&!target.closest('[inert],[hidden]')&&!target.matches(':disabled'))target.focus({preventScroll:true});});};
 return <DraftContext.Provider value={register}><div onKeyDown={event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&!event.nativeEvent.isComposing){event.preventDefault();event.stopPropagation();if(confirm)keep();else close();}
 }}>{children(close,notice)}{confirm&&<DiscardDraftDialog title="Discard unsaved preferences?" description="Changes that have not been saved in Preferences will be lost. Saved settings stay applied." onCancel={keep} onDiscard={discard}/>}</div></DraftContext.Provider>;
}
