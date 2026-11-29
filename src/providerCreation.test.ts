import {beforeEach,expect,test,vi} from 'vitest';
vi.mock('./api',()=>({api:{githubWrite:vi.fn(),githubItemDetail:vi.fn()}}));
import {api} from './api';
import {createProviderItem} from './providerCreation';
import type {ProviderDetail} from './providerActions';
const write=vi.mocked(api.githubWrite),read=vi.mocked(api.githubItemDetail);
const receipt={number:7,url:'https://github.com/o/r/pull/7',merged:false};
const detail:ProviderDetail={...receipt,title:'PR',body:'',state:'open',headSha:'abc',reviewers:['Alice'],assignees:['Bob'],labels:['existing']};
const action={kind:'createPull' as const,title:'PR',body:'',head:'feature',base:'main',draft:false};
const metadata={reviewers:['alice','Carol'],assignees:['bob','Dan'],labels:['existing','new']};
beforeEach(()=>vi.resetAllMocks());
test('creation preserves existing metadata and acknowledges each successful follow-up',async()=>{
 write.mockResolvedValue(receipt);read.mockResolvedValue(detail);
 const created=vi.fn(),applied=vi.fn();
 expect(await createProviderItem('o','r',action,metadata,created,applied)).toBe(true);
 expect(created).toHaveBeenCalledExactlyOnceWith(receipt);
 expect(applied.mock.calls.map(call=>call[0])).toEqual(['reviewers','assignees','labels']);
 expect(write.mock.calls.map(call=>call[2])).toEqual([action,
  {kind:'changeReviewers',number:7,reviewers:['Carol'],expectedReviewers:['Alice'],remove:false},
  {kind:'setAssignees',number:7,pull:true,assignees:['Bob','Dan'],expectedAssignees:['Bob']},
  {kind:'setLabels',number:7,pull:true,labels:['existing','new'],expectedLabels:['existing']}]);
});
test('creation cancellation performs no metadata read or write',async()=>{
 write.mockResolvedValue(null);const created=vi.fn();
 expect(await createProviderItem('o','r',action,metadata,created,vi.fn())).toBe(false);
 expect(write).toHaveBeenCalledTimes(1);expect(read).not.toHaveBeenCalled();expect(created).not.toHaveBeenCalled();
});
test('cancellation after creation retains its receipt and stops remaining writes',async()=>{
 write.mockResolvedValueOnce(receipt).mockResolvedValueOnce(null);read.mockResolvedValue(detail);
 const created=vi.fn(),applied=vi.fn();
 expect(await createProviderItem('o','r',action,metadata,created,applied)).toBe(false);
 expect(created).toHaveBeenCalledExactlyOnceWith(receipt);expect(applied).not.toHaveBeenCalled();expect(write).toHaveBeenCalledTimes(2);
});
test('unknown follow-up outcome retains completed steps without retrying or recreating',async()=>{
 write.mockResolvedValueOnce(receipt).mockResolvedValueOnce(receipt).mockRejectedValueOnce(Error('PROVIDER_WRITE_OUTCOME_UNKNOWN'));
 read.mockResolvedValue(detail);const created=vi.fn(),applied=vi.fn();
 await expect(createProviderItem('o','r',action,metadata,created,applied)).rejects.toThrow('PROVIDER_WRITE_OUTCOME_UNKNOWN');
 expect(created).toHaveBeenCalledExactlyOnceWith(receipt);expect(applied.mock.calls).toEqual([['reviewers']]);expect(write).toHaveBeenCalledTimes(3);
});
test('missing metadata stops after creation instead of assuming empty remote values',async()=>{
 write.mockResolvedValue(receipt);read.mockResolvedValue({...detail,reviewers:null});const created=vi.fn();
 await expect(createProviderItem('o','r',action,metadata,created,vi.fn())).rejects.toThrow('reviewers were not returned');
 expect(created).toHaveBeenCalledOnce();expect(write).toHaveBeenCalledTimes(1);
});
