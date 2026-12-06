import {expect,it} from 'vitest';
import {closeRepositoryTabs} from './closeRepositoryTabs';
const tabs=[{repoId:'a'},{repoId:'b'},{repoId:'c'}];
it('does not close or switch any tab when saving a requested draft fails',async()=>{
 const calls:string[]=[];
 await expect(closeRepositoryTabs({tabs,requested:['a','b'],active:'a',save:async id=>{calls.push(`save:${id}`);if(id==='b')throw Error('disk full');},activate:async id=>{calls.push(`activate:${id}`);},close:async id=>{calls.push(`close:${id}`);},onClosed:id=>calls.push(`closed:${id}`)})).rejects.toThrow('disk full');
 expect(calls).toEqual(['save:a','save:b']);
});
it('saves all drafts before switching to the retained tab and reports only successful closes',async()=>{
 const calls:string[]=[];
 await expect(closeRepositoryTabs({tabs,requested:['a','b','a','missing'],active:'a',save:async id=>{calls.push(`save:${id}`);},activate:async id=>{calls.push(`activate:${id}`);},close:async id=>{calls.push(`close:${id}`);if(id==='b')throw Error('close failed');},onClosed:id=>calls.push(`closed:${id}`)})).rejects.toThrow('close failed');
 expect(calls).toEqual(['save:a','save:b','activate:c','close:a','closed:a','close:b']);
});
it('closing background tabs leaves the active repository unchanged',async()=>{
 const closed:string[]=[];let switched=false;
 await closeRepositoryTabs({tabs,requested:['b','c'],active:'a',save:async()=>{},activate:async()=>{switched=true;},close:async()=>{},onClosed:id=>closed.push(id)});
 expect(switched).toBe(false);expect(closed).toEqual(['b','c']);
});
it('preserves all sessions when activation is refused by an unsaved editor guard',async()=>{
 const calls:string[]=[];
 await expect(closeRepositoryTabs({tabs,requested:['a','b'],active:'a',save:async id=>{calls.push(`save:${id}`);},activate:async()=>{throw Error('unsaved resolution');},close:async id=>{calls.push(`close:${id}`);},onClosed:id=>calls.push(`closed:${id}`)})).rejects.toThrow('unsaved resolution');
 expect(calls).toEqual(['save:a','save:b']);
});
