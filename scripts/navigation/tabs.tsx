// Developer-only state fixture: no native repository operations.
import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {RepositoryTabs} from '../../src/RepositoryTabs';
import '../../src/styles.css';
function Harness(){
 const [tabs,setTabs]=useState(['one','two','three']);
 const [active,setActive]=useState('two');
 const [busy,setBusy]=useState(false);
 const close=(id:string)=>{setBusy(true);setTabs(items=>items.filter(item=>item!==id));if(active===id)setActive(tabs.find(item=>item!==id)??'');};
 return <><RepositoryTabs tabs={tabs.map(repoId=>({repoId,name:repoId}))} active={active} busy={busy} onSelect={setActive} onClose={close}/><button onClick={()=>setBusy(false)}>Finish close fixture</button><input aria-label="Unrelated input"/></>;
}
createRoot(document.getElementById('root')!).render(<Harness/>);
