import type {SnoozeDuration} from '../taskSnoozes';
import {PanelTools} from './PanelTools';
import './task-quick-actions.css';
export function TaskPinIcon(){return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M5 2h6l-1 5 2 2v1H4V9l2-2-1-5ZM8 10v5"/></svg>;}
export function TaskQuickActions({pinned,snoozed=false,disabled,onPin,onSnooze}:{pinned:boolean;snoozed?:boolean;disabled:boolean;onPin:()=>void;onSnooze:(hours:SnoozeDuration|null)=>void}){
 return <div className={`task-quick-actions${pinned?' is-pinned':''}`}>
  <button className="task-pin" aria-label={pinned?'Unpin task':'Pin task'} title={pinned?'Unpin task':'Pin task'} aria-pressed={pinned} disabled={disabled} onClick={onPin}><TaskPinIcon/></button>
  <PanelTools floating label="Snooze task" icon={<span className="task-snooze-icon" aria-hidden="true">zᶻ</span>}>
   {snoozed&&<button disabled={disabled} onClick={()=>onSnooze(null)}>Unsnooze task</button>}<><button disabled={disabled} onClick={()=>onSnooze(1)}>Snooze for 1 hour</button><button disabled={disabled} onClick={()=>onSnooze(4)}>Snooze for 4 hours</button><button disabled={disabled} title="Tomorrow at 9:00 AM in your current local timezone" onClick={()=>onSnooze('tomorrow')}>Snooze until tomorrow at 9:00 AM</button></>
  </PanelTools>
 </div>;
}
