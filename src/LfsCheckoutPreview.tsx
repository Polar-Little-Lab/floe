import {useEffect,useRef,useState} from 'react';
import type {LfsCheckoutPreview as Preview} from './lfsTransfer';
export function LfsCheckoutPreview({disabled,onPreview,onCheckout,onCancel,writeBlock}:{disabled:boolean;onPreview:()=>Promise<Preview>;onCheckout?:(id:string)=>Promise<boolean>;onCancel?:(id:string)=>Promise<boolean>;writeBlock?:string|null}){
 const [preview,setPreview]=useState<Preview|null>(null),[error,setError]=useState(''),[pending,setPending]=useState(false);
 const active=useRef(false),mounted=useRef(true),request=useRef<string|null>(null);
 const [message,setMessage]=useState(''),[checkingOut,setCheckingOut]=useState(false),[cancelRequested,setCancelRequested]=useState(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const inspect=async()=>{
  if(disabled||active.current)return;
  active.current=true;setPending(true);setError('');setMessage('');setPreview(null);
  try{const result=await onPreview();if(mounted.current)setPreview(result);}catch(reason){if(mounted.current)setError(String(reason));}
  finally{active.current=false;if(mounted.current)setPending(false);}
 };
 const checkout=async()=>{
  if(disabled||active.current||!preview||!onCheckout||writeBlock)return;
  const id=crypto.randomUUID();request.current=id;active.current=true;setPending(true);setCheckingOut(true);setCancelRequested(false);setError('');setMessage('');
  try{const applied=await onCheckout(id);if(mounted.current)setMessage(applied?'LFS file checked out. The index still contains the pointer.':'Checkout cancelled.');}
  catch(reason){if(mounted.current)setError(String(reason));}
  finally{request.current=null;active.current=false;if(mounted.current){setPending(false);setCheckingOut(false);setPreview(null);}}
 };
 const cancel=async()=>{const id=request.current;if(!id||!onCancel)return;try{const accepted=await onCancel(id);if(mounted.current)setCancelRequested(accepted);}catch(reason){if(mounted.current)setError(String(reason));}};
 return <section className="lfs-pointer-notice" aria-label="LFS checkout preview"><button disabled={disabled||pending} onClick={()=>void inspect()}>{pending?'Inspecting checkout…':'Preview checkout…'}</button>
  {preview&&<><p>{preview.path} · {preview.size} bytes · {preview.executable?'executable':'regular file'}</p><p>Index pointer blob: <code>{preview.indexOid}</code></p><p role="status">{preview.worktreeState==='pointer'?'Working file exactly matches the indexed pointer.':preview.worktreeState==='missing'?'Working file is missing.':preview.worktreeState==='hydrated'?'Working file already matches the LFS object and executable mode.':preview.worktreeState==='different'?'Working file differs from the indexed pointer. It may contain hydrated data or local edits; it must not be overwritten.':'Working path is not a supported regular file.'}</p><p>{preview.cache.message}</p></>}
  {onCheckout&&<button disabled={disabled||pending||!!writeBlock||!preview||!['pointer','missing'].includes(preview.worktreeState)||!['verified','presentUnverified'].includes(preview.cache.state)} onClick={()=>void checkout()}>{checkingOut?'Checking out…':'Checkout this LFS file'}</button>}
  {checkingOut&&onCancel&&<button disabled={cancelRequested} onClick={()=>void cancel()}>{cancelRequested?'Cancellation requested':'Cancel checkout'}</button>}
  {checkingOut&&<p>Cancellation is honored during preparation. Once publication starts, it finishes or leaves a recovery record.</p>}
  {writeBlock&&<p role="status">Checkout unavailable: {writeBlock}</p>}
  {message&&<p role="status">{message}</p>}
  {error&&<p role="alert">{error}</p>}
  <p>Preview does not change files. Checkout verifies cached bytes before applying them and preserves a recovery record; edited working files are never intentionally overwritten.</p>
 </section>;
}
