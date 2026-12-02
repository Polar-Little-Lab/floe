import {ProviderIcon} from './ProviderIcon';
import {createContext,useContext} from 'react';
export const ProviderIntegrationNavigation=createContext<(()=>void)|undefined>(undefined);
const services=[
 {name:'GitHub',available:true},
 {name:'GitHub Enterprise Server',available:false},
 {name:'GitLab',available:false},
 {name:'GitLab Self-Managed',available:false},
 {name:'Bitbucket',available:false},
 {name:'Azure DevOps',available:false},
];
// Reference service order; visual assets retain vendor provenance.json entries.
export function ProviderServiceStrip(){const open=useContext(ProviderIntegrationNavigation);return <div className="provider-service-strip" role="group" aria-label="Hosting service">{services.map(service=><button key={service.name} type="button" aria-pressed={service.available} disabled={!service.available||!open} onClick={service.available?open:undefined} title={service.available?'Open GitHub integration settings':`${service.name} is not implemented yet`}><ProviderIcon name={service.name}/><span>{service.name}</span></button>)}</div>;}
