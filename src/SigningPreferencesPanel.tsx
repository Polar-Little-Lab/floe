import {useRef,useState} from 'react';
import {api} from './api';
import {SettingsSection,SettingField} from './ui/WorkspaceScreen';
import {usePreferencesDraft} from './ui/PreferencesDrafts';
import {useInitialVisibleRead} from './useInitialVisibleRead';
export function SigningPreferencesPanel({available,busy,onRun}:{available:boolean;busy:boolean;onRun:(task:()=>Promise<void>)=>Promise<void>}){
 const [saved,setSaved]=useState<Awaited<ReturnType<typeof api.signingSettings>>|null>(null),[fingerprint,setFingerprint]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const active=useRef(false);const dirty=fingerprint!==(saved?.configuration?.fingerprint??'');const markSaved=usePreferencesDraft(dirty,pending);
 const perform=async(task:()=>Promise<void>)=>{if(busy||active.current)return;active.current=true;setPending(true);setError('');try{await onRun(task);}catch(e){setError(String(e));}finally{active.current=false;setPending(false);}};
 const load=()=>perform(async()=>{const result=await api.signingSettings();setSaved(result);if(!dirty)setFingerprint(result.configuration?.fingerprint??'');});
 useInitialVisibleRead(available,busy,load);
 const save=(clear:boolean)=>perform(async()=>{if(!saved)return;const next=await api.configureSigning(saved.revision,fingerprint.trim(),clear);if(!next){setMessage('Executable selection cancelled. Settings were not changed.');return;}setSaved(next);setFingerprint(next.configuration?.fingerprint??'');markSaved();setMessage(clear?'Signing configuration cleared.':'GPG executable and fingerprint saved.');});
 return <SettingsSection title="GPG"><SettingField label="GPG Program"><input aria-label="GPG Program" readOnly value={saved?.configuration?.program??''} placeholder="Choose installed GPG executable"/><button disabled={!available||busy||pending||!saved||!/^([a-fA-F0-9]{40}|[a-fA-F0-9]{64})$/.test(fingerprint.trim())} onClick={()=>void save(false)}>Browse and save</button></SettingField><SettingField label="Signing key fingerprint"><input aria-label="Signing key fingerprint" maxLength={64} value={fingerprint} disabled={!available||busy||pending} onChange={e=>setFingerprint(e.target.value)} placeholder="Full key fingerprint"/></SettingField><p>FLOE stores only the executable path, executable hash and public key fingerprint. GPG manages your secret key and native pinentry. No tools or keys are installed automatically.</p><p>Enable Sign this commit with GPG in Commit options to sign a commit or amend. Saving here does not enable automatic signing. Annotated tags offer Sign tag with GPG in the tag dialog.</p>
  <button disabled={!available||busy||pending} onClick={()=>void load()}>Reload saved configuration</button><button disabled={!available||busy||pending||!saved} onClick={()=>void save(true)}>Clear signing configuration</button>{dirty&&<button disabled={busy||pending} onClick={()=>{setFingerprint(saved?.configuration?.fingerprint??'');markSaved();}}>Discard fingerprint edit</button>}
  {saved?.warning&&<p role="alert">{saved.warning}</p>}{error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
 </SettingsSection>;
}
