import {DialogHeader,DialogActions} from './DialogChrome';
import {useState} from 'react';

/** Shared recovery for a successful draft write followed by a failed preview read. */
export function ResolutionRecoveryDialog({busy,error,onRetry,onDiscardAndReload}:{busy:boolean;error:string;onRetry:()=>void;onDiscardAndReload:()=>void}){
 const [confirmDiscard,setConfirmDiscard]=useState(false);
 return <div className="modal-backdrop discard-provider-draft"><section className="modal reference-dialog" role="dialog" aria-modal="true" aria-label="Reload saved conflict resolution">
  <DialogHeader>Resolution saved; preview unavailable</DialogHeader>
  <p>Your resolution was saved, but FLOE could not reload the conflict preview. Other unsaved text remains in the open editors. Repository actions are paused until the preview is reloaded.</p>
  {error&&<p role="alert">{error}</p>}
  <DialogActions><button autoFocus disabled={busy} onClick={onRetry}>{busy?'Reloading…':'Retry preview'}</button></DialogActions>
  {confirmDiscard?<div role="alert"><p>Discard unsaved editor text and reload the repository? The resolution already saved on disk is retained.</p><button disabled={busy} onClick={()=>setConfirmDiscard(false)}>Keep text</button><button disabled={busy} onClick={onDiscardAndReload}>Discard unsaved text and reload</button></div>:<button disabled={busy} onClick={()=>setConfirmDiscard(true)}>Other recovery options</button>}
 </section></div>;
}
