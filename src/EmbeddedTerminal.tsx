import {useEffect,useRef,useState} from 'react';
import {Terminal} from '@xterm/xterm';
import {FitAddon} from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import {api} from './api';
import './ui/embedded-terminal.css';
export function EmbeddedTerminal({repoId,name,onClose,onRefresh}:{repoId:string;name:string;onClose:()=>void;onRefresh:()=>void}){
 const host=useRef<HTMLDivElement>(null),session=useRef<string|null>(null),terminal=useRef<Terminal|null>(null);
 const [error,setError]=useState(''),[closed,setClosed]=useState(false),[closing,setClosing]=useState(false);
 useEffect(()=>{let active=true,timer:ReturnType<typeof setTimeout>|undefined;const term=new Terminal({cursorBlink:true,scrollback:5000,fontSize:13,fontFamily:'Menlo, Consolas, monospace',theme:{background:'#1c1e23',foreground:'#d8dce3'},allowProposedApi:false});const fit=new FitAddon();terminal.current=term;term.loadAddon(fit);term.open(host.current!);fit.fit();
  let writes=Promise.resolve();
  const input=term.onData(data=>{const id=session.current;if(id)writes=writes.then(()=>api.terminalWrite(id,data)).catch(e=>{if(active)setError(String(e));});});
  const resized=term.onResize(({cols,rows})=>{if(session.current)void api.terminalResize(session.current,cols,rows).catch(e=>{if(active)setError(String(e));});});
  const observer=new ResizeObserver(()=>{if(active)fit.fit();});observer.observe(host.current!);
  async function poll(id:string){try{const out=await api.terminalRead(id);if(!active)return;if(out.dropped)term.writeln('\r\n[Output buffer exceeded; earlier output omitted]\r\n');if(out.bytes.length)await new Promise<void>(resolve=>term.write(new Uint8Array(out.bytes),resolve));if(out.closed){setClosed(true);term.writeln('\r\n[Shell exited]');return;}timer=setTimeout(()=>void poll(id),80);}catch(e){if(active)setError(String(e));}}
  void api.terminalOpen(repoId,term.cols,term.rows).then(id=>{if(!active){void api.terminalClose(id);return;}session.current=id;term.focus();void poll(id);}).catch(e=>{if(active)setError(String(e));});
  return()=>{active=false;clearTimeout(timer);observer.disconnect();input.dispose();resized.dispose();term.dispose();terminal.current=null;const id=session.current;session.current=null;if(id)void api.terminalClose(id).catch(()=>{});};
 },[repoId]);
 async function close(){setClosing(true);try{if(session.current)await api.terminalClose(session.current);session.current=null;onClose();onRefresh();}catch(e){setError(String(e));setClosing(false);}}
 return <section className="embedded-terminal" aria-label={`Terminal ${name}`} onKeyDown={e=>e.stopPropagation()}>
  <header><strong>Terminal</strong><span>{name}{closed?' · Exited':''}</span><button onClick={()=>terminal.current?.clear()}>Clear</button><button onClick={onRefresh}>Refresh repository</button><button disabled={closing} onClick={()=>void close()} title="Close terminal and terminate its shell">{closing?'Closing…':'Close session'}</button></header>
  {error&&<p role="alert">{error}</p>}<div className="embedded-terminal-host" ref={host}/>
 </section>;
}
