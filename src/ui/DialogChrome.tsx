import type {ReactNode} from 'react';
import {X} from '../OriginalIcons';
import './dialog-chrome.css';

/** Shared chrome for local operation dialogs. The caller owns submission and guards. */
export function DialogHeader({children,onClose,busy=false,closeLabel,autoFocus=false,actions}:{children:ReactNode;onClose?:()=>void;busy?:boolean;closeLabel?:string;autoFocus?:boolean;actions?:ReactNode}){
 return <header className="modal-header reference-dialog-header"><h2>{children}</h2>{actions}{onClose&&<button type="button" data-modal-close autoFocus={autoFocus} disabled={busy} aria-label={closeLabel} onClick={onClose}><X size={18}/></button>}</header>;
}
export function DialogActions({children}:{children:ReactNode}){
 return <footer className="reference-dialog-actions">{children}</footer>;
}
