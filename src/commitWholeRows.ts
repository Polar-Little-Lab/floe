import type {WholeCommitEntry} from './commitTreePager';
/** Keep matching paths in context without changing the user's collapsed folders. */
export function commitWholeRows(entries:WholeCommitEntry[],tree:boolean,query:string,collapsed:ReadonlySet<string>):WholeCommitEntry[]{
 const needle=query.toLocaleLowerCase();
 if(!tree)return entries.filter(entry=>entry.kind!=='folder'&&entry.path.toLocaleLowerCase().includes(needle));
 if(!needle)return entries.filter(entry=>![...collapsed].some(folder=>entry.path.startsWith(folder+'/')));
 const visible=new Set<string>();
 for(const entry of entries){
  if(!entry.path.toLocaleLowerCase().includes(needle))continue;
  visible.add(entry.path);
  let path=entry.path;
  for(let slash=path.lastIndexOf('/');slash>=0;slash=path.lastIndexOf('/')){
   path=path.slice(0,slash);visible.add(path);
  }
 }
 return entries.filter(entry=>visible.has(entry.path));
}
