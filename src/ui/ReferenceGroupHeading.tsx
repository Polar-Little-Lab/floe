import type {ReactNode} from 'react';
import {ChevronDown, ChevronRight} from '../OriginalIcons';

type ReferenceGroupHeadingProps = {
 label: string;
 icon: ReactNode;
 expanded: boolean;
 count?: number;
 busy?: boolean;
 disabled?: boolean;
 title?: string;
 onToggle: () => void;
 onOpen?: () => void;
 action?: ReactNode;
};

/** Shared heading for every repository sidebar section; actions keep feature-owned callbacks. */
export function ReferenceGroupHeading({label, icon, expanded, count, busy = false, disabled, title, onToggle, onOpen, action}: ReferenceGroupHeadingProps) {
 return <div className="reference-group-heading">
  <button className="side-group" aria-expanded={expanded} disabled={disabled} title={title} onClick={onToggle}>
   {expanded ? <ChevronDown size={13}/> : <ChevronRight size={13}/>}
   {icon}<strong>{label}</strong>{count !== undefined && <b>{count}</b>}
  </button>
  {action ?? (onOpen && <button aria-label={`Open ${label}`} title={`Open ${label}`} disabled={busy} onClick={onOpen}><ChevronRight size={15}/></button>)}
 </div>;
}
