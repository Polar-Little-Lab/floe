import {DialogHeader,DialogActions} from './DialogChrome';
export function UnsavedResolutionExitDialog({onClose,reason='quit'}:{onClose:()=>void;reason?:'quit'|'navigate'|'refresh'}){
 return <div className="modal-backdrop discard-provider-draft"><section className="modal reference-dialog" role="dialog" aria-modal="true" aria-label="Unsaved conflict resolution"><DialogHeader onClose={onClose} closeLabel="Return to editing">Unsaved conflict resolution</DialogHeader><p>FLOE is still open. Save your resolution text, or discard it in the conflict editor, before {reason==='quit'?'quitting':reason==='refresh'?'refreshing the repository':'changing repositories'}.</p><DialogActions><button autoFocus data-modal-close onClick={onClose}>Return to editing</button></DialogActions></section></div>;
}
