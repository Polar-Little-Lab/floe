import type {RemoteInfo} from './types';
import {FilterSelect} from './ui/FilterSelect';
/** Suggestions only: custom lfs.url/.lfsconfig and SSH authentication are not inferred. */
export function LfsEndpointSuggestions({remotes,value,disabled,onChange}:{remotes:RemoteInfo[];value:string;disabled:boolean;onChange:(value:string)=>void}){
 const options:{value:string;label:string}[]=[];
 const seen=new Set<string>();
 for(const remote of remotes){
  for(const address of remote.fetchUrls){
   try{
    if(/[\s\[\]\\]/.test(address))continue;
    const url=new URL(address);
    if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)continue;
    const path=url.pathname.replace(/\/+$/,'');
    if(!path||path==='/')continue;
    url.pathname=`${path.endsWith('.git')?path:`${path}.git`}/info/lfs`;
    const endpoint=url.toString();if(seen.has(endpoint))continue;seen.add(endpoint);
    options.push({value:endpoint,label:`${remote.name} · ${endpoint}`});
   }catch{/* Unsupported remotes remain available through explicit endpoint entry. */}
  }
 }
 if(!options.length)return null;
 return <div className="setting-row"><FilterSelect label="Suggested LFS endpoint" placeholder="Choose HTTPS remote suggestion" value={value} options={options} disabled={disabled} searchable onChange={onChange}/><small>Suggested from the fetch URL. If this repository uses a custom LFS server, enter its URL instead.</small></div>;
}
