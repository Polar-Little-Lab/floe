import {expect,test} from 'vitest';
import {defaultUIPreferences as base} from './uiPreferences';
import {mergeUIPreferenceDraft} from './uiPreferenceDraft';

test('external changes refresh a clean editor',()=>{
 const saved={...base,locale:'ko-KR',toolbarLabels:false};
 expect(mergeUIPreferenceDraft(base,base,saved)).toEqual({draft:saved,conflicts:[]});
});
test('unrelated external changes merge without erasing the local date draft',()=>{
 const draft={...base,date:'YYYY-MM-DD'},saved={...base,locale:'ko-KR'};
 expect(mergeUIPreferenceDraft(base,draft,saved)).toEqual({draft:{...draft,locale:'ko-KR'},conflicts:[]});
 expect(draft.locale).toBe(base.locale);
});
test('conflicting updates preserve local values and identify the conflict',()=>{
 const draft={...base,date:'YYYY-MM-DD'},saved={...base,date:'DD/MM/YYYY'};
 expect(mergeUIPreferenceDraft(base,draft,saved)).toEqual({draft,conflicts:['date']});
});
test('saving the current draft produces no false conflict',()=>{
 const draft={...base,date:'YYYY-MM-DD'};
 expect(mergeUIPreferenceDraft(base,draft,draft)).toEqual({draft,conflicts:[]});
});
