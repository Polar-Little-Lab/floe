import {Folder,Cloud} from '../OriginalIcons';
import {ProviderIcon} from './ProviderIcon';
const providers=[['GitHub','GitHub.com'],['GitHub Enterprise Server','GitHub Enterprise Server'],['GitLab','GitLab.com'],['GitLab Self-Managed','GitLab (Self-Managed)'],['Bitbucket','Bitbucket.org'],['Bitbucket Server','Bitbucket Data Center'],['Azure DevOps','Azure DevOps']];
/** Clone/initialize source rail; hosted repository creation/pickers are not implemented. */
export function RepositorySourceNavigation({mode}:{mode:'clone'|'create'}){
 return <nav className="repository-source-navigation" aria-label="Repository source"><div className="repository-source-current" aria-current="page">{mode==='clone'?<Cloud size={18}/>:<Folder size={18}/>}<span>{mode==='clone'?'Clone with URL':'Local Only'}</span></div>{providers.map(([name,label])=><div key={name} aria-disabled="true" title="Provider repository browsing and creation are not implemented."><ProviderIcon name={name}/><span>{label}</span></div>)}</nav>;
}
