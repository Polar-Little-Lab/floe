import {useCallback,useRef,useState} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';
/** Protect local inline text; saved Git resolution drafts are never removed here. */
export function useResolutionCloseGuard(onClose:()=>void,busy:boolean){
 const dirty=useRef(new Set<string>());
 const [confirm,setConfirm]=useState(false);
 const onDirty=useCallback((id:string,value:boolean)=>{if(value)dirty.current.add(id);else dirty.current.delete(id);},[]);
 const close=()=>{if(busy)return;if(dirty.current.size)setConfirm(true);else onClose();};
 const dialog=confirm?<DiscardDraftDialog title="Discard unsaved resolution text?" description="Only text not saved as a resolution will be discarded. Saved conflict resolutions remain available when you reopen this operation." onCancel={()=>setConfirm(false)} onDiscard={()=>{if(!busy){setConfirm(false);onClose();}}}/>:null;
 return {onDirty,close,dialog};
}
