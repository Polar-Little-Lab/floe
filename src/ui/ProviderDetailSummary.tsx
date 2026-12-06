import {ProviderAvatar} from './ProviderAvatar';
import type {ReactNode} from 'react';
import type {ProviderDetail} from '../providerActions';
import './provider-detail.css';
export function ProviderDetailSummary({detail,pull,actions,compact=false}:{detail:ProviderDetail;pull:boolean;actions?:ReactNode;compact?:boolean}){
 const status=detail.merged?'merged':detail.state==='closed'?'closed':detail.draft?'draft':'open';
 return <header className={`provider-summary${compact?' provider-summary-compact':''}`}><small>#{detail.number}</small><h2>{detail.title}</h2><div className="provider-summary-line"><span className={`provider-state ${status}`}>{status[0].toUpperCase()+status.slice(1)}</span><ProviderAvatar name={detail.author}/><span className="provider-branch-summary">{detail.author??'Unknown author'}{!compact&&pull&&detail.headBranch&&detail.baseBranch?<>{detail.merged?' merged ':detail.state==='open'?' wants to merge ':' proposed merging '}<code>{detail.headBranch}</code> into <code>{detail.baseBranch}</code></>:null}</span><div className="provider-summary-actions">{actions}</div></div></header>;
}
