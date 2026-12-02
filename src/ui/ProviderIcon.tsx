import {Columns3} from '../OriginalIcons';
const images:Record<string,string>={GitHub:'github.png','GitHub Enterprise Server':'github.png',GitLab:'gitlab-color.png','GitLab Self-Managed':'gitlab-color.png',Bitbucket:'bitbucket-color.png','Bitbucket Server':'bitbucket-color.png','Azure DevOps':'azuredevops-color.svg'};
/** Shared service marks from the checked-in, provenance-tracked reference assets. */
export function ProviderIcon({name}:{name:string}){
 const image=images[name];
 if(image)return <img className="provider-service-icon" data-monochrome={name==='GitHub'||name==='GitHub Enterprise Server'?true:undefined} src={`/vendor/gitkraken/src/images/${image}`} alt=""/>;
 if(name==='Trello')return <Columns3 size={18}/>;
 return <span className="provider-service-icon" aria-hidden="true">◆</span>;
}
