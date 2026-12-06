import {expect,test,vi} from 'vitest';
import {reloadSavedResolution,type SavedResolutionRecovery} from './savedResolutionRecovery';

test('failed preview remains recoverable through repeated failures and clears only after success',async()=>{
 const first=new Error('preview unavailable'),second=new Error('still unavailable');
 const load=vi.fn<()=>Promise<void>>().mockRejectedValueOnce(first).mockRejectedValueOnce(second).mockResolvedValueOnce(undefined);
 const changes:(SavedResolutionRecovery|null)[]=[];
 await expect(reloadSavedResolution(load,value=>changes.push(value))).rejects.toBe(first);
 expect(changes).toHaveLength(1);
 const recovery=changes[0]!;
 await expect(recovery.retry()).rejects.toBe(second);
 expect(changes).toEqual([recovery]);
 await recovery.retry();
 expect(changes).toEqual([recovery,null]);
 expect(load).toHaveBeenCalledTimes(3);
});

test('recovery remains active throughout a pending retry',async()=>{
 let finish!:()=>void;
 const pending=new Promise<void>(resolve=>{finish=resolve;});
 const load=vi.fn<()=>Promise<void>>().mockRejectedValueOnce(new Error('offline')).mockReturnValueOnce(pending);
 const changes:(SavedResolutionRecovery|null)[]=[];
 await reloadSavedResolution(load,value=>changes.push(value)).catch(()=>{});
 const retry=changes[0]!.retry();
 await Promise.resolve();
 expect(changes).toHaveLength(1);
 finish();await retry;
 expect(changes[1]).toBeNull();
});
