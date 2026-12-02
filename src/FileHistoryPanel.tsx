import {useState} from 'react';
import {ArrowLeft,ArrowUp,ArrowDown,Search} from './OriginalIcons';
import {CopyTextButton} from './CopyTextButton';
import {PanelTools} from './ui/PanelTools';
import {referenceMatcher} from './referenceFilter';
import type {FileHistory} from './types';
import './ui/file-history.css';
export function FileHistoryPanel({page,busy,selected,onPage,onSelect,onClose,onCommit}:{page:FileHistory;busy:boolean;selected?:string;onPage:(offset:number)=>void;onSelect:(oid:string)=>void;onClose:()=>void;onCommit?:(oid:string)=>void}) {
 const [query,setQuery]=useState('');const [author,setAuthor]=useState('');const [status,setStatus]=useState('');
 const matches=referenceMatcher(query);
 const authors=[...new Set(page.entries.map(entry=>entry.author))].sort();
 const statuses=[...new Set(page.entries.map(entry=>entry.status))].sort();
 const entries=page.entries.filter(entry=>(!author||entry.author===author)&&(!status||entry.status===status)&&matches(`${entry.summary} ${entry.author} ${entry.oid} ${entry.path} ${entry.previousPath??''} ${entry.status}`));
 const selectedIndex=entries.findIndex(entry=>entry.oid===selected);
 const selectedEntry=page.entries.find(entry=>entry.oid===selected);
 const filtered=!!(query||author||status);
 const resetFilters=()=>{setQuery('');setAuthor('');setStatus('');};
 const move=(step:number)=>{const entry=entries[selectedIndex<0?0:selectedIndex+step];if(!busy&&entry)onSelect(entry.oid);};
 return <><div className="details-header file-history-heading"><button disabled={busy} aria-label="Close file history" data-modal-close onClick={onClose}><ArrowLeft size={18}/></button><span>File History: {page.path}</span></div>
 <div className="file-history-details">
  <div className="file-history-toolbar"><span title="First-parent history · follows exact-content renames">File history</span><span className="grow"/><button disabled={busy||selectedIndex<=0} aria-label="Previous change" onClick={()=>move(-1)}><ArrowUp size={15}/></button><button disabled={busy||!entries.length||selectedIndex===entries.length-1} aria-label={selectedIndex<0?'First change':'Next change'} onClick={()=>move(1)}><ArrowDown size={15}/></button>
   <PanelTools label="Filter file history" icon={<Search size={15}/>} active={filtered}><div data-keep-tools-open><input aria-label="Filter current file history page" placeholder="Filter this history page…" maxLength={200} value={query} onChange={event=>setQuery(event.target.value)}/><select aria-label="File history author" value={author} onChange={event=>setAuthor(event.target.value)}><option value="">All authors</option>{author&&!authors.includes(author)&&<option value={author}>{author} (not on this page)</option>}{authors.map(value=><option key={value} value={value}>{value}</option>)}</select><select aria-label="File history change type" value={status} onChange={event=>setStatus(event.target.value)}><option value="">All change types</option>{status&&!statuses.includes(status)&&<option value={status}>{status} (not on this page)</option>}{statuses.map(value=><option key={value} value={value}>{value}</option>)}</select>{filtered&&<button onClick={resetFilters}>Clear filters</button>}<small>{entries.length} of {page.entries.length} changes on this page. Filters do not search other pages.</small></div></PanelTools>
   <PanelTools label="File history options"><CopyTextButton text={page.path} label="Copy file path"/>{selectedEntry&&<><CopyTextButton text={selectedEntry.oid} label="Copy selected commit SHA"/><CopyTextButton text={selectedEntry.path} label="Copy historical path"/>{selectedEntry.previousPath&&<CopyTextButton text={selectedEntry.previousPath} label="Copy previous path"/>}{onCommit&&<button disabled={busy} onClick={()=>onCommit(selectedEntry.oid)}>Open full commit</button>}</>}<small>First-parent history · follows exact-content renames</small><small>Commits scanned: {page.scanned?`${page.offset+1}–${page.offset+page.scanned}`:'0'}</small></PanelTools>
  </div>
  {selected&&selectedIndex<0&&<p role="status">The displayed change {selected.slice(0,7)} is not in this filtered list.</p>}
  {filtered&&<div className="file-history-filter-notice"><span>{entries.length} matching changes on this page</span><button onClick={resetFilters}>Clear filters</button></div>}
  <div className="file-history-list" aria-label="File history changes">{entries.map(entry=><button key={entry.oid} disabled={busy} aria-current={selected===entry.oid?'true':undefined} className={`history-file ${selected===entry.oid?'chosen':''}`} onClick={()=>onSelect(entry.oid)} title={`${entry.status} · ${entry.previousPath?`${entry.previousPath} → ${entry.path}`:entry.path}`}><span className="history-author-avatar" aria-hidden="true">{entry.author.trim().slice(0,2).toUpperCase()||'?'}</span><span className="history-entry-message"><strong>{entry.summary}</strong><small>{new Date(entry.time*1000).toLocaleDateString()} by {entry.author}</small></span><code>{entry.oid.slice(0,7)}</code></button>)}</div>
  {!!page.entries.length&&!entries.length&&<p>No matches on this history page.</p>}{!page.entries.length&&<p>No file changes in this page.</p>}
  {selectedEntry&&<div className="history-path-status"><strong>{selectedEntry.status}</strong><span>{selectedEntry.previousPath?`${selectedEntry.previousPath} → ${selectedEntry.path}`:selectedEntry.path}</span></div>}
  {(page.offset>0||page.nextOffset!==null)&&<nav className="history-page-navigation" aria-label="File history pages"><button disabled={busy||page.offset===0} onClick={()=>onPage(Math.max(0,page.offset-100))}>Previous page</button><span className="grow"/><button disabled={busy||page.nextOffset===null} onClick={()=>page.nextOffset!==null&&onPage(page.nextOffset)}>Next page</button></nav>}
  {page.limitReached?<p role="status">History scan limit reached (10,000 commits).</p>:page.nextOffset===null&&<p className="history-end">End of History</p>}
 </div></>;
}
