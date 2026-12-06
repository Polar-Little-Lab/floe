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
