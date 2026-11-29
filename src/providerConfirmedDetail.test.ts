import {expect,test} from 'vitest';
import {providerConfirmedDetail} from './providerConfirmedDetail';
import type {ProviderDetail} from './providerActions';
const detail:ProviderDetail={number:12,title:'Before',body:'Old body',state:'open',headSha:'abc',url:'https://github.com/test/repo/pull/12',merged:false};
const receipt={number:12,url:detail.url,merged:false};
test('confirmed edits update visible title and body without erasing head identity',()=>{
 expect(providerConfirmedDetail(detail,{kind:'updatePull',number:12,title:'After',body:'New body',state:'open'},receipt)).toEqual({...detail,title:'After',body:'New body'});
});
test('only a confirmed merge changes the visible badge to merged',()=>{
 const action={kind:'merge' as const,number:12,sha:'abc',method:'squash' as const};
 expect(providerConfirmedDetail(detail,action,receipt)).toBe(detail);
 expect(providerConfirmedDetail(detail,action,{...receipt,merged:true})).toEqual({...detail,state:'closed',merged:true});
});
test('a receipt for a different item cannot update the displayed item',()=>{
 expect(providerConfirmedDetail(detail,{kind:'setItemState',number:12,pull:true,state:'closed',expectedState:'open'},{...receipt,number:13})).toBe(detail);
});
test('removing reviewers compares account names case-insensitively',()=>{
 expect(providerConfirmedDetail(detail,{kind:'changeReviewers',number:12,expectedReviewers:['Alice','Bob'],reviewers:['alice'],remove:true},receipt)?.reviewers).toEqual(['Bob']);
});
