import {expect,test} from 'vitest';
import {providerWriteFailure} from './providerWriteFailure';

test('changed snapshots and rejected writes require fresh state before another submission',()=>{
 for(const code of ['PROVIDER_SNAPSHOT_CHANGED','PROVIDER_WRITE_REJECTED','PROVIDER_PULL_CHANGED','PROVIDER_LABELS_CHANGED']){
  const failure=providerWriteFailure(new Error(code+': native detail'));
  expect(failure.refreshRequired).toBe(true);expect(failure.outcomeUnknown).toBe(false);
  expect(failure.message).not.toContain('native detail');
 }
});
test('unknown write outcomes retain the stronger no-retry lock',()=>{
 const failure=providerWriteFailure('PROVIDER_WRITE_OUTCOME_UNKNOWN: inspect GitHub');
 expect(failure.outcomeUnknown).toBe(true);expect(failure.message).toContain('may have reached GitHub');
});
test('authentication and rate limits do not falsely imply an applied write',()=>{
 for(const code of ['PROVIDER_AUTH_REQUIRED','PROVIDER_ACCESS_OR_RATE_LIMIT','PROVIDER_NOT_FOUND_OR_PRIVATE']){
  const failure=providerWriteFailure(code);
  expect(failure.outcomeUnknown).toBe(false);expect(failure.refreshRequired).toBe(false);
  expect(failure.message).not.toBe(code);
 }
});
test('unrecognized local errors retain their diagnostic text',()=>{
 expect(providerWriteFailure('LOCAL_DISK_FULL')).toEqual({message:'LOCAL_DISK_FULL',refreshRequired:false,outcomeUnknown:false});
});
