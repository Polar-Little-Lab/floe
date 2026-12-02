import {useState} from 'react';
import {Cloud,X} from './OriginalIcons';
import {ProviderIcon} from './ui/ProviderIcon';
import {useSidebarPanelPosition} from './ui/useSidebarPanelPosition';
import './ui/remote-config.css';
export function RemoteConfigDialog({existing,busy,error,onClose,onSave}:{existing:string|null;busy:boolean;error:string;onClose:()=>void;onSave:(name:string,url:string,push:string|null)=>void}){
 const [name,setName]=useState(existing??'');const [url,setUrl]=useState('');const [push,setPush]=useState('');
 const position=useSidebarPanelPosition('[data-sidebar-section="REMOTE"]',560);
 return <div className="modal-backdrop remote-config-backdrop"><form className="modal remote-config-panel" style={position} role="dialog" aria-modal="true" aria-label={existing?'Edit remote endpoints':'Add remote'} onSubmit={e=>{e.preventDefault();if(!busy&&name.trim()&&url.trim())onSave(name.trim(),url.trim(),push.trim()||null);}}>
  <div className="modal-header"><h2>{existing?'Edit Remote':'Add Remote'}</h2><button type="button" disabled={busy} data-modal-close onClick={onClose} aria-label="Close remote settings"><X size={18}/></button></div>
  <div className="remote-source-tabs" role="group" aria-label="Remote source"><span className="selected" aria-current="true"><Cloud size={30}/><span>URL</span></span>{[['GitHub','GitHub.com'],['Bitbucket','Bitbucket.org'],['GitLab','GitLab.com']].map(([provider,label])=><span key={provider} aria-disabled="true" title="Hosted repository selection is not implemented; enter its URL instead."><ProviderIcon name={provider}/><span>{label}</span></span>)}</div>
  <div className="remote-config-fields">
   <label><span>Name</span><input autoFocus={!existing} className="wide-input" aria-label="Remote name" value={name} disabled={busy||!!existing} placeholder="origin" maxLength={200} spellCheck={false} onChange={e=>setName(e.target.value)}/></label>
   <label><span>URL</span><input autoFocus={!!existing} className="wide-input" aria-label="Remote fetch URL" value={url} disabled={busy} placeholder="https://host/owner/repository.git" maxLength={4096} autoCorrect="off" autoCapitalize="none" spellCheck={false} onChange={e=>setUrl(e.target.value)}/></label>
   <details className="remote-config-advanced"><summary>Separate push URL</summary><label><span>Push URL</span><input className="wide-input" aria-label="Remote push URL" value={push} disabled={busy} maxLength={4096} autoCorrect="off" autoCapitalize="none" spellCheck={false} onChange={e=>setPush(e.target.value)}/></label><p>Leave push URL empty to use the fetch URL.</p></details>
  </div>
  <p className="remote-config-note">Do not enter passwords or tokens. SSH usernames are supported.</p>
  {existing&&<p className="remote-config-note">Enter replacement endpoints. Saving replaces all existing fetch and push URLs for this remote; tracking refs and fetch rules are preserved.</p>}
  <details className="remote-config-help"><summary>About remote settings</summary><p>Only local configuration is saved. Use Fetch or Pull to download remote changes. Hosted repository selection is not implemented; use its URL.</p></details>
  {error&&<p role="alert" className="readonly-note">{error}</p>}
  <button className="primary" disabled={busy||!name.trim()||!url.trim()}>{busy?'Saving…':existing?'Save remote':'Add Remote'}</button>
 </form></div>;
}
