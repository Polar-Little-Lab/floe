import {ProfileAvatar} from './ui/ProfileAvatar';
import {PanelTools} from './ui/PanelTools';
import {X} from './OriginalIcons';
import './ui/profile-settings.css';
import {DiscardDraftDialog} from './ui/DiscardDraftDialog';
import {usePreferencesDraft} from './ui/PreferencesDrafts';
import {useEffect,useRef,useState} from 'react';
import {api,native} from './api';
import type {CommitIdentity,IdentitySettings} from './commitIdentity';
export function IdentitySettingsPanel({onSaved}:{onSaved:(identity:CommitIdentity|null)=>void}){
 const [state,setState]=useState<IdentitySettings|null>(null);const [name,setName]=useState('');const [email,setEmail]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 const [initialLoading,setInitialLoading]=useState(native);
 const dirty=!!state&&(name!==(state.identity?.name??'')||email!==(state.identity?.email??''));
 const [editing,setEditing]=useState(false);
 const [confirm,setConfirm]=useState<'reload'|'clear'|'close'|null>(null);
 const working=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 usePreferencesDraft(dirty,busy||initialLoading);
 const apply=(s:IdentitySettings)=>{onSaved(s.identity);setState(s);setName(s.identity?.name??'');setEmail(s.identity?.email??'');};
 useEffect(()=>{if(!native)return;let active=true;api.identitySettings().then(s=>{if(active)apply(s);}).catch(e=>{if(active)setError(String(e));}).finally(()=>{if(active)setInitialLoading(false);});return()=>{active=false;};},[]);
 const save=async(identity:CommitIdentity|null)=>{if(!state||working.current)return;working.current=true;setBusy(true);setError('');setNotice('');try{const s=await api.saveIdentitySettings(state.revision,identity);if(!mounted.current)return;apply(s);setEditing(false);setNotice(identity?'Default identity saved.':'Default identity cleared.');}catch(e){if(mounted.current)setError(String(e));}finally{working.current=false;if(mounted.current)setBusy(false);}};
 const reload=async()=>{if(!native||working.current)return;working.current=true;setBusy(true);setError('');setNotice('');try{const next=await api.identitySettings();if(mounted.current){apply(next);setNotice('Saved identity reloaded.');}}catch(error){if(mounted.current)setError(String(error));}finally{working.current=false;if(mounted.current)setBusy(false);}};
 const closeEditor=()=>{if(busy)return;if(dirty)setConfirm('close');else setEditing(false);};
 return <section className="profile-settings" aria-label="Default commit identity">
 <p>FLOE uses the default profile's author identity when no identity is entered for an operation.</p><div className="profile-scope-note"><strong>My Profiles</strong><p>Stored on this device for this app; Git configuration is unchanged.</p></div>
 <table className="profile-settings-table"><thead><tr><th>Profile Name</th><th>Author Name</th><th>Author Email</th><th aria-label="Actions"/></tr></thead><tbody><tr className="current-profile"><td><ProfileAvatar/><span>Default Profile</span></td><td>{state?.identity?.name||'Not configured'}</td><td>{state?.identity?.email||'—'}</td><td><PanelTools label="Default Profile actions" floating><button data-profile-edit disabled={busy||initialLoading} onClick={()=>{setError('');setEditing(true);}}>Edit Profile</button><button disabled={!state||busy} onClick={()=>dirty?setConfirm('clear'):void save(null)}>Clear saved identity</button><button disabled={!native||busy||initialLoading} onClick={()=>dirty?setConfirm('reload'):void reload()}>Reload identity</button></PanelTools></td></tr></tbody></table>
 {!native&&<p>Available in the desktop app. Open Edit Profile to view the author fields.</p>}{initialLoading&&<p role="status">Loading saved identity…</p>}{state?.warning&&<p role="status">{state.warning}</p>}{!editing&&error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <button data-profile-open className="profile-edit-shortcut" disabled={busy||initialLoading} onClick={()=>{setError('');setEditing(true);}}>Edit Profile</button>
 {editing&&<div className="modal-backdrop profile-editor-backdrop"><section className="modal profile-editor" role="dialog" aria-modal="true" aria-label="Edit Profile"><div className="modal-header"><h2>Edit Profile</h2><button data-modal-close disabled={busy} aria-label="Close profile editor" onClick={closeEditor}><X size={18}/></button></div><div className="profile-editor-identity"><ProfileAvatar/><label>Profile Name<input value="Default Profile" readOnly title="Only the default profile is currently supported"/></label></div><label>Author Name<input autoFocus className="wide-input" aria-label="Default author name" value={name} disabled={!state||busy} maxLength={256} onChange={e=>setName(e.target.value)}/></label><label>Author Email<input className="wide-input" aria-label="Default author email" value={email} disabled={!state||busy} maxLength={256} spellCheck={false} onChange={e=>setEmail(e.target.value)}/></label>{!native&&<p>Available in the desktop app.</p>}{error&&<p role="alert">{error}</p>}<footer><button disabled={busy} onClick={closeEditor}>Cancel</button><button className="btn btn-success" disabled={!state||busy||!name.trim()||!email.includes('@')} onClick={()=>void save({name:name.trim(),email:email.trim()})}>{busy?'Saving…':'Save Changes'}</button></footer></section></div>}
 {confirm&&<DiscardDraftDialog title={confirm==='reload'?'Discard identity edits and reload?':confirm==='close'?'Discard identity edits?':'Discard identity edits and clear saved identity?'} description={confirm==='reload'?'Reload the saved author name and email. If loading fails, your current input is retained.':confirm==='close'?'Your saved profile identity will stay unchanged.':'Clear the app default identity and discard these edits. Repository identities and Git configuration stay unchanged.'} onCancel={()=>setConfirm(null)} onDiscard={()=>{const action=confirm;setConfirm(null);if(action==='reload')void reload();else if(action==='close'){setName(state?.identity?.name??'');setEmail(state?.identity?.email??'');setEditing(false);}else void save(null);}}/>}
 </section>;
}
