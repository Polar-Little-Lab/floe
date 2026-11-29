/** Serializes departure requests without losing a native cancellation acknowledgement. */
export class PreferencesLeaveGate{
 private dirty=new Set<string>();
 private pending:{action:()=>void;cancel?:()=>void}|null=null;
 register(id:string,dirty:boolean){if(dirty)this.dirty.add(id);else this.dirty.delete(id);}
 request(action:()=>void,cancel?:()=>void):boolean{
  if(this.pending){cancel?.();return false;}
  if(!this.dirty.size){action();return false;}
  this.pending={action,cancel};return true;
 }
 discard(){const next=this.pending;this.pending=null;next?.action();}
 keep(){const next=this.pending;this.pending=null;next?.cancel?.();}
}
