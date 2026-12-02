import type {ReactNode} from 'react';
import {PanelTools} from './PanelTools';
import './commit-details.css';
export function RevisionPanelHeader({revision,kind='commit',changesCount,onWorking,actions}:{revision:string;kind?:'commit'|'stash';changesCount?:number;onWorking:()=>void;actions?:ReactNode}){
 return <><div className="details-header commit-wip-banner"><span>{changesCount===undefined?'Working directory':`${changesCount} file changes in working directory`}</span><button onClick={onWorking}>View Changes</button></div><div className="commit-detail-toolbar"><span title={revision}>{kind}: {revision.slice(0,7)}</span>{actions&&<PanelTools label={kind==='stash'?'Stash actions':'Commit actions'}>{actions}</PanelTools>}</div></>;
}
export function RevisionMessage({message}:{message:string}){return <><pre className="commit-message-card">{message}</pre><div className="resize-grip"/></>;}
