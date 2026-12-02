import {Fragment,type ReactNode} from 'react';
import {ReferenceFolder} from './ReferenceFolder';
/** Slash-separated reference folders; actions always receive the original full reference. */
export function ReferenceTree<T extends {name:string}>({items,filtering=false,itemLabel,renderRow}:{items:readonly T[];filtering?:boolean;itemLabel?:string;renderRow:(item:T,label:string)=>ReactNode}){
 function level(entries:readonly T[],prefix:string,depth:number):ReactNode{
  const folders=new Map<string,T[]>(),leaves:T[]=[];
  for(const item of entries){const suffix=item.name.slice(prefix.length),slash=suffix.indexOf('/');
   if(slash>0&&depth<32){const name=suffix.slice(0,slash);const group=folders.get(name)??[];group.push(item);folders.set(name,group);}else leaves.push(item);
  }
  return <>{[...folders].sort(([a],[b])=>a.localeCompare(b)).map(([name,children])=><ReferenceFolder key={prefix+name+'/'} label={name} count={children.length} filtering={filtering} itemLabel={itemLabel}>{level(children,prefix+name+'/',depth+1)}</ReferenceFolder>)}{leaves.sort((a,b)=>a.name.localeCompare(b.name)).map(item=><Fragment key={item.name}>{renderRow(item,item.name.slice(prefix.length))}</Fragment>)}</>;
 }
 return <div className="reference-tree">{level(items,'',0)}</div>;
}
