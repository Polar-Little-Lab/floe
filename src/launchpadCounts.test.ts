import {describe,expect,it} from 'vitest';
import {combinedTaskCount,taskCountDescription,taskCountLabel} from './launchpadCounts';
describe('Launchpad loaded-result counts',()=>{
 it('does not present unopened views as zero tasks',()=>{
  expect(combinedTaskCount({})).toBeUndefined();
  expect(taskCountLabel(undefined)).toBe('—');
  expect(taskCountDescription(undefined)).toBe('Not loaded yet');
 });
 it('keeps the aggregate partial until every task kind has loaded',()=>{
  expect(taskCountLabel(combinedTaskCount({pulls:{value:4,partial:false},issues:{value:2,partial:false}}))).toBe('6+');
  expect(taskCountLabel(combinedTaskCount({pulls:{value:4,partial:false},issues:{value:2,partial:false},wips:{value:0,partial:false}}))).toBe('6');
 });
 it('preserves pagination and failed-refresh caveats in aggregate counts',()=>{
  const count=combinedTaskCount({pulls:{value:8,partial:true},issues:{value:1,partial:false,stale:true},wips:{value:2,partial:false}});
  expect(taskCountLabel(count)).toBe('11+');
  expect(taskCountDescription(count)).toContain('refresh required');
  expect(taskCountDescription(count)).toContain('additional sources or pages are not loaded');
 });
});
