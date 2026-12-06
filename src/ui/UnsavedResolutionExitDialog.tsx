export function UnsavedResolutionExitDialog({onClose,reason='quit'}:{onClose:()=>void;reason?:'quit'|'navigate'}){
 return <div className="modal-backdrop discard-provider-draft"><section className="modal" role="dialog" aria-modal="true" aria-label="Unsaved conflict resolution"><h2>Unsaved conflict resolution</h2><p>FLOE is still open. Save your resolution text, or discard it in the conflict editor, before {reason==='quit'?'quitting':'changing repositories'}.</p><button autoFocus data-modal-close onClick={onClose}>Return to editing</button></section></div>;
}
