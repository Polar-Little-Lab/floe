import './ui/worktree-manager.css';
import {FilterSelect} from './ui/FilterSelect';
import {referenceMatcher} from './referenceFilter';
import {useRef,useState} from 'react';
import type {WorktreeListing,SubmoduleCheckout} from './api';
import type {Branch} from './types';
import {X,GitBranch} from './OriginalIcons';
import {ReferenceRow} from './ui/ReferenceRow';
export function WorktreesDialog({onChooseParent,initialBranch,checkouts,onInspect,listing,branches,busy:parentBusy,canCreate,error,onClose,onReload,onCreate,onCopy,onTerminal,onLock,onOpen,onReveal,onPrune,onRemove,onRestorePruned,onRestoreRemoved}:{onChooseParent:()=>Promise<string|null>;initialBranch?:string;checkouts:Record<string,SubmoduleCheckout>;onInspect:(name:string)=>void;onReveal?:(name:string)=>void;listing:WorktreeListing;branches:Branch[];busy:boolean;canCreate:boolean;error:string;onClose:()=>void;onReload:()=>void;onCreate:(name:string,path:string,branch:string|null)=>Promise<boolean>;onCopy:(path:string)=>void;onTerminal:(name:string)=>void;onLock:(name:string,locked:boolean)=>void;onOpen:(path:string)=>void;onPrune?:(name:string,token:string)=>void;onRemove?:(name:string)=>void;onRestorePruned?:(id:string,token:string)=>void;onRestoreRemoved?:(id:string,token:string)=>void}) {
 const [creating,setCreating]=useState(!!initialBranch);
 const [creationNotice,setCreationNotice]=useState('');
 const [picking,setPicking]=useState(false),[pathError,setPathError]=useState('');
 const choosing=useRef(false);
 const busy=parentBusy||picking;
 const [name,setName]=useState('');const [path,setPath]=useState('');const [branch,setBranch]=useState(initialBranch??'');
 const available=branches.filter(b=>!b.current&&b.oid&&!listing.entries.some(w=>w.branch===b.name));
 const [query,setQuery]=useState('');const [state,setState]=useState<'all'|'available'|'unavailable'|'locked'>('all');const [sort,setSort]=useState<'name'|'branch'|'path'>('name');
 const matches=referenceMatcher(query);
 const entries=listing.entries.filter(entry=>matches(`${entry.name} ${entry.branch} ${entry.path}`)&&(state==='all'||state==='available'&&entry.valid||state==='unavailable'&&!entry.valid||state==='locked'&&entry.locked)).sort((a,b)=>a[sort].localeCompare(b[sort])||a.name.localeCompare(b.name));
 const branchAvailable=!branch||available.some(value=>value.name===branch);
 const cleanName=name.trim();
 const nameError=!cleanName?'':! /^(?!-)[A-Za-z0-9_-]{1,80}$/.test(cleanName)?'Use up to 80 letters, numbers, hyphens or underscores; do not start with a hyphen.':listing.entries.some(entry=>entry.name===cleanName)?'A worktree with this name already exists.':!branch&&branches.some(entry=>entry.name===cleanName)?'A branch with this name exists. Select that branch or choose a different worktree name.':'';
 const browse=async()=>{if(busy||choosing.current||!cleanName||nameError)return;choosing.current=true;setPicking(true);setPathError('');try{const parent=await onChooseParent();if(parent){const separator=!parent.startsWith('/')&&parent.includes('\\')?'\\':'/';setPath(parent.replace(/[\\/]+$/,'')+separator+cleanName);}}catch(error){setPathError(String(error));}finally{choosing.current=false;setPicking(false);}};
 const ready=canCreate&&!busy&&branchAvailable&&!!cleanName&&!nameError&&!!path.trim();

 return <div className="modal-backdrop"><section className={`modal worktrees-dialog worktree-manager ${creating?'is-creating':''}`} role="dialog" aria-modal="true" aria-label="Worktrees">
  <div className="modal-header"><h2>{creating?'Create Worktree':'Worktrees'}</h2><span className="grow"/><button disabled={busy} onClick={()=>setCreating(!creating)}>{creating?'View worktrees':'Create worktree'}</button><button disabled={busy} data-modal-close aria-label="Close worktrees" onClick={onClose}><X size={18}/></button></div>
  <details className="worktree-manager-about"><summary>About linked worktrees</summary><p>Linked worktrees share this repository's commits and branches. Open a linked worktree to browse history, stage or unstage files, hunks or selected lines, and commit. Other Git writes remain unavailable; repository policy may also require read-only mode.</p></details>
  <div hidden={creating}>
  <button disabled={busy} onClick={onReload}>Reload worktrees</button>
  <div className="worktree-list-tools"><input aria-label="Filter worktrees" placeholder="Filter name, branch or path…" maxLength={200} value={query} onChange={event=>setQuery(event.target.value)}/><select aria-label="Filter worktree state" value={state} onChange={event=>setState(event.target.value as typeof state)}><option value="all">All worktrees</option><option value="available">Available</option><option value="unavailable">Missing or invalid</option><option value="locked">Locked</option></select><select aria-label="Sort worktrees" value={sort} onChange={event=>setSort(event.target.value as typeof sort)}><option value="name">Name</option><option value="branch">Branch</option><option value="path">Path</option></select>{(query||state!=='all')&&<button onClick={()=>{setQuery('');setState('all');}}>Clear filters</button>}</div>
  <p>{entries.length} of {listing.entries.length} linked worktrees · {listing.entries.filter(entry=>entry.locked).length} locked · {listing.entries.filter(entry=>!entry.valid).length} missing or invalid</p>
  {!listing.entries.length&&<p>No linked worktrees.</p>}{!!listing.entries.length&&!entries.length&&<p>No matching worktrees. Creation below is independent of these filters.</p>}
  {entries.map(entry=><article className="worktree-entry" key={entry.name}><ReferenceRow label={entry.name} icon={<GitBranch size={16}/>} title={entry.path} disabled={busy||!entry.valid} busy={busy} onSelect={()=>onOpen(entry.path)} menuLabel={`Worktree actions: ${entry.name}`} actions={[
   {label:'Open this worktree',disabled:!entry.valid,action:()=>onOpen(entry.path)},
   ...(onRemove?[{label:'Remove this worktree',disabled:!canCreate||!entry.valid||entry.locked,action:()=>onRemove(entry.name)}]:[]),
   {label:checkouts[entry.name]?'Refresh checkout status':'Inspect checkout',disabled:!entry.valid,action:()=>onInspect(entry.name)},
   {label:'Open terminal',disabled:!entry.valid,action:()=>onTerminal(entry.name)},
   ...(onReveal?[{label:navigator.platform.includes('Mac')?'Open in Finder':'Reveal in Explorer',disabled:!entry.valid,action:()=>onReveal(entry.name)}]:[]),
   {label:'Copy path',action:()=>onCopy(entry.path)},
   {label:entry.locked?'Unlock this worktree':'Lock this worktree',disabled:!canCreate,action:()=>onLock(entry.name,entry.locked)},
   ...(onPrune?[{label:'Prune missing worktree',disabled:!canCreate||entry.valid||entry.locked||!entry.pruneToken,action:()=>{if(entry.pruneToken)onPrune(entry.name,entry.pruneToken);}}]:[]),
  ]}/><span>{entry.branch||'Unknown HEAD'} · {entry.valid?'Available':'Missing or invalid'}{entry.locked?' · Locked':''}</span><code>{entry.path}</code>{checkouts[entry.name]&&<section className="submodule-checkout" aria-label={`Checkout status for ${entry.name}`}><strong>{checkouts[entry.name].detached?'Detached HEAD':checkouts[entry.name].branch}</strong><code>{checkouts[entry.name].headOid??'No commit yet'}</code><span>{checkouts[entry.name].changed} changed paths · {checkouts[entry.name].staged} staged · {checkouts[entry.name].unstaged} unstaged/untracked</span><small>Last inspected snapshot. Refresh after external edits; staged and unstaged counts may overlap.</small>{checkouts[entry.name].writeBlock&&<p>{checkouts[entry.name].writeBlock}</p>}</section>}</article>)}
  {listing.truncated&&<p role="status">Only the first 200 linked worktrees are shown.</p>}
  {!!listing.removedArchives?.length&&<section aria-label="Removed worktree recovery"><h3>Removed worktrees</h3><p>Restore checkout files and registration to the original location. Existing paths are never replaced.</p>{listing.removedArchives.map(archive=><article className="worktree-entry" key={archive.id}><ReferenceRow label={archive.name} icon={<GitBranch size={16}/>} title={archive.path} onSelect={()=>onCopy(archive.backupPath)} disabled={busy} busy={busy} menuLabel={`Restore actions: ${archive.name}`} actions={[{label:'Restore this worktree',disabled:!canCreate||!archive.token||!onRestoreRemoved,action:()=>{if(archive.token)onRestoreRemoved?.(archive.id,archive.token);}},{label:'Copy backup path',action:()=>onCopy(archive.backupPath)}]}/><code>{archive.path}</code>{archive.blocker&&<p role="status">{archive.blocker}</p>}</article>)}</section>}
  {listing.removedArchivesTruncated&&<p role="status">Only the first 200 removal backups are shown.</p>}
  {!!listing.archives?.length&&<section aria-label="Pruned worktree recovery"><h3>Pruned worktree registrations</h3><p>Restore registration metadata from a prune backup. This does not recreate missing checkout files. Removed worktree checkout backups are separate.</p>{listing.archives.map(archive=><article className="worktree-entry" key={archive.id}><ReferenceRow onSelect={()=>onCopy(archive.path)} label={archive.name} icon={<GitBranch size={16}/>} title={archive.path} disabled={busy} busy={busy} menuLabel={`Recovery actions: ${archive.name}`} actions={[{label:'Restore registration',disabled:!canCreate||!archive.token||!onRestorePruned,action:()=>{if(archive.token)onRestorePruned?.(archive.id,archive.token);}},{label:'Copy original path',disabled:!archive.path,action:()=>onCopy(archive.path)}]}/><code>{archive.path}</code>{archive.blocker&&<p role="status">{archive.blocker}</p>}</article>)}</section>}
  {listing.archivesTruncated&&<p role="status">Only the first 200 recovery records are shown.</p>}
  </div>
  <form hidden={!creating} className="worktree-create-form" onSubmit={event=>{event.preventDefault();if(ready){setCreationNotice('');void onCreate(cleanName,path.trim(),branch||null).then(created=>{if(created){setCreating(false);setCreationNotice(`Created worktree ${cleanName}. Select it from the list to open it.`);setName('');setPath('');setBranch('');}}).catch(error=>setPathError(String(error)));}}}>
   {!branchAvailable&&<p role="alert">The selected branch "{branch}" is no longer available. Choose another branch before creating the worktree.</p>}
   <label>Name<input autoFocus={!!initialBranch} className="wide-input" aria-label="Worktree name" aria-invalid={!!nameError} aria-describedby={nameError?'worktree-name-error':undefined} placeholder="Worktree name (letters, numbers, - or _)" maxLength={80} value={name} disabled={busy} onChange={e=>setName(e.target.value)}/></label>
   <label>Location<input className="wide-input" aria-label="New worktree path" placeholder="Absolute path to a new folder outside this repository" maxLength={4096} value={path} disabled={busy} onChange={e=>setPath(e.target.value)}/></label>
   <button type="button" disabled={busy||!canCreate||!cleanName||!!nameError} onClick={()=>void browse()}>{picking?'Choosing folder…':'Choose parent folder…'}</button>{pathError&&<p role="alert">{pathError}</p>}
   {nameError&&<p id="worktree-name-error" role="alert">{nameError}</p>}
   <div className="worktree-create-branch"><span>Branch</span><FilterSelect searchable label="Worktree branch" placeholder={branch&&!branchAvailable?`${branch} (unavailable)`:"Create new branch from HEAD (same name as worktree)"} value={branch} disabled={busy} options={[{value:'',label:'Create new branch from HEAD (same name as worktree)'},...available.map(value=>({value:value.name,label:value.name}))]} onChange={setBranch}/></div>

   <p>The parent folder must exist. Existing paths are not overwritten. Creation failures may leave a branch or partial folder for inspection.</p>
   <button className="primary" disabled={!ready}>Create worktree</button>
  </form>
  {creationNotice&&<p role="status">{creationNotice}</p>}
  {error&&<p role="alert">{error}</p>}
 </section></div>;
}
