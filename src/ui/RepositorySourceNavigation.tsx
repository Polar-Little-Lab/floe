import {Folder,Cloud} from '../OriginalIcons';
/** Clone/initialize source rail; hosted repository creation/pickers are not implemented. */
export function RepositorySourceNavigation({mode}:{mode:'clone'|'create'}){
 return <nav className="repository-source-navigation" aria-label="Repository source"><div className="repository-source-current" aria-current="page">{mode==='clone'?<Cloud size={18}/>:<Folder size={18}/>}<span>{mode==='clone'?'Clone with URL':'Local Only'}</span></div></nav>;
}
