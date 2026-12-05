/** A single portable folder name, never a path or an expansion expression. */
export function repositoryFolderError(name:string):string|null {
 const value=name.trim();
 if(!value)return 'Enter a name for the new repository folder.';
 if(value.length>200||/[<>:"/\\|?*\x00-\x1f]/.test(value)||/[. ]$/.test(name)||value==='.'||value==='..')return 'Use a folder name without path separators, reserved characters, or trailing dots and spaces.';
 if(/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(value))return 'This folder name is reserved on Windows.';
 return null;
}
export function repositoryDestination(parent:string,name:string):string {
 const error=repositoryFolderError(name);if(error)throw new Error(error);
 if(!parent||parent.includes('\0'))throw new Error('Choose a parent folder first.');
 const separator=!parent.startsWith('/')&&parent.includes('\\')?'\\':'/';
 return parent.replace(/[\\/]+$/,'')+separator+name.trim();
}
export function suggestedRepositoryFolder(url:string):string {
 try{const parsed=new URL(url);if(parsed.protocol!=='https:')return '';const name=decodeURIComponent(parsed.pathname.replace(/\/+$/,'').split('/').pop()??'').replace(/\.git$/i,'');return repositoryFolderError(name)?'':name;}catch{return '';}
}
