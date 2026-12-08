import type {ReactNode} from 'react';
import {Check} from '../OriginalIcons';
import './wip-controls.css';

/** Shared local-change controls for personal and workspace Launchpad groups. */
export function WipControls({showClean,onShowClean,disabled,onRefresh,children}:{showClean:boolean;onShowClean:(value:boolean)=>void;disabled:boolean;onRefresh:()=>void;children?:ReactNode}) {
 return <div className="wip-controls">
  {children}
  <label className="wip-clean-toggle">
   <input type="checkbox" checked={showClean} onChange={event=>onShowClean(event.target.checked)}/>
   <span className="wip-checkbox-mark" aria-hidden="true">{showClean&&<Check size={11}/>}</span>
   <span>Show clean repositories</span>
  </label>
  <button type="button" className="wip-refresh" disabled={disabled} onClick={onRefresh}>Refresh WIPs</button>
 </div>;
}
