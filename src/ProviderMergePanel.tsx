import type {ProviderDetail} from './providerActions';
import {Check,ChevronDown,X} from './OriginalIcons';
import {PanelTools} from './ui/PanelTools';
import './ui/provider-merge.css';
type MergeMethod='merge'|'squash'|'rebase';
const methods:readonly {id:MergeMethod;title:string;description:string}[]=[
 {id:'merge',title:'Create a merge commit',description:'All commits from this branch will be added to the base branch via a merge commit.'},
 {id:'squash',title:'Squash and merge',description:'All commits from this branch will be combined into one commit on the base branch.'},
 {id:'rebase',title:'Rebase and merge',description:'All commits from this branch will be rebased and added to the base branch.'},
];
export function ProviderMergePanel({detail,disabled,refreshDisabled,method,onMethod,onMerge,onRefresh,commitTitle,commitMessage,onCommitTitle,onCommitMessage}:{commitTitle:string;commitMessage:string;onCommitTitle:(value:string)=>void;onCommitMessage:(value:string)=>void;detail:ProviderDetail;disabled:boolean;refreshDisabled:boolean;method:MergeMethod;onMethod:(method:MergeMethod)=>void;onMerge:()=>void;onRefresh:()=>void}){
 const reason=detail.merged===true?'This pull request has been merged.':detail.state!=='open'?'This pull request is closed.':detail.draft!==false?'Draft status must be confirmed as ready before merging.':detail.mergeable===false?'Merging is blocked by conflicts.':detail.mergeable!==true?'GitHub mergeability is pending or unavailable. Refresh to check again.':null;
 const blocked=disabled||reason!==null;
 return <section className="provider-merge-section reference-provider-merge" aria-label="Merge pull request">
  <div className={`merge-readiness${reason?' blocked':' ready'}`}><span className="merge-readiness-icon" aria-hidden="true">{reason?<X size={16}/>:<Check size={18}/>}</span><p role="status">{reason??'This branch has no conflicts with the base branch.'}</p><button type="button" disabled={refreshDisabled} onClick={onRefresh}>Refresh status</button></div>
  <div className="merge-submit-row"><div className="merge-split-button"><button type="button" disabled={blocked} onClick={()=>{if(!blocked)onMerge();}}>{method==='merge'?'Merge pull request':method==='squash'?'Squash and merge':'Rebase and merge'}</button><PanelTools label="Merge strategy" icon={<ChevronDown size={13}/>} floating align="start" anchorSelector=".merge-split-button"><div className="merge-strategy-options" role="group" aria-label="Merge strategy options">{methods.map(option=><button key={option.id} type="button" disabled={blocked} aria-pressed={method===option.id} onClick={()=>{if(!blocked)onMethod(option.id);}}><span className="merge-method-check">{method===option.id&&<Check size={17}/>}</span><span><strong>{option.title}</strong><small>{option.description}</small></span></button>)}</div></PanelTools></div></div>
  {method!=='rebase'&&<details className="merge-message-options"><summary>Customize merge commit message</summary><fieldset disabled={blocked}><label>Commit title<input value={commitTitle} maxLength={256} placeholder="Use GitHub default title" onChange={event=>onCommitTitle(event.target.value)}/></label><label>Commit message<textarea value={commitMessage} maxLength={65536} placeholder="Use GitHub default message" onChange={event=>onCommitMessage(event.target.value)}/></label></fieldset></details>}
  {method==='rebase'&&(commitTitle||commitMessage)&&<p className="history-base">Your message draft is retained, but is not sent for rebase merges.</p>}
  {!reason&&<p className="merge-server-checks">GitHub will enforce required checks, reviews and repository permissions when merging.</p>}
 </section>;
}
