import {createContext,useContext} from 'react';
export const ProviderIntegrationNavigation=createContext<(()=>void)|undefined>(undefined);
const services=[
 {name:'GitHub',image:'github-logo.png',available:true},
 {name:'GitHub Enterprise Server',image:'github-logo.png',available:false},
 {name:'GitLab',image:'gitlab-color.png',available:false},
 {name:'GitLab Self-Managed',image:'gitlab-color.png',available:false},
 {name:'Bitbucket',image:'bitbucket-color.png',available:false},
 {name:'Azure DevOps',image:'azuredevops-color.svg',available:false},
];
// Reference service order; visual assets retain vendor provenance.json entries.
export function ProviderServiceStrip(){const open=useContext(ProviderIntegrationNavigation);return <div className="provider-service-strip" role="group" aria-label="Hosting service">{services.map(service=><button key={service.name} type="button" aria-pressed={service.available} disabled={!service.available||!open} onClick={service.available?open:undefined} title={service.available?'Open GitHub integration settings':`${service.name} is not implemented yet`}><img src={`/vendor/gitkraken/src/images/${service.image}`} alt=""/><span>{service.name}</span>{!service.available&&<span className="provider-service-unavailable">Unavailable</span>}</button>)}</div>;}
