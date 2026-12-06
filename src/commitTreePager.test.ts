import {expect,test} from 'vitest';
import {CommitTreePager} from './commitTreePager';
import type {CommitTree} from './api';
const entry=(path:string,kind='file')=>({id:path,name:path.split('/').pop()!,path,kind,oid:'object'});
const page=(path:string,entries:CommitTree['entries'],offset=0,nextOffset:number|null=null):CommitTree=>({oid:'commit',path,entries,offset,nextOffset,total:entries.length,truncated:nextOffset!==null});
test('enumerates nested directory pages and never follows symlink or submodule leaves',async()=>{
 const reads:string[]=[];const pager=new CommitTreePager('commit',async(path,offset)=>{reads.push(path+':'+offset);return path==='docs'?page(path,[entry('docs/a')]):offset===0?page('',[entry('docs','folder'),entry('link','symlink')],0,2):page('',[entry('module','submodule')],2);});
 const result=await pager.next();expect(result.entries.map(e=>e.path)).toEqual(['docs','docs/a','link','module']);expect(result.done).toBe(true);expect(reads).toEqual([':0','docs:0',':2']);
});
test('failed nested read preserves cursor for retry without dropping earlier entries',async()=>{
 let fail=true;const pager=new CommitTreePager('commit',async path=>{if(path&&fail)throw Error('read failed');return path?page(path,[entry('dir/file')]):page('',[entry('first'),entry('dir','folder')]);});
 await expect(pager.next()).rejects.toThrow('read failed');fail=false;expect((await pager.next()).entries.map(e=>e.path)).toEqual(['first','dir','dir/file']);
});
test('batches wide pages without duplicate or missing entries',async()=>{
 const files=Array.from({length:600},(_,i)=>entry(String(i)));const pager=new CommitTreePager('commit',async()=>page('',files));const output:string[]=[];let done=false;while(!done){const batch=await pager.next();expect(batch.entries.length).toBeLessThanOrEqual(256);output.push(...batch.entries.map(e=>e.path));done=batch.done;}expect(output).toEqual(files.map(e=>e.path));
});
test('rejects concurrent requests and becomes usable after completion',async()=>{
 let release!:(value:CommitTree)=>void;const pager=new CommitTreePager('commit',()=>new Promise(resolve=>{release=resolve;}));const first=pager.next();await expect(pager.next()).rejects.toThrow('TREE_READ_BUSY');release(page('',[entry('one')]));expect((await first).entries.map(e=>e.path)).toEqual(['one']);expect((await pager.next()).done).toBe(true);
});
test('rejects nonadvancing page cursor without committing partial progress',async()=>{
 let malformed=true;const pager=new CommitTreePager('commit',async()=>page('',[entry('one')],0,malformed?0:null));await expect(pager.next()).rejects.toThrow('INVALID_TREE_PAGE');malformed=false;expect((await pager.next()).entries.map(e=>e.path)).toEqual(['one']);
});
test('depth limit is explicit and does not follow an excessive nested folder',async()=>{
 let reads=0;const pager=new CommitTreePager('commit',async path=>{reads++;return page(path,[entry(path?path+'/d':'d','folder')]);});const batch=await pager.next();expect(reads).toBe(64);expect(batch.depthLimited).toBe(1);let done=batch.done;while(!done)done=(await pager.next()).done;expect(reads).toBe(64);
});
test('a different commit response is rejected and retry starts at the same cursor',async()=>{
 let wrong=true;const offsets:number[]=[];const pager=new CommitTreePager('commit',async(path,offset)=>{offsets.push(offset);return {...page(path,[entry('file')],offset),oid:wrong?'other':'commit'};});await expect(pager.next()).rejects.toThrow('INVALID_TREE_PAGE');wrong=false;expect((await pager.next()).entries).toHaveLength(1);expect(offsets).toEqual([0,0]);
});

test('rejects page gaps instead of silently skipping files',async()=>{const pager=new CommitTreePager('commit',async()=>page('',[entry('one')],0,9));await expect(pager.next()).rejects.toThrow('INVALID_TREE_PAGE');});

test('recovers a later directory-page failure after committed batches without duplicates or omissions',async()=>{
 const root=Array.from({length:2105},(_,i)=>entry(`file-${String(i).padStart(4,'0')}`));
 root.splice(1999,0,entry('nested','folder'));
 const nested=Array.from({length:2003},(_,i)=>entry(`nested/한글 ${i}.txt`));
 let fail=true;let failures=0;const reads:string[]=[];
 const pager=new CommitTreePager('commit',async(path,offset)=>{
  reads.push(`${path}:${offset}`);
  if(path==='nested'&&offset===2000&&fail){fail=false;failures++;throw Error('transient read failure');}
  const source=path==='nested'?nested:root;
  return {...page(path,source.slice(offset,offset+2000),offset,offset+2000<source.length?offset+2000:null),total:source.length};
 });
 const received:WholeResult[]=[];let done=false;let batchesBeforeFailure=0;
 for(let attempt=0;!done&&attempt<30;attempt++){
  try{const batch=await pager.next();received.push(...batch.entries);done=batch.done;}
  catch(error){expect(String(error)).toContain('transient read failure');batchesBeforeFailure=received.length;}
 }
 const expected=root.flatMap(item=>item.kind==='folder'?[item,...nested]:[item]);
 expect(done).toBe(true);expect(failures).toBe(1);expect(batchesBeforeFailure).toBeGreaterThan(256);
 expect(received.map(item=>item.path)).toEqual(expected.map(item=>item.path));
 expect(new Set(received.map(item=>item.path)).size).toBe(expected.length);
 expect(reads.filter(key=>key==='nested:2000')).toHaveLength(2);
 for(const item of received){
  const source=item.folder==='nested'?nested:root;
  expect(source.slice(item.offset,item.offset+2000).some(original=>original.id===item.id)).toBe(true);
 }
});
type WholeResult=Awaited<ReturnType<CommitTreePager['next']>>['entries'][number];

test('yields after bounded empty-directory reads and eventually completes the remaining siblings',async()=>{
 const folders=Array.from({length:150},(_,i)=>entry(`dir-${i}`,'folder'));
 let reads=0;const pager=new CommitTreePager('commit',async path=>{reads++;return page(path,path?[]:folders);});
 const received:string[]=[];let done=false;
 for(let attempt=0;!done&&attempt<10;attempt++){
  const before=reads;const batch=await pager.next();expect(reads-before).toBeLessThanOrEqual(64);
  received.push(...batch.entries.map(item=>item.path));done=batch.done;
 }
 expect(done).toBe(true);expect(received).toEqual(folders.map(item=>item.path));expect(reads).toBe(151);
});
