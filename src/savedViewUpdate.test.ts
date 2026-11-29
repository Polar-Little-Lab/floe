import {expect,test} from 'vitest';
import {prepareSavedView} from './savedViewUpdate';
import type {SavedWorkspaceView} from './namedWorkspaces';

const saved:SavedWorkspaceView={id:'saved',name:'Review',kind:'pulls',query:'original',filters:{author:'alice',label:'review',milestone:'v1'}};
const current={kind:'issues' as const,query:'changed',filters:{author:null,label:'bug',milestone:null}};
test('renaming a view after changing filters preserves every saved condition',()=>{
 const value=prepareSavedView({views:[saved],current,name:' Renamed ',selectedId:saved.id});
 expect(value).toEqual({...saved,name:'Renamed'});
 value.filters.label='edited';
 expect(saved.filters.label).toBe('review');
});
test('explicit replacement stores current conditions and retains identity',()=>{
 expect(prepareSavedView({views:[saved],current,name:'Updated',selectedId:saved.id,replaceFilters:true})).toEqual({...current,id:saved.id,name:'Updated'});
});
test('a removed view cannot be silently recreated during an update',()=>{
 expect(()=>prepareSavedView({views:[],current,name:'Lost',selectedId:saved.id})).toThrow('no longer exists');
});
test('view capacity prevents creation but still allows renaming',()=>{
 const views=Array.from({length:50},(_,i)=>({...saved,id:String(i)}));
 expect(()=>prepareSavedView({views,current,name:'Extra',selectedId:null})).toThrow('50');
 expect(prepareSavedView({views,current,name:'Renamed',selectedId:'0'}).name).toBe('Renamed');
});
test('names reject empty, control-character and oversized UTF-8 values',()=>{
 for(const name of ['  ','invalid\u0000name','가'.repeat(86)])expect(()=>prepareSavedView({views:[saved],current,name,selectedId:saved.id})).toThrow('view name');
});
