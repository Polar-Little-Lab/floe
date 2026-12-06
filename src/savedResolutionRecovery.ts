export interface SavedResolutionRecovery {retry:()=>Promise<void>}
/** Only reload the already saved result: never include the mutation in load. */
export async function reloadSavedResolution(load:()=>Promise<void>,setRecovery:(recovery:SavedResolutionRecovery|null)=>void):Promise<void>{
 const retry=async()=>{await load();setRecovery(null);};
 try{await retry();}catch(error){setRecovery({retry});throw error;}
}
