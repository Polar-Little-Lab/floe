import {useState,type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {Check,Laptop,Tag} from '../OriginalIcons';
import {CommitContextMenu} from '../CommitContextMenu';
import './graph-references.css';
type Point={x:number;y:number};
/** Keep the reference lane bounded without losing access to references on the same commit. */
export function GraphReferences({names,currentBranch,tagNames,color,background,busy,onActions}:{names:string[];currentBranch:string;tagNames:string[];color:string;background:string;busy:boolean;onActions:(name:string,point:Point)=>void}){
 const [menu,setMenu]=useState<Point|null>(null);
 const unique=[...new Set(names)];const primary=unique.includes(currentBranch)?currentBranch:unique[0];
 const extra=unique.filter(name=>name!==primary);
 const point=(x:number,y:number)=>({x:Math.max(8,Math.min(x,window.innerWidth-308)),y:Math.max(8,Math.min(y,window.innerHeight-480))});
 return <span className="ref-cell compact-graph-references" style={{'--lane-color':color} as CSSProperties} onClick={event=>{if(menu||(event.target as HTMLElement).closest('button'))event.stopPropagation();}} onContextMenu={event=>{if(menu)event.stopPropagation();}} onKeyDown={event=>{if(event.target!==event.currentTarget)event.stopPropagation();}}>
  {primary&&<span className="ref-label" title={primary} style={{background}} onContextMenu={event=>{event.preventDefault();event.stopPropagation();if(!busy)onActions(primary,point(event.clientX,event.clientY));}}>{primary===currentBranch&&<Check size={14}/>}<span>{primary}</span>{tagNames.includes(primary)?<Tag size={12}/>:<Laptop size={14}/>}</span>}
  {extra.length>0&&<button className="graph-reference-count" style={{background}} disabled={busy} aria-label={`${extra.length} more references on this commit`} aria-haspopup="dialog" title={extra.join('\n')} onClick={event=>{const rect=event.currentTarget.getBoundingClientRect();setMenu(point(rect.left,rect.bottom));}}>+{extra.length}</button>}
  {menu&&createPortal(<CommitContextMenu title="References on this commit" label="Additional commit references" {...menu} items={extra.map(name=>({label:name,disabled:busy,action:()=>onActions(name,menu)}))} onClose={()=>setMenu(null)}/>,document.getElementById('root')??document.body)}
 </span>;
}
