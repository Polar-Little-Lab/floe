import {FileContentView} from './FileContentView';
import {CommitFileList} from './CommitFileList';
import {DiffFileNavigator} from './DiffFileNavigator';
import {CopyTextButton} from './CopyTextButton';
import {useState} from 'react';
import type {CommitComparison,FileContent} from './types';
import {DiffView} from './DiffView';
import {WorkspaceScreen} from './ui/WorkspaceScreen';
import {PanelTools} from './ui/PanelTools';
import type {ComparisonChoice} from './comparisonChoices';
import './ui/commit-comparison.css';
export function CommitCompareDialog({onCompareImages,content,contentBefore,onReadContent,commits,initialBase,initialTarget,result,selected,busy,error,onCompare,onReset,onClose}:{onCompareImages?:()=>void;content?:FileContent;contentBefore?:boolean;onReadContent?:(before:boolean|null)=>void;commits:ComparisonChoice[];initialBase:string;initialTarget:string;result:CommitComparison|null;selected:string|null;busy:boolean;error:string;onCompare:(base:string,target:string,fileId?:string)=>void;onReset:()=>void;onClose:()=>void}){
 const [base,setBase]=useState(initialBase);const [target,setTarget]=useState(initialTarget);
 const current=result?.baseOid===base&&result?.targetOid===target?result:null;
 const relationship=current?.countsLimited?'Commit count is incomplete':current?.afterOnly===0&&current?.beforeOnly===0?'Same reachable history':current?.beforeOnly===0?'After is ahead of Before':current?.afterOnly===0?'After is behind Before':'Histories have diverged or are unrelated';
 const options=commits.map(c=><option key={c.oid} value={c.oid}>{c.oid.slice(0,8)} · {c.refs.length?c.refs.slice(0,8).join(', ')+(c.refs.length>8?` +${c.refs.length-8}`:'')+' · ':''}{c.summary.slice(0,100)}</option>);
 const selectedFile=current?.files.find(file=>file.id===selected);
 const fileToolbar=<div className="file-view-primary"><div className="segments"><button disabled={busy} aria-pressed={!content} onClick={()=>onReadContent?.(null)}>Diff View</button><button disabled={busy||!onReadContent} aria-pressed={!!content&&contentBefore===true} onClick={()=>onReadContent?.(true)}>Before file</button><button disabled={busy||!onReadContent} aria-pressed={!!content&&contentBefore===false} onClick={()=>onReadContent?.(false)}>After file</button></div><PanelTools label="Comparison file actions" floating><CopyTextButton disabled={busy} text={selectedFile?.path??''} label="Copy selected path"/>{onCompareImages&&(content?.image||/\.(png|jpe?g|gif|webp)$/i.test(selectedFile?.path??''))&&<button disabled={busy} onClick={onCompareImages}>Compare images</button>}</PanelTools></div>;
 const revisionCard=(oid:string,label:string)=>{const choice=commits.find(commit=>commit.oid===oid);return <div className="comparison-revision"><span>{label}</span><div><strong title={choice?.summary}>{choice?.summary||oid.slice(0,12)}</strong><small>{choice?.refs.join(', ')||'Commit'}</small></div><code>{oid.slice(0,7)}</code></div>;};
 return <WorkspaceScreen label="Compare commits" title={selectedFile?.path??'Compare commits'} closeLabel="Close comparison" busy={busy} onClose={onClose} className="commit-comparison-screen">
  <div className="commit-comparison-layout">
   <section className="comparison-editor" aria-label="Commit comparison patch">
    {selectedFile?<>{content?<FileContentView content={content} busy={busy} toolbarContent={fileToolbar}/>:<DiffView diff={current?.diff??null} busy={busy} toolbarContent={fileToolbar}/>}</>:<div className="comparison-placeholder">{busy?'Loading comparison…':current?.files.length?'Select a changed file to view its patch.':current?'No file differences between these commits.':'Choose two commits and compare their files.'}</div>}
   </section>
   <aside className="comparison-details" aria-label="Comparison details">
    <div className="comparison-selection-heading">2 commits selected</div>
    <h3>Viewing diff between 2 commits</h3>
    {revisionCard(base,'Before')}{revisionCard(target,'After')}
    <details className="comparison-range" open={!current}><summary>Change comparison</summary><form className="compare-selectors" onSubmit={e=>{e.preventDefault();if(!busy&&base&&target)onCompare(base,target);}}><label>Before<select autoFocus disabled={busy} value={base} onChange={e=>{setBase(e.target.value);onReset();}}>{options}</select></label><label>After<select disabled={busy} value={target} onChange={e=>{setTarget(e.target.value);onReset();}}>{options}</select></label><button type="button" disabled={busy} onClick={()=>{setBase(target);setTarget(base);onReset();}}>Swap</button><button disabled={busy||!base||!target}>Compare</button></form></details>
    {error&&<p role="alert">{error}</p>}{busy&&<p role="status">Loading comparison…</p>}
    <details className="comparison-scope"><summary>Comparison details</summary><p>Direct comparison: changes from Before to After. This does not change your checkout. Renames appear as deletion and addition.</p><div className="comparison-copy-revisions"><CopyTextButton disabled={busy} text={base} label="Copy Before SHA"/><CopyTextButton disabled={busy} text={target} label="Copy After SHA"/></div>{current&&current.afterOnly!==undefined&&current.beforeOnly!==undefined&&<div className="comparison-history" role="status"><span>After-only commits: {current.afterOnly}</span><span>Before-only commits: {current.beforeOnly}</span><strong>{relationship}</strong>{current.countsLimited&&<small>Partial counts: up to 20,000 commits per direction within a shared time budget. These are lower bounds, not complete ahead/behind counts.</small>}</div>}</details>
    {current&&<>{!current.files.length?<p role="status">No file differences between these commits.</p>:<nav aria-label="Compared files"><CommitFileList key={`${base}:${target}`} files={current.files} busy={busy} selected={selected??undefined} onSelect={file=>onCompare(base,target,file.id)} emptyMessage="No file differences between these commits."/><DiffFileNavigator files={current.files.map(file=>({key:file.id,path:file.path,label:`${file.status}: ${file.path}`}))} selected={selected??''} busy={busy} scope="All compared files" onSelect={id=>onCompare(base,target,id)}/></nav>}</>}
   </aside>
  </div>
 </WorkspaceScreen>;
}
