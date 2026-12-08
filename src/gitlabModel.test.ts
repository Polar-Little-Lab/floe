import {describe,it,expect} from 'vitest';
import {gitlabItem,gitlabDiscussions,gitlabDiffs} from './gitlabModel';
describe('GitLab response boundaries',()=>{
 it('normalizes nullable item metadata and rejects renderable objects',()=>{
  const item={iid:1,title:'MR',state:'opened',updated_at:'now',author:null,description:null};
  expect(gitlabItem(item).author).toBeUndefined();
  for(const bad of [{description:{}},{author:{username:{}}},{labels:[{}]},{draft:'false'}])expect(()=>gitlabItem({...item,...bad})).toThrow();
 });
 it('handles deleted authors and old-path discussions',()=>{
  const [thread]=gitlabDiscussions([{id:'thread',notes:[{id:1,body:'Review',author:null,resolved_by:null,position:{old_path:'old.ts',new_line:null}}]}]);
  expect(thread.notes[0].position).toEqual({new_path:'old.ts',new_line:null});
  expect(thread.notes[0].author).toBeUndefined();
 });
 it('rejects malformed discussion pages before returning any partial result',()=>{
  for(const data of [null,[null],[{id:'x',notes:[null]}],[{id:'x',notes:[{id:1,body:'ok',resolved:'false'}]}]])expect(()=>gitlabDiscussions(data)).toThrow();
 });
 it('validates diff paths, text and truncation flags',()=>{
  expect(gitlabDiffs([{old_path:'a',new_path:'b',diff:'',too_large:true}])[0].too_large).toBe(true);
  for(const row of [null,{old_path:'a',new_path:{},diff:''},{old_path:'a',new_path:'b',diff:{}}])expect(()=>gitlabDiffs([row])).toThrow();
 });
});
