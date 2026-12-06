import {expect,test} from 'vitest';
import {commitWholeRows} from './commitWholeRows';
import type {WholeCommitEntry} from './commitTreePager';
const row=(path:string,kind='file'):WholeCommitEntry=>({id:path,path,name:path.split('/').at(-1)!,kind,oid:'object',folder:'',offset:0});
const entries=[row('src','folder'),row('src/ui','folder'),row('src/ui/button.tsx'),row('src/ui/other.tsx'),row('tests','folder'),row('tests/button.tsx'),row('readme')];
test('tree search retains all matching ancestor folders without unrelated siblings',()=>{
 expect(commitWholeRows(entries,true,'BUTTON',new Set(['src'])).map(e=>e.path)).toEqual(['src','src/ui','src/ui/button.tsx','tests','tests/button.tsx']);
});
test('clearing search respects prior collapsed state and path view remains flat',()=>{
 const collapsed=new Set(['src']);
 commitWholeRows(entries,true,'button',collapsed);
 expect([...collapsed]).toEqual(['src']);
 expect(commitWholeRows(entries,true,'',collapsed).map(e=>e.path)).toEqual(['src','tests','tests/button.tsx','readme']);
 expect(commitWholeRows(entries,false,'button',collapsed).map(e=>e.path)).toEqual(['src/ui/button.tsx','tests/button.tsx']);
 expect(commitWholeRows(entries,true,'missing',collapsed)).toEqual([]);
});
