import {useCallback,useRef,useState} from 'react';
import {DiscardDraftDialog} from './DiscardDraftDialog';
/** Protect local inline text; saved Git resolution drafts are never removed here. */
export function useResolutionCloseGuard(onClose:()=>void,busy:boolean){
 const dirty=useRef(new Set<string>());
 const [confirm,setConfirm]=useState(false);
 const pending=useRef<(()=>void)|null>(null);
 const [description,setDescription]=useState('');
 const onDirty=useCallback((id:string,value:boolean)=>{if(value)dirty.current.add(id);else dirty.current.delete(id);},[]);
 const request=(action:()=>void,message='Only text not saved as a resolution will be discarded. Saved conflict resolutions remain available when you reopen this operation.')=>{if(busy)return;if(dirty.current.size){pending.current=action;setDescription(message);setConfirm(true);}else action();};
 const close=()=>request(onClose);
 const dialog=confirm?<DiscardDraftDialog title="Discard unsaved resolution text?" description={description} onCancel={()=>{pending.current=null;setConfirm(false);}} onDiscard={()=>{if(!busy){const action=pending.current;pending.current=null;setConfirm(false);action?.();}}}/>:null;
 return {onDirty,close,request,dialog};
}
