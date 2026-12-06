// Only presence tokens are retained here, never repository paths or draft text.
const unsaved=new Set<symbol>();
export function registerUnsavedResolution():()=>void {
 const token=Symbol('resolution');unsaved.add(token);
 return ()=>{unsaved.delete(token);};
}
export function hasUnsavedResolution():boolean{return unsaved.size>0;}
