import './folder-expansion.css';
export function FolderExpansionControl({paths,collapsed,onChange}:{paths:string[];collapsed:Set<string>;onChange:(value:Set<string>)=>void}){
 if(!paths.length)return null;
 const hasCollapsed=paths.some(path=>collapsed.has(path));
 return <div className="folder-expansion-control"><button type="button" onClick={()=>onChange(hasCollapsed?new Set():new Set(paths))}>{hasCollapsed?'Expand All':'Collapse All'}</button></div>;
}
