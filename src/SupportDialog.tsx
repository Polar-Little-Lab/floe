import {useState} from 'react';
import {Keyboard} from './OriginalIcons';
import {DialogHeader} from './ui/DialogChrome';
const supportLinks=[{label:'Report an issue',url:'https://github.com/Polar-Little-Lab/floe/issues'},{label:'Downloads and release notes',url:'https://github.com/Polar-Little-Lab/floe/releases'},{label:'Project documentation',url:'https://github.com/Polar-Little-Lab/floe#readme'}];
/** Copy-only destinations avoid inventing an external URL opener or sending diagnostics. */
export function SupportDialog({onClose,onShortcuts}:{onClose:()=>void;onShortcuts:()=>void}){
 const [message,setMessage]=useState('');
 const copy=async(url:string)=>{try{await navigator.clipboard.writeText(url);setMessage('Link copied. Paste it into your browser.');}catch{setMessage('Could not copy the link. Select and copy the address below.');}};
 return <div className="modal-backdrop"><section className="modal reference-dialog support-dialog" role="dialog" aria-modal="true" aria-label="FLOE Support"><DialogHeader onClose={onClose} closeLabel="Close support">FLOE Support</DialogHeader><p>Find project documentation, report a problem, or download an available release.</p><div className="support-destinations">{supportLinks.map(link=><section key={link.url}><h3>{link.label}</h3><div className="setting-row"><input readOnly aria-label={link.label+' URL'} value={link.url} onFocus={event=>event.target.select()}/><button onClick={()=>void copy(link.url)}>Copy link</button></div></section>)}</div><button onClick={onShortcuts}><Keyboard size={16}/>Keyboard shortcuts</button>{message&&<p role="status">{message}</p>}</section></div>;
}
