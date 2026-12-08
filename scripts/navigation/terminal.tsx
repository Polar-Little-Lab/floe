// Developer-only terminal navigation fixture: no native IPC or shell process.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {EmbeddedTerminal} from '../../src/EmbeddedTerminal';
import {api} from '../../src/api';
import '../../src/styles.css';
let finishOpen:((id:string)=>void)|undefined,opens=0,closes=0,failRead=false,failClose=false,shellExited=false;
api.terminalOpen=async()=>{opens++;return new Promise<string>(resolve=>{finishOpen=resolve;});};
api.terminalRead=async()=>{if(failRead){failRead=false;throw new Error('Fixture output read failed');}return {bytes:[],dropped:false,closed:shellExited};};
api.terminalWrite=async()=>{};api.terminalResize=async()=>{};
api.terminalClose=async()=>{closes++;if(failClose){failClose=false;throw new Error('Fixture session close failed');}};
function Fixture(){
 const [mounted,setMounted]=useState(false),[hidden,setHidden]=useState(false),[counts,setCounts]=useState('');
 return <><button onClick={()=>setMounted(true)}>Open terminal fixture</button><button onClick={()=>setHidden(value=>!value)}>Toggle workspace fixture</button><button onClick={()=>finishOpen?.('fixture-session')}>Finish terminal startup</button><button onClick={()=>setCounts(`${opens} opened / ${closes} close calls`)}>Inspect session counts</button><button onClick={()=>{failRead=true;}}>Fail next output read</button><button onClick={()=>{failClose=true;}}>Fail next session close</button><button onClick={()=>{shellExited=true;}}>Exit shell fixture</button><output>{counts}</output>{mounted&&<EmbeddedTerminal repoId="fixture" name="Fixture" hidden={hidden} onClose={()=>setMounted(false)} onRefresh={()=>{}}/>}</>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
