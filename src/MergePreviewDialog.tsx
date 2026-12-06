import {useResolutionDraftPresence} from './useResolutionDraftPresence';
import {useResolutionCloseGuard} from './ui/useResolutionCloseGuard';
import {useDraftPresence,type DraftPresence} from './useDraftPresence';
import {resolutionTextError} from './resolutionText';
import {RepositoryOperationPanel} from './ui/RepositoryOperationPanel';
import {ConflictFileList} from './ui/ConflictFileList';
import {ConflictEditor} from './ConflictEditor';
import {SigningOption} from './SigningOption';
import {useIdentityFields} from './useIdentityFields';
import type {CommitIdentity} from './commitIdentity';
import { useEffect, useId, useRef, useState } from 'react';
import { X } from './OriginalIcons';
import { FileContentView } from './FileContentView';
import { DiffView } from './DiffView';
import type { MergePlan,ConflictVersion,FileContent,MergeDraft,MergeResolution } from './types';
export const mergeTargetLabel=(name:string)=>name.replace(/^(?:remote|pull-ff|pull-ff-only):refs\/remotes\//,'');
const labels={upToDate:'Already up to date',fastForward:'Fast-forward available',mergeCommit:'Merge commit required · no content conflicts',conflicts:'Conflicts require resolution',unrelated:'Unrelated histories',multipleBases:'Multiple merge bases'};
function Version({label,value,onRead,busy}:{label:string;value:ConflictVersion|null;onRead?:()=>void;busy?:boolean}){return <p><strong>{label}: </strong>{value?`${value.path} · ${value.oid.slice(0,7)}`:'Absent'}{value&&onRead&&<button disabled={busy} onClick={onRead}>Read {label}</button>}</p>;}
export function ResolutionEditor({value,onSave,busy,onDirty}:{onDirty?:DraftPresence;value?:MergeResolution;onSave:(resolution:MergeResolution)=>void;busy:boolean}) {
 const [text,setText]=useState(value?.kind==='text'?value.text:'');
 const [dirty,setDirty]=useState(false);
 useResolutionDraftPresence(dirty);
 const draftId=useId();
 useDraftPresence(draftId,dirty,onDirty);
 const pending=useRef<{before:MergeResolution|undefined;resolution:MergeResolution}|null>(null);
 useEffect(()=>{
  const request=pending.current;
  const acknowledged=!!request&&value!==request.before&&value?.kind===request.resolution.kind&&(value.kind!=='text'||request.resolution.kind==='text'&&value.text===request.resolution.text);
  if(acknowledged){pending.current=null;setDirty(false);setText(value?.kind==='text'?value.text:'');}
  else if(!dirty)setText(value?.kind==='text'?value.text:'');
 },[value,dirty]);
 const textError=resolutionTextError(text);
 const save=(resolution:MergeResolution)=>{
  if(busy||(resolution.kind==='text'&&resolutionTextError(resolution.text)))return;
  pending.current={before:value,resolution};onSave(resolution);
 };
 return <div><p>Saved resolution: {value?.kind??'Unresolved'}</p><button disabled={busy} onClick={()=>save({kind:'ours'})}>Use current</button><button disabled={busy} onClick={()=>save({kind:'theirs'})}>Use incoming</button><button disabled={busy} onClick={()=>save({kind:'delete'})}>Delete file in result</button><textarea aria-label="Resolved file content" value={text} disabled={busy} onChange={e=>{pending.current=null;setDirty(true);setText(e.target.value);}}/><button disabled={busy||!!textError} onClick={()=>save({kind:'text',text})}>Save edited resolution</button>{textError&&<p role="alert">{textError}</p>}</div>;
}
export function MergePreviewDialog({defaultIdentity,plan,onClose,onApply,onCommit,onRead,onReadVersion,content,draft,onStart,onResolve,onContinue,onAbort,signingAvailable=false,onCancelSigning,busy=false}:{defaultIdentity?:CommitIdentity|null;plan:MergePlan;onClose:()=>void;draft?:MergeDraft|null;onStart?:()=>void;onResolve?:(id:string,resolution:MergeResolution)=>void;onContinue?:(message:string,author:string,email:string,signed?:boolean)=>void;onAbort?:()=>void;onRead?:(id:string,conflict:number,side:'ancestor'|'ours'|'theirs')=>void;onReadVersion?:(id:string,conflict:number,side:'ancestor'|'ours'|'theirs')=>Promise<FileContent|null>;content?:FileContent|null;onApply?:()=>void;onCommit?:(message:string,author:string,email:string,signed?:boolean)=>void;signingAvailable?:boolean;onCancelSigning?:()=>void;busy?:boolean}) {
 const guard=useResolutionCloseGuard(onClose,busy);
 const [editorIndex,setEditorIndex]=useState<number|null>(null);
 const [signed,setSigned]=useState(!!plan.requiresSigning);
 const targetLabel=mergeTargetLabel(plan.targetBranch);
 const conflictPaths=new Set(plan.conflicts.flatMap(conflict=>[conflict.ancestor,conflict.ours,conflict.theirs].flatMap(version=>version?[version.path]:[])));
 const regularFiles=plan.files.filter(file=>!conflictPaths.has(file.path));
 const [message,setMessage]=useState(`Merge branch '${targetLabel}'`); const {author,email,setAuthor,setEmail}=useIdentityFields(defaultIdentity);
 return <RepositoryOperationPanel label="Merge preview"><div className="modal-header"><h2>Merge preview</h2><button autoFocus disabled={busy} aria-label="Close merge preview" data-modal-close onClick={guard.close}><X size={18}/></button></div><p>{targetLabel} → {plan.currentBranch}</p><h3>{labels[plan.kind]}</h3>{plan.blockers.map((block,i)=><p className="readonly-note" key={i}>{block}</p>)}<details className="operation-context"><summary>Merge details</summary><p className="history-base">HEAD {plan.headOid.slice(0,7)} · Target {plan.targetOid.slice(0,7)} · Base {plan.baseOid?.slice(0,7)??'None'}</p><p>Fast-forward merges can be applied to a clean working tree. Conflict resolutions are saved as a draft until Continue applies them.</p></details>{plan.kind==='fastForward'&&onApply&&<button disabled={busy||plan.blockers.length>0} onClick={onApply}>Apply fast-forward merge</button>}{plan.kind==='conflicts'&&!draft&&onStart&&<button disabled={busy||!plan.canStartResolution} onClick={onStart}>Start conflict resolution</button>}{draft&&onAbort&&<button disabled={busy} onClick={()=>{if(onAbort)guard.request(onAbort,'Unsaved resolution text will not be included in this action. Native confirmation still applies before repository changes.');}}>Abort merge</button>}<details><summary>{plan.conflicts.length?'Other changed files':'Changed files'} ({regularFiles.length})</summary>{regularFiles.map(f=><p key={f.id}>{f.status} · {f.path}</p>)}</details>{plan.conflicts.length>0&&<ConflictFileList busy={busy} items={plan.conflicts.map((c,i)=>{const file=c.ours??c.theirs??c.ancestor;return {id:file?.id??String(i),path:file?.path??'Unknown file',resolution:file?draft?.resolutions[file.id]:undefined,onOpen:onReadVersion?()=>setEditorIndex(i):undefined,details:<><Version label="Base" value={c.ancestor} busy={busy} onRead={onRead&&c.ancestor?()=>onRead(c.ancestor!.id,i,'ancestor'):undefined}/><Version label="Current" value={c.ours} busy={busy} onRead={onRead&&c.ours?()=>onRead(c.ours!.id,i,'ours'):undefined}/><Version label="Incoming" value={c.theirs} busy={busy} onRead={onRead&&c.theirs?()=>onRead(c.theirs!.id,i,'theirs'):undefined}/>{draft&&onResolve&&file&&<ResolutionEditor onDirty={guard.onDirty} value={draft.resolutions[file.id]} busy={busy} onSave={resolution=>onResolve(file.id,resolution)}/>}</>};})}/>}{((plan.kind==='mergeCommit'&&onCommit)||(draft&&onContinue))&&<form onSubmit={e=>{e.preventDefault();if(!busy&&(!plan.requiresSigning||(signed&&signingAvailable))&&(draft||!plan.blockers.length)&&message.trim()&&author.trim()&&email.trim())guard.request(()=>(draft?onContinue:onCommit)?.(message,author,email,signed),'Continue uses the saved conflict resolutions. Unsaved edits will not be included. Keep editing to save them first.');}}><label>Merge message<textarea aria-label="Merge message" maxLength={10000} value={message} disabled={busy} onChange={e=>setMessage(e.target.value)}/></label><label>Author<input aria-label="Merge author" maxLength={256} value={author} disabled={busy} onChange={e=>setAuthor(e.target.value)}/></label><label>Email<input aria-label="Merge email" maxLength={256} value={email} disabled={busy} onChange={e=>setEmail(e.target.value)}/></label>{plan.requiresSigning&&<p>Repository signing configuration requires an explicitly signed merge commit.</p>}<SigningOption checked={signed} disabled={busy||!signingAvailable||!!plan.requiresSigning} label="Sign merge commit with GPG" onChange={setSigned}/>{onCancelSigning&&<button type="button" onClick={onCancelSigning}>Cancel signing</button>}<button type="submit" disabled={busy||(!!plan.requiresSigning&&(!signed||!signingAvailable))||!!(draft&&Object.keys(draft.resolutions).length!==plan.conflicts.length)||(!draft&&plan.blockers.length>0)||!message.trim()||!author.trim()||!email.trim()}>{draft?'Continue merge':'Create merge commit'}</button></form>}{content&&<section aria-label="Conflict version content"><h3>{content.path}</h3><FileContentView content={content}/></section>}{plan.diff&&plan.conflicts.length===0&&<DiffView diff={plan.diff} busy={false}/>}{editorIndex!==null&&plan.conflicts[editorIndex]&&onReadVersion&&<ConflictEditor conflict={plan.conflicts[editorIndex]} currentLabel={plan.currentBranch} incomingLabel={targetLabel} value={draft?.resolutions[(plan.conflicts[editorIndex].ours??plan.conflicts[editorIndex].theirs??plan.conflicts[editorIndex].ancestor)!.id]} busy={busy} onRead={(id,side)=>onReadVersion(id,editorIndex,side)} onSave={draft&&onResolve?resolution=>onResolve((plan.conflicts[editorIndex].ours??plan.conflicts[editorIndex].theirs??plan.conflicts[editorIndex].ancestor)!.id,resolution):undefined} onClose={()=>setEditorIndex(null)}/>}{guard.dialog}</RepositoryOperationPanel>;
}
