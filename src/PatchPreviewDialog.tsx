import {useState} from 'react';
import type {PatchPreview,PatchCheck} from './api';
import {CommitFileList} from './CommitFileList';
import {DiffView} from './DiffView';
import {DiffFileNavigator} from './DiffFileNavigator';
import {WorkspaceScreen} from './ui/WorkspaceScreen';
import './ui/commit-comparison.css';
export function PatchPreviewDialog({patch,busy,onClose,onCheck,onApplyIndex,check,error}:{onApplyIndex?:()=>void;onCheck?:(target:'worktree'|'index')=>void;check?:PatchCheck;error?:string;patch:PatchPreview;busy:boolean;onClose:()=>void}){
 const [selected,setSelected]=useState<string|null>(null);
 const [target,setTarget]=useState<'worktree'|'index'>('worktree');
 const visibleCheck=check?.target===target?check:undefined;
 const file=patch.files.find(file=>file.id===selected);
 return <WorkspaceScreen label="Patch preview" title={file?.path??patch.name} closeLabel="Close patch preview" busy={busy} onClose={onClose} className="commit-comparison-screen patch-preview-screen">
  <div className="commit-comparison-layout">
   <section className="comparison-editor patch-editor" aria-label="Selected patch">
    <DiffFileNavigator files={patch.files.map(file=>({key:file.id,path:file.path,label:`${file.status}: ${file.path}`}))} selected={selected??''} busy={busy} scope="All patch files" onSelect={setSelected}/>
    {file?.previousPath&&<p className="patch-rename">{file.previousPath} → {file.path}</p>}
    <DiffView diff={{text:file?.text??patch.text,truncated:false}} busy={busy}/>
   </section>
   <aside className="comparison-details" aria-label="Patch details">
    <div className="comparison-selection-heading">{patch.files.length} file changes</div>
    <h3>{patch.name}</h3><p className="comparison-scope">{patch.bytes.toLocaleString()} bytes</p>
    <details className="comparison-scope"><summary>Applying this patch</summary><p>Review the whole patch before applying. Check reads the selected version without changes. Apply to staged index keeps working files and HEAD unchanged; review and commit the staged changes separately.</p></details>
    {patch.appliedTo&&<p role="status">Patch applied to the staged index of {patch.appliedTo}. Working files were kept unchanged.</p>}
    <div className="patch-apply-controls"><label>Check against <select aria-label="Patch check target" disabled={busy} value={target} onChange={event=>setTarget(event.target.value as typeof target)}><option value="worktree">Working files</option><option value="index">Staged index</option></select></label><button disabled={busy||!onCheck} onClick={()=>onCheck?.(target)}>Check whole patch</button>
     {target==='index'&&<button className="primary" disabled={busy||!onApplyIndex||!visibleCheck?.applicable} onClick={onApplyIndex}>Apply whole patch to staged index…</button>}
    </div>
    {visibleCheck&&<p role="status"><strong>{visibleCheck.applicable?'Check passed':'Does not apply'} · {visibleCheck.repository}</strong> — {visibleCheck.message} This result is for the inspected state; external edits require another check.</p>}
    {error&&<p role="alert">{error}</p>}
    <nav aria-label="Patch files"><button className="patch-entire" disabled={busy} aria-pressed={selected===null} onClick={()=>setSelected(null)}>Show entire patch</button><CommitFileList files={patch.files.map(file=>({...file,staged:false,unstaged:false}))} selected={selected??undefined} busy={busy} onSelect={file=>setSelected(file.id)} emptyMessage="No changed files."/></nav>
   </aside>
  </div>
 </WorkspaceScreen>;
}
