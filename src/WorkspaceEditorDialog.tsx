import {FilterSelect} from './ui/FilterSelect';
import './ui/workspace-editor.css';
import {WorkspaceIconPicker,type WorkspaceIconName} from './ui/WorkspaceIcon';
import {workspaceColors} from './namedWorkspaces';
import {RepositoryScopePicker} from './ui/RepositoryScopePicker';
import type {RepositorySuggestion} from './launchpadRepositoryScope';
export function WorkspaceEditorDialog({editing,name,description,color,icon,onIcon,onDescription,onColor,repositories,suggestions,disabled,busy,error,notice,onName,onRepositories,onAdd,onSave,onClear,onClose}:{editing:boolean;name:string;icon:WorkspaceIconName;onIcon:(value:WorkspaceIconName)=>void;description:string;color:number;onDescription:(value:string)=>void;onColor:(value:number)=>void;repositories:string;suggestions:RepositorySuggestion[];disabled:boolean;busy:boolean;error:string;notice:string;onName:(value:string)=>void;onRepositories:(value:string)=>void;onAdd:(repository:string)=>void;onSave:()=>void;onClear:()=>void;onClose:()=>void}){
 const title=editing?'Edit Workspace':'Create Workspace';
 return <div className="modal-backdrop workspace-editor-backdrop"><section className="modal workspace-editor-dialog" role="dialog" aria-modal="true" aria-label={title}>
  <header className="modal-header"><h2>{title}</h2><button data-modal-close disabled={busy} onClick={onClose} aria-label="Close workspace editor">×</button></header>
  <form onSubmit={event=>{event.preventDefault();if(!disabled)onSave();}}>
   <div className="workspace-identity-row"><WorkspaceIconPicker value={icon} disabled={disabled} onChange={onIcon}/><label>Workspace Name *<input autoFocus className="wide-input" aria-label="Workspace name" required maxLength={256} value={name} disabled={disabled} onChange={event=>onName(event.target.value)}/></label>
   <div className="workspace-color-field"><span>Color</span><FilterSelect label="Workspace color" placeholder="Choose color" value={String(color)} disabled={disabled} onChange={value=>onColor(Number(value))} options={workspaceColors.map((value,index)=>({value:String(index),label:`Graph color ${index+1}`,icon:<i className="workspace-color-swatch" style={{backgroundColor:value}} aria-hidden="true"/>}))}/></div></div>
   <label>Description<textarea className="wide-input" aria-label="Workspace description" placeholder="Describe the purpose of the workspace" rows={3} maxLength={4096} value={description} disabled={disabled} onChange={event=>onDescription(event.target.value)}/></label>
   <details className="workspace-repositories-editor" open={!editing||undefined}><summary>Repositories <small>{repositories.split(/\r?\n/).filter(line=>line.trim()).length}</small></summary><label><span className="workspace-field-hint">GitHub repositories, one owner/repository per line</span><textarea className="wide-input" aria-label="Workspace repositories" placeholder="owner/repository, one per line" rows={4} maxLength={20200} value={repositories} disabled={disabled} onChange={event=>onRepositories(event.target.value)}/></label>
   <RepositoryScopePicker suggestions={suggestions} label="Add current GitHub remote to workspace" placeholder="Add repository from current remotes…" disabled={disabled} onSelect={onAdd}/>
   </details><p className="history-base">Saved on this device. Closing keeps this draft until you leave Launchpad.</p>
   {notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}
   <footer className="setting-row"><button type="button" disabled={busy} onClick={onClear}>Clear workspace draft</button><span className="grow"/><button type="button" disabled={busy} onClick={onClose}>Close</button><button className="primary" type="submit" disabled={disabled||!name.trim()}>{busy?'Saving…':editing?'Save Changes':'Create Workspace'}</button></footer>
  </form>
 </section></div>;
}
