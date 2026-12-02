/** Save every requested draft before closing any session. Stop on the first failed close. */
export async function closeRepositoryTabs({tabs,requested,active,save,activate,close,onClosed}:{tabs:readonly {repoId:string}[];requested:readonly string[];active:string;save:(id:string)=>Promise<void>;activate:(id:string|null)=>Promise<void>;close:(id:string)=>Promise<void>;onClosed:(id:string)=>void}){
 const requestedIds=new Set(requested),ids=tabs.filter(tab=>requestedIds.has(tab.repoId)).map(tab=>tab.repoId);
 for(const id of ids)await save(id);
 if(ids.includes(active))await activate(tabs.find(tab=>!requestedIds.has(tab.repoId))?.repoId??null);
 for(const id of ids){await close(id);onClosed(id);}
}
