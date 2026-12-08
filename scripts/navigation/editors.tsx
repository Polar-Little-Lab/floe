import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MarkdownEditor} from '../../src/ui/MarkdownEditor';
import {SavedWorkspaceViews} from '../../src/SavedWorkspaceViews';
import type {SavedWorkspaceView} from '../../src/namedWorkspaces';
import {emptyTaskFilters} from '../../src/workspaceTaskFilters';
import {installModalFocus} from '../../src/modalFocus';
import '../../src/styles.css';
function Harness(){
 const [text,setText]=useState('hello'),[views,setViews]=useState<SavedWorkspaceView[]>([]),[fail,setFail]=useState(false);
 useEffect(()=>installModalFocus(document.getElementById('root')!),[]);
 return <><MarkdownEditor label="Draft" value={text} onChange={setText}/><label><input type="checkbox" checked={fail} onChange={e=>setFail(e.target.checked)}/>Fail save</label><SavedWorkspaceViews views={views} current={{query:'',kind:'all',filters:emptyTaskFilters}} disabled={false} onSave={async next=>{if(fail)throw Error('Fixture save failure');setViews(next);}} onApply={(_view,done)=>done?.()} onReload={async()=>{}}/></>;
}
createRoot(document.getElementById('root')!).render(<Harness/>);
