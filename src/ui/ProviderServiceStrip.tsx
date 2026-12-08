import {ProviderIcon} from './ProviderIcon';
import {createContext,useContext} from 'react';
export const ProviderIntegrationNavigation=createContext<((provider?:'GitHub'|'GitLab')=>void)|undefined>(undefined);
const services=['GitHub','GitLab'] as const;
// These are navigation actions, not a selected or authenticated provider state.
export function ProviderServiceStrip(){
 const open=useContext(ProviderIntegrationNavigation);
 if(!open)return null;
 return <div className="provider-service-strip" role="group" aria-label="Hosting service">{services.map(name=><button key={name} type="button" onClick={()=>open(name)} title={`Open ${name} integration settings`}><ProviderIcon name={name}/><span>{name}</span></button>)}</div>;
}
