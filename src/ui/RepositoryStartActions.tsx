import {Folder,HardDriveDownload,Plus} from '../OriginalIcons';
export type RepositoryStartMode='open'|'clone'|'create';
export function RepositoryStartActions({busy,onStart,openLabel='Open',createLabel='Create'}:{busy:boolean;onStart:(mode:RepositoryStartMode)=>void;openLabel?:string;createLabel?:string}){
 return <div className="repository-start-actions"><button type="button" disabled={busy} onClick={()=>onStart('open')}><Folder size={18}/>{openLabel}</button><button type="button" disabled={busy} onClick={()=>onStart('clone')}><HardDriveDownload size={18}/>Clone</button><button type="button" disabled={busy} onClick={()=>onStart('create')}><Plus size={18}/>{createLabel}</button></div>;
}
