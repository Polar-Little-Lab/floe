import type {UIPreferences} from './uiPreferences';

/** Adopt external changes only where the editor has not changed that field. */
export function mergeUIPreferenceDraft(base:UIPreferences,draft:UIPreferences,saved:UIPreferences){
 const merged={...draft},conflicts:string[]=[];
 const merge=<K extends keyof UIPreferences>(key:K)=>{
  if(draft[key]===base[key])merged[key]=saved[key];
  else if(saved[key]!==base[key]&&saved[key]!==draft[key])conflicts.push(key);
 };
 for(const key of Object.keys(saved) as (keyof UIPreferences)[])merge(key);
 return {draft:merged,conflicts};
}
