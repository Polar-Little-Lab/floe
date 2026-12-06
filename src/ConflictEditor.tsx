import {useResolutionDraftPresence} from './useResolutionDraftPresence';
import {resolutionTextError} from './resolutionText';
import {useEffect,useRef,useState} from 'react';
import {X} from './OriginalIcons';
import {PanelTools} from './ui/PanelTools';
import type {FileContent,ConflictVersion,MergeResolution} from './types';
import './ui/conflict-editor.css';
type Side='ancestor'|'ours'|'theirs';
type EditorConflict=Record<Side,(Omit<ConflictVersion,'oid'>&{oid?:string})|null>;
const labels:Record<Side,string>={ancestor:'Base',ours:'Current',theirs:'Incoming'};
/** Presents existing immutable conflict reads and existing whole-file draft writes. */
export function ConflictEditor({conflict,currentLabel,incomingLabel,value,busy,onRead,onSave,onClose,initialContents,readOnlyHint}:{conflict:EditorConflict;readOnlyHint?:string;initialContents?:Partial<Record<Side,FileContent>>;currentLabel:string;incomingLabel:string;value?:MergeResolution;busy:boolean;onRead?:(id:string,side:Side)=>Promise<FileContent|null>;onSave?:(resolution:MergeResolution)=>void;onClose:()=>void}){
 const [contents,setContents]=useState<Partial<Record<Side,FileContent>>>(initialContents??{});
 const [reading,setReading]=useState<Side|null>(null);const [error,setError]=useState('');
 const [text,setText]=useState(value?.kind==='text'?value.text:'');const [dirty,setDirty]=useState(false);const [confirmClose,setConfirmClose]=useState(false);const [base,setBase]=useState(false);
 useResolutionDraftPresence(dirty);
 const output=useRef<HTMLTextAreaElement>(null);
 const pendingSave=useRef<{before:MergeResolution|undefined;resolution:MergeResolution}|null>(null);
 useEffect(()=>{const pending=pendingSave.current;if(!pending||value===pending.before||!value)return;const matches=value.kind===pending.resolution.kind&&(value.kind!=='text'||pending.resolution.kind==='text'&&value.text===pending.resolution.text);if(matches){pendingSave.current=null;setDirty(false);setConfirmClose(false);setText(value.kind==='text'?value.text:'');}},[value]);
 useEffect(()=>{if(value?.kind==='text'&&value.text===text){setDirty(false);setConfirmClose(false);}},[value,text]);
 const mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 const savedText=value?.kind==='text'?value.text:value?.kind==='delete'?'':value?.kind==='ours'&&contents.ours?.state==='text'?contents.ours.text:value?.kind==='theirs'&&contents.theirs?.state==='text'?contents.theirs.text:undefined;
 const outputText=dirty?text:savedText??text;
 const textError=resolutionTextError(outputText);
 const path=(conflict.ours??conflict.theirs??conflict.ancestor)?.path??'Conflict';
 const blocked=busy||reading!==null;
 const read=async(side:Side)=>{const version=conflict[side];if(!version||blocked||!onRead)return;setReading(side);setError('');try{const content=await onRead(version.id,side);if(mounted.current){if(content)setContents(previous=>({...previous,[side]:content}));else setError('The version was not loaded. Try again after the current operation completes.');}}catch(error){if(mounted.current)setError(String(error));}finally{if(mounted.current)setReading(null);}};
 const close=()=>{if(blocked)return;if(dirty){setConfirmClose(true);return;}mounted.current=false;onClose();};
 const save=(resolution:MergeResolution)=>{if(!blocked&&onSave&&(resolution.kind!=='text'||!resolutionTextError(resolution.text))){pendingSave.current={before:value,resolution};onSave(resolution);}};
 const pane=(side:Side)=>{const version=conflict[side],content=contents[side];return <section className={`conflict-source conflict-${side}`} aria-label={`${labels[side]} conflict version`}><header><b aria-hidden="true">{side==='ours'?'A':side==='theirs'?'B':'O'}</b><span>{side==='ours'?currentLabel:side==='theirs'?incomingLabel:'Common ancestor'}</span>{version?.oid&&<code>{version.oid.slice(0,7)}</code>}<span className="grow"/>{onSave&&content?.state==='text'&&!content.truncated&&<button disabled={blocked} onClick={()=>{pendingSave.current=null;setText(content.text);setDirty(true);setConfirmClose(false);output.current?.focus();}}>Edit this version</button>}{version&&onRead&&<button disabled={blocked} onClick={()=>void read(side)}>{reading===side?'Loading…':content?'Reload':`Read ${labels[side]}`}</button>}</header><div className="conflict-source-code">{!version?<p>Absent</p>:!content?<p>Read this version to inspect its contents.</p>:content.state==='text'?<>{content.text.split('\n').map((line,index)=><div className="code-line" key={index}><span className="line-no">{index+1}</span><code>{line||' '}</code></div>)}{content.truncated&&<p role="status">Preview truncated. This is not the complete file.</p>}{!content.endsWithNewline&&content.text&&<p>No newline at end of file</p>}</>:<p role="status">{content.state==='binary'?'Binary content':content.state==='deleted'?'Deleted file':content.state==='tooLarge'?'File exceeds preview limit':'Unsupported text encoding'}</p>}</div></section>;};
 return <section className="conflict-editor" role="dialog" aria-modal="true" aria-label={`${onSave?'Resolve':'Inspect'} conflict: ${path}`}><header className="conflict-editor-heading"><strong>{path}</strong><span className="grow"/><PanelTools label="Conflict editor options"><button onClick={()=>setBase(!base)}>{base?'Hide':'Show'} common ancestor</button></PanelTools><button data-modal-close disabled={blocked} aria-label="Close conflict editor" onClick={close}><X size={19}/></button></header>
 {error&&<p role="alert" className="conflict-editor-error">{error}</p>}
 {confirmClose&&<div className="conflict-unsaved" role="alert"><span>Discard unsaved resolution text?</span><button onClick={()=>{setConfirmClose(false);output.current?.focus();}}>Keep editing</button><button onClick={()=>{mounted.current=false;onClose();}}>Discard text and close</button></div>}
 <div className={`conflict-sources ${base?'with-base':''}`}>{base&&pane('ancestor')}{pane('ours')}{pane('theirs')}</div>
 <section className="conflict-output" aria-label="Resolved output"><header><strong>{onSave?'Output':'Read-only inspection'}</strong><span>Saved resolution: {value?.kind??'Unresolved'}</span><span className="grow"/>{onSave&&<><button disabled={blocked||!conflict.ours} onClick={()=>save({kind:'ours'})}>Use current file</button><button disabled={blocked||!conflict.theirs} onClick={()=>save({kind:'theirs'})}>Use incoming file</button><PanelTools label="Output actions"><button disabled={blocked} onClick={()=>save({kind:'delete'})}>Delete file in result</button></PanelTools><button className="btn btn-success" disabled={blocked||(!dirty&&value?.kind!=='text')||!!textError} onClick={()=>save({kind:'text',text:outputText})}>Save edited resolution</button></>}</header>
 {textError&&<p role="alert">{textError}</p>}
 {!dirty&&(value?.kind==='ours'||value?.kind==='theirs')&&savedText===undefined&&<p role="status">Read the {value.kind==='ours'?'Current':'Incoming'} version to preview the saved whole-file choice.</p>}
 {onSave?<><textarea ref={output} aria-label="Resolved file content" spellCheck={false} value={outputText} disabled={blocked} onChange={event=>{pendingSave.current=null;setText(event.target.value);setDirty(true);setConfirmClose(false);}} placeholder="Enter the complete resolved file content…"/><footer>Whole-file resolution · Save stores a draft; Continue applies it to the repository.{dirty&&<span>Unsaved edits</span>}</footer></>:<p>{readOnlyHint??'Start conflict resolution in the merge/replay preview to save a result. These versions are read-only.'}</p>}
 </section></section>;
}
