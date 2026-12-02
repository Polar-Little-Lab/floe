import {PanelTools} from './ui/PanelTools';
import './ui/pull-toolbar-menu.css';
import {useState,type ReactNode} from 'react';
import {ChevronDown} from './OriginalIcons';
export type PullToolbarMode='pull'|'fetchAll'|'ff'|'ffOnly'|'rebase';
const key='branchdesk.pull-toolbar-mode.v1';
export function usePullToolbarMode(){
 const [mode,setMode]=useState<PullToolbarMode>(()=>{try{const value=localStorage.getItem(key);return value==='fetchAll'||value==='ff'||value==='ffOnly'||value==='rebase'?value:'pull';}catch{return 'pull';}});
 const [warning,setWarning]=useState('');
 const save=(next:PullToolbarMode)=>{setMode(next);try{localStorage.setItem(key,next);setWarning('');}catch{setWarning('Toolbar choice applies to this session only.');}};
 return {mode,save,warning};
}
export function PullToolbarMenu({children,mode,onMode,disabled,warning}:{children:ReactNode;mode:PullToolbarMode;onMode:(mode:PullToolbarMode)=>void;disabled:boolean;warning:string}){
 return <div className="pull-toolbar-control">{children}<PanelTools label="Default pull or fetch operation" icon={<ChevronDown size={12}/>} closeOnChange><div className="pull-operation-options"><p>Select a default pull/fetch operation to execute when clicking this button.</p><div role="radiogroup" aria-label="Pull or fetch mode">{([{id:'fetchAll',label:'Fetch All'},{id:'ff',label:'Pull (fast-forward if possible)'},{id:'ffOnly',label:'Pull (fast-forward only)'},{id:'rebase',label:'Pull (rebase)'},{id:'pull',label:'Pull (repository settings)'}] as const).map(item=><label key={item.id}><input type="radio" aria-label={item.label} name="pull-toolbar-mode" checked={mode===item.id} disabled={disabled} onChange={()=>onMode(item.id)}/>{item.label}</label>)}</div><details className="pull-policy-help"><summary>About repository settings</summary><p>Repository settings uses the configured mode. Other choices override fast-forward/rebase policy for this Pull only. Git configuration is unchanged.</p></details>{warning&&<p role="status">{warning}</p>}</div></PanelTools></div>;
}
