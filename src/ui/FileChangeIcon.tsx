import {Minus,Pencil,Plus} from '../OriginalIcons';
export function FileChangeIcon({status,size=14}:{status:string;size?:number}){return status==='added'?<Plus size={size} className="added"/>:status==='deleted'?<Minus size={size} className="deleted"/>:<Pencil size={size} className="modified"/>;}
