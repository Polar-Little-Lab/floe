// Developer-only browser fixture. Not imported by the application entry point.
import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {WorkspaceScreen} from '../../src/ui/WorkspaceScreen';
import {FilterSelect} from '../../src/ui/FilterSelect';
import {SettingsPopover} from '../../src/ui/SettingsPopover';
import {CommitContextMenu} from '../../src/CommitContextMenu';
import {PanelTools} from '../../src/ui/PanelTools';
import {InlineBranchForm} from '../../src/ui/InlineBranchForm';
import {OpenRepositoryDialog} from '../../src/OpenRepositoryDialog';
import {installModalFocus,closeActiveWorkspace} from '../../src/modalFocus';
import '../../src/styles.css';
function Harness(){
 const [contextOpen,setContextOpen]=useState(false);
 const [destination,setDestination]=useState(false);
 const [detailBusy,setDetailBusy]=useState(false);
 const [open,setOpen]=useState(true),[detail,setDetail]=useState(false),[modal,setModal]=useState<'repository'|'controls'|'branch'|null>(null),[path,setPath]=useState(''),[value,setValue]=useState('a');
 useEffect(()=>installModalFocus(document.getElementById('root')!),[]);
 return <><button onClick={()=>setOpen(true)}>Open management fixture</button>{destination&&<input autoFocus aria-label="Destination input"/>}{open&&<WorkspaceScreen label="Management fixture" title="Management fixture" modal={false} onClose={()=>setOpen(false)}>
 <button onClick={()=>setContextOpen(true)}>Open context fixture</button><button onClick={()=>setModal('repository')}>Browse fixture</button><button onClick={()=>setDetail(true)}>Open detail fixture</button><button onClick={()=>setModal('controls')}>Open controls fixture</button><button onClick={()=>setModal('branch')}>Open branch fixture</button>
 {detail&&<WorkspaceScreen label="Detail fixture" title="Detail fixture" busy={detailBusy} modal={false} onClose={()=>setDetail(false)}><button>Detail focus</button><button onClick={()=>closeActiveWorkspace(document.getElementById('root')!)}>Close visible workspace fixture</button><button onClick={()=>setDetailBusy(value=>!value)}>{detailBusy?'Finish detail operation':'Start detail operation'}</button></WorkspaceScreen>}
 </WorkspaceScreen>}
 {contextOpen&&<CommitContextMenu title="Context fixture" label="Context fixture" x={100} y={100} onClose={()=>setContextOpen(false)} items={[{label:'Fixture menu action',action:()=>{}}]}/>}
 {modal==='branch'&&<InlineBranchForm target={null} name={path} onName={setPath} busy={false} enabled error="" onSubmit={event=>event.preventDefault()} onClose={()=>setModal(null)}/>}
 {modal==='repository'&&<OpenRepositoryDialog path={path} onPath={setPath} busy={false} error="" onClose={()=>setModal(null)} onBrowse={()=>{}} onOpen={()=>{}}/>}
 {modal==='controls'&&<div className="modal-backdrop"><section className="modal" role="dialog" aria-modal="true" aria-label="Controls fixture">
 <button data-modal-close onClick={()=>setModal(null)}>Close controls fixture</button>
 <button onClick={()=>{setModal(null);setOpen(false);setDestination(true);}}>Go to destination fixture</button>
 <FilterSelect label="Fixture choice" value={value} options={[{value:'a',label:'Alpha'},{value:'b',label:'Beta'}]} placeholder="Choose" onChange={setValue}/>
 <SettingsPopover label="Fixture settings">{close=><button onClick={close}>Done</button>}</SettingsPopover>
 <PanelTools label="Fixture tools" floating><button>Tool action</button></PanelTools>
 </section></div>}</>;
}
createRoot(document.getElementById('root')!).render(<Harness/>);
