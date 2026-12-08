import {expect,test} from 'vitest';
import {closeSurfaceTarget} from './closeSurface';
test('closing a surface never closes the repository underneath it',()=>{
 const underlying={preferences:false,launchpad:false,newTab:false,repository:true};
 expect(closeSurfaceTarget({...underlying,preferences:true,launchpad:true})).toBe('preferences');
 expect(closeSurfaceTarget({...underlying,newTab:true})).toBe('newTab');
 expect(closeSurfaceTarget({...underlying,launchpad:true})).toBe('launchpad');
 expect(closeSurfaceTarget({...underlying,file:true,history:true})).toBe('history');
 expect(closeSurfaceTarget({...underlying,history:true})).toBe('history');
 expect(closeSurfaceTarget({...underlying,commitFiles:true})).toBe('commitFiles');
 expect(closeSurfaceTarget({...underlying,commitFiles:true,file:true})).toBe('file');
 expect(closeSurfaceTarget({...underlying,commitFiles:true,file:true,history:true})).toBe('history');
 expect(closeSurfaceTarget(underlying)).toBe('repository');
 expect(closeSurfaceTarget({...underlying,repository:false})).toBe('none');
});
