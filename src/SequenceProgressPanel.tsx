import {ConflictEditor} from './ConflictEditor';
import {ConflictFileList} from './ui/ConflictFileList';
import {useResolutionCloseGuard} from './ui/useResolutionCloseGuard';
import {useIdentityFields} from './useIdentityFields';
import type {CommitIdentity} from './commitIdentity';
import {ResolutionEditor} from './MergePreviewDialog';
import {FileContentView} from './FileContentView';
import {useEffect,useState} from 'react';
import type {Action,SequenceProgress,ReplayPlan,FileContent} from './types';
export function SequenceProgressPanel({defaultIdentity,progress,error,disabled,onAction,plan,content,onInspect,onRead,onReadVersion}:{defaultIdentity?:CommitIdentity|null;progress?:SequenceProgress|null;error?:string|null;disabled:boolean;onAction:(action:Action)=>void;plan?:ReplayPlan|null;content?:FileContent|null;onInspect?:()=>void;onRead?:(id:string,conflict:number,side:'ancestor'|'ours'|'theirs')=>void;onReadVersion?:(id:string,conflict:number,side:'ancestor'|'ours'|'theirs')=>Promise<FileContent|null>}) {
 const [editor,setEditor]=useState<{sequence:string;target:string;ordinal:number;id:string}|null>(null);
 const guard=useResolutionCloseGuard(()=>{},disabled);
 const requestAction=(action:Action)=>guard.request(()=>onAction(action),'The requested sequence action will use saved resolutions only. Unsaved resolution text will not be included. Native confirmation still applies before repository changes.');
 const [message,setMessage]=useState(''); const {author,email,setAuthor,setEmail}=useIdentityFields(defaultIdentity); const [allowEmpty,setAllowEmpty]=useState(false);
 // Keep edits during refresh/recovery of the same step, but never reuse them for another commit.
 useEffect(()=>{setMessage('');setAllowEmpty(false);setEditor(null);},[progress?.id,progress?.completed]);
 if(!progress&&!error)return null;
 const editorIndex=plan&&progress&&!progress.aborting&&!progress.pending&&plan.target===progress.current?.oid&&editor?.sequence===progress.id&&editor.target===plan.target&&editor.ordinal===progress.completed?plan.conflicts.findIndex(c=>(c.ours??c.theirs??c.ancestor)?.id===editor.id):-1;
 const editing=editorIndex>=0?plan!.conflicts[editorIndex]:null;
 const complete=!!progress&&progress.completed===progress.total;
 return <section className="sequence-progress" aria-label="Sequence progress">
  {error?<p role="alert">{error} · Sequence state needs recovery; other writes are blocked.</p>:<p role="status">Replay sequence · {progress!.completed}/{progress!.total} steps completed{progress!.pending?' · Step awaiting completion':''} · other writes are blocked.</p>}
  <details className="operation-help"><summary>Sequence and recovery behavior</summary><p>Stop &amp; keep commits는 이미 적용한 커밋과 현재 파일을 유지하고 진행 기록을 보관합니다. 원래 HEAD로 되돌리지 않습니다. 충돌 해결 내용은 저장 후 다음 단계 적용으로 반영됩니다. Abort sequence는 깨끗한 작업 트리에서 시작 HEAD와 파일로 되돌립니다.</p></details>
  {progress&&!progress.aborting&&!complete&&!progress.pending&&onInspect&&<button disabled={disabled} onClick={onInspect}>Inspect current step</button>}
  {plan&&progress&&!progress.aborting&&!progress.pending&&plan.target===progress.current?.oid&&<section aria-label="Sequence conflicts">{plan.blockers.filter(b=>b!=='CONFLICTS').map(b=><p key={b}>{b}</p>)}<ConflictFileList busy={disabled} items={plan.conflicts.map((c,i)=>{const file=(c.ours??c.theirs??c.ancestor)!;const id=file.id;return {id:JSON.stringify([progress.id,progress.completed,progress.current!.oid,id]),path:file.path,resolution:progress.resolutions?.[id],onOpen:onReadVersion?()=>setEditor({sequence:progress.id,target:plan.target,ordinal:progress.completed,id}):undefined,details:<>{(['ancestor','ours','theirs'] as const).map(side=><p key={side}>{side==='ancestor'?'Base':side==='ours'?'Current':'Incoming'}: {c[side]?.path??'Absent'}{c[side]&&onRead&&<button disabled={disabled} onClick={()=>onRead(c[side]!.id,i,side)}>Read {side}</button>}</p>)}<ResolutionEditor onDirty={guard.onDirty} value={progress.resolutions?.[id]} busy={disabled} onSave={resolution=>onAction({kind:'resolveSequence',sequence_id:progress.id,ordinal:progress.completed,file_id:id,resolution})}/></>};})}/>{plan.conflicts.length===0&&<p>No conflicts in this step.</p>}</section>}
  {content&&<FileContentView content={content}/>}
  {progress&&!progress.aborting&&!complete&&<form onSubmit={e=>{e.preventDefault();requestAction({kind:'continueSequence',message,author,email,allow_empty:allowEmpty});}}>
   {!progress.pending&&<><input className="wide-input" aria-label="Sequence commit message" maxLength={10000} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Message for the next commit" disabled={disabled}/><input className="wide-input" aria-label="Sequence committer name" maxLength={256} value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Committer name" disabled={disabled}/><input className="wide-input" aria-label="Sequence committer email" maxLength={256} value={email} onChange={e=>setEmail(e.target.value)} placeholder="Committer email" disabled={disabled}/><label><input type="checkbox" checked={allowEmpty} onChange={e=>setAllowEmpty(e.target.checked)} disabled={disabled}/>Keep empty commit</label></>}
   {progress.pending&&<p>저장된 메시지·작성자·시각으로 준비된 단계를 재개합니다.</p>}
   <button className="primary" disabled={disabled||(!progress.pending&&(!message.trim()||!author.trim()||!email.trim()))}>{progress.pending?'Resume prepared step':'Apply next step'}</button>
  </form>}
  {progress&&!progress.aborting&&!complete&&<button disabled={disabled} onClick={()=>requestAction({kind:'skipSequence',sequence_id:progress.id,ordinal:progress.completed})}>Skip current step</button>}
  {progress&&<button disabled={disabled} onClick={()=>requestAction({kind:'abortSequence'})}>{progress.aborting?'Resume sequence abort':'Abort sequence to original HEAD'}</button>}
  {!progress?.aborting&&<button disabled={disabled} onClick={()=>requestAction({kind:'stopSequence'})}>{complete?'Finish sequence':'Stop & keep commits'}</button>}
 {editing&&editor&&progress&&onReadVersion&&<ConflictEditor key={JSON.stringify([editor.sequence,editor.ordinal,editor.target,editor.id])} conflict={editing} currentLabel="Current HEAD" incomingLabel={editor.target.slice(0,12)} value={progress.resolutions?.[editor.id]} busy={disabled} onRead={(id,side)=>onReadVersion(id,editorIndex,side)} onSave={resolution=>onAction({kind:'resolveSequence',sequence_id:progress.id,ordinal:progress.completed,file_id:editor.id,resolution})} onClose={()=>setEditor(null)}/>}
 {guard.dialog}</section>;
}
