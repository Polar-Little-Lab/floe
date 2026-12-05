export type TaskCountKind='pulls'|'issues'|'wips';
/** Counts describe loaded, filtered results, never the provider's entire account. */
export interface TaskCount {value:number;partial:boolean;stale?:boolean}
export type TaskCounts=Partial<Record<TaskCountKind,TaskCount>>;
export function combinedTaskCount(counts:TaskCounts):TaskCount|undefined {
 const values=Object.values(counts);
 if(!values.length)return undefined;
 return {value:values.reduce((total,count)=>total+count.value,0),partial:values.length<3||values.some(count=>count.partial),stale:values.some(count=>count.stale)};
}
export function taskCountLabel(count:TaskCount|undefined){return count?`${count.value}${count.partial?'+':''}`:'—';}
export function taskCountDescription(count:TaskCount|undefined){
 if(!count)return 'Not loaded yet';
 return `${count.value} matching loaded items${count.partial?' · additional sources or pages are not loaded':''}${count.stale?' · refresh required':''}`;
}
