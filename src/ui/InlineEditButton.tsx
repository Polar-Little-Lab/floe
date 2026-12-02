import {Pencil} from '../OriginalIcons';
export function InlineEditButton({label,disabled=false,onClick}:{label:string;disabled?:boolean;onClick:()=>void}){return <button type="button" className="inline-edit-button" aria-label={label} title={label} disabled={disabled} onClick={onClick}><Pencil size={13}/></button>;}
