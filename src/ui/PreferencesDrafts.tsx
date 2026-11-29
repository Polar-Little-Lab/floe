import {createContext,useCallback,useContext,useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';

const DraftContext=createContext<((id:string,dirty:boolean)=>void)|null>(null);
export function usePreferencesDraft(dirty:boolean){
 const register=useContext(DraftContext),id=useId();
 useEffect(()=>{register?.(id,dirty);return()=>register?.(id,false);},[register,id,dirty]);
}

/** Category switches keep visited panels mounted; only leaving discards their drafts. */
export function PreferencesDrafts({onClose,children}:{onClose:()=>void;children:(close:()=>void)=>ReactNode}){
 const drafts=useRef(new Set<string>()),returnFocus=useRef<HTMLElement|null>(null);
 const [confirm,setConfirm]=useState(false);
 const register=useCallback((id:string,dirty:boolean)=>{if(dirty)drafts.current.add(id);else drafts.current.delete(id);},[]);
 const close=()=>{if(!drafts.current.size){onClose();return;}returnFocus.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setConfirm(true);};
 const keep=()=>{setConfirm(false);requestAnimationFrame(()=>returnFocus.current?.isConnected&&returnFocus.current.focus());};
 return <DraftContext.Provider value={register}><div onKeyDown={event=>{
  if(event.key==='Escape'&&!event.defaultPrevented&&!event.nativeEvent.isComposing){event.preventDefault();event.stopPropagation();if(confirm)keep();else close();}
 }}>{children(close)}{confirm&&<DiscardDraftDialog title="Discard unsaved preferences?" description="Changes that have not been saved in Preferences will be lost. Saved settings stay applied." onCancel={keep} onDiscard={onClose}/>}</div></DraftContext.Provider>;
}
