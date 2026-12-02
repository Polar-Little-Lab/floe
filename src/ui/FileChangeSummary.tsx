import type {Change} from '../types';
import {FileChangeIcon} from './FileChangeIcon';
import './file-change-summary.css';
/** Summarize the supplied revision diff only; never infer unseen repository files. */
export function FileChangeSummary({files}:{files:Change[]}){
 const counts=new Map<string,number>();for(const file of files)counts.set(file.status,(counts.get(file.status)??0)+1);
 return <div className="file-change-summary" role="list" aria-label={`${files.length} changed files by status`}>{[...counts].map(([status,count])=><span role="listitem" key={status}><FileChangeIcon status={status} size={13}/>{count} {status||'changed'}</span>)}</div>;
}
