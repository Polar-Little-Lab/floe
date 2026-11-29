/** Serializes departure requests without losing a native cancellation acknowledgement. */
export class PreferencesLeaveGate{
 private blocked=new Set<string>();
 get busy(){return this.blocked.size>0;}
 private dirty=new Set<string>();
 private pending:{action:()=>void;cancel?:()=>void}|null=null;
 register(id:string,dirty:boolean,busy=false){if(dirty)this.dirty.add(id);else this.dirty.delete(id);if(busy)this.blocked.add(id);else this.blocked.delete(id);}
 request(action:()=>void,cancel?:()=>void):boolean{
  if(this.busy){cancel?.();return false;}
  if(this.pending){cancel?.();return false;}
  if(!this.dirty.size){action();return false;}
  this.pending={action,cancel};return true;
 }
 discard(){if(this.busy){this.keep();return;}const next=this.pending;this.pending=null;next?.action();}
 keep(){const next=this.pending;this.pending=null;next?.cancel?.();}
}
