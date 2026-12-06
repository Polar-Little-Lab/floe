import {createContext,useContext} from 'react';
import {Folder,HardDriveDownload,Plus} from '../OriginalIcons';
export type RepositoryStartMode='open'|'clone'|'create';
export function RepositoryStartActions({busy,onStart,openLabel='Open',createLabel='Create'}:{busy:boolean;onStart:(mode:RepositoryStartMode)=>void;openLabel?:string;createLabel?:string}){
 return <div className="repository-start-actions"><button type="button" disabled={busy} onClick={()=>onStart('open')}><Folder size={18}/>{openLabel}</button><button type="button" disabled={busy} onClick={()=>onStart('clone')}><HardDriveDownload size={18}/>Clone</button><button type="button" disabled={busy} onClick={()=>onStart('create')}><Plus size={18}/>{createLabel}</button></div>;
}

export const RepositoryStartNavigation=createContext<((mode:RepositoryStartMode)=>void)|undefined>(undefined);
export function RepositoryLocateActions({disabled=false}:{disabled?:boolean}){
 const start=useContext(RepositoryStartNavigation);
 if(!start)return null;
 return <div className="repository-start-actions"><button type="button" disabled={disabled} onClick={()=>start('open')}><Folder size={18}/>Locate in filesystem</button><button type="button" disabled={disabled} onClick={()=>start('clone')}><HardDriveDownload size={18}/>Clone repository</button></div>;
}
