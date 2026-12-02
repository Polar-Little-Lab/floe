import {ConflictEditor} from './ConflictEditor';
import type {FileContent,MergeResolution,RebaseDraftView} from './types';
type RebaseConflict=NonNullable<RebaseDraftView['pending']>['conflicts'][number];
/** Rebase supplies complete, bounded contents already; no extra fetch or fabricated object IDs. */
export function RebaseConflictEditor({conflict,upstream,source,value,busy,onSave,onClose}:{conflict:RebaseConflict;upstream:string;source:string;value?:MergeResolution;busy:boolean;onSave:(resolution:MergeResolution)=>void;onClose:()=>void}){
 const sides=['ancestor','ours','theirs'] as const;
 const versions=Object.fromEntries(sides.map((side,index)=>[side,conflict.present[index]?{id:conflict.id,path:conflict.path}:null])) as Record<typeof sides[number],{id:string;path:string}|null>;
 const contents=Object.fromEntries(sides.map((side,index)=>{const text=conflict[side];return [side,{path:conflict.path,source:side,state:!conflict.present[index]?'deleted':text===null?'binary':'text',size:text===null?0:new TextEncoder().encode(text).length,text:text??'',truncated:false,endsWithNewline:text?.endsWith('\n')??false} satisfies FileContent];}));
 return <ConflictEditor conflict={versions} initialContents={contents} currentLabel={`${upstream.replace('remote:refs/remotes/','')} + earlier commits`} incomingLabel={`Commit ${source.slice(0,7)}`} value={value} busy={busy} onSave={onSave} onClose={onClose}/>;
}
