import {expect,test} from 'vitest';
import {hasUnsavedResolution,registerUnsavedResolution} from './resolutionDraftPresence';
test('each dirty editor independently blocks exit until released',()=>{
 expect(hasUnsavedResolution()).toBe(false);
 const first=registerUnsavedResolution(),second=registerUnsavedResolution();
 try{expect(hasUnsavedResolution()).toBe(true);first();first();expect(hasUnsavedResolution()).toBe(true);second();expect(hasUnsavedResolution()).toBe(false);}finally{first();second();}
});
