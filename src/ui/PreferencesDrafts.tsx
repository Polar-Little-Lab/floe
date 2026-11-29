import {createContext,useCallback,useContext,useEffect,useId,useLayoutEffect,useRef,useState,type ReactNode,type RefObject} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';

export type PreferencesLeaveGuard=RefObject<((action:()=>void)=>void)|null>;
const DraftContext=createContext<((id:string,dirty:boolean)=>void)|null>(null);
export function usePreferencesDraft(dirty:boolean){
 const register=useContext(DraftContext),id=useId();
 useEffect(()=>{register?.(id,dirty);return()=>register?.(id,false);},[register,id,dirty]);
 return ()=>register?.(id,false);
}

/** Category switches keep visited panels mounted; only leaving discards their drafts. */
export function PreferencesDrafts({onClose,children,leaveGuard}:{onClose:()=>void;leaveGuard?:PreferencesLeaveGuard;children:(close:()=>void)=>ReactNode}){
 const drafts=useRef(new Set<string>()),returnFocus=useRef<HTMLElement|null>(null);
 const pending=useRef<(()=>void)|null>(null);
 const [confirm,setConfirm]=useState(false);
 const register=useCallback((id:string,dirty:boolean)=>{if(dirty)drafts.current.add(id);else drafts.current.delete(id);},[]);
 const request=(action:()=>void)=>{if(pending.current)return;if(!drafts.current.size){action();return;}pending.current=action;returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setConfirm(true);};
 useLayoutEffect(()=>{if(!leaveGuard)return;leaveGuard.current=request;return()=>{leaveGuard.current=null;};});
 const close=()=>request(onClose);
 const discard=()=>{const action=pending.current;pending.current=null;setConfirm(false);action?.();};
 const keep=()=>{pending.current=null;setConfirm(false);requestAnimationFrame(()=>returnFocus.current?.isConnected&&returnFocus.current.focus());};
 return <DraftContext.Provider value={register}><div onKeyDown={event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&!event.nativeEvent.isComposing){event.preventDefault();event.stopPropagation();if(confirm)keep();else close();}
 }}>{children(close)}{confirm&&<DiscardDraftDialog title="Discard unsaved preferences?" description="Changes that have not been saved in Preferences will be lost. Saved settings stay applied." onCancel={keep} onDiscard={discard}/>}</div></DraftContext.Provider>;
}
