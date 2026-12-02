import type {ReactNode} from 'react';
import {GitBranch,FileText} from '../OriginalIcons';
import {WorkspaceScreen} from './WorkspaceScreen';
import './provider-create.css';

/** Reference create-PR surface; keep provider writes and leave guards in the caller. */
export function ProviderCreateScreen({pull,busy,onClose,children}:{pull:boolean;busy:boolean;onClose:()=>void;children:ReactNode}){
 const title=pull?'Create Pull Request':'Create Issue';
 return <WorkspaceScreen label={pull?'Create pull request':'Create issue'} title={title} icon={pull?<GitBranch size={22}/>:<FileText size={22}/>} closeLabel="Close provider panel" busy={busy} onClose={onClose} className="provider-create-screen">{children}</WorkspaceScreen>;
}
