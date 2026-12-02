import type {ReactNode} from 'react';
type Kind='integrations'|'ssh'|'external'|'editor'|'appearance'|'signing'|'filter';
const marks:Record<Kind,ReactNode>={
 integrations:<><path d="M8 2v5m8-5v5M5 7h14v3a7 7 0 0 1-6 7v5h-2v-5a7 7 0 0 1-6-7Z"/></>,
 ssh:<><path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z"/><path d="m7 11 3 3 7-7"/></>,
 external:<><path d="m14 5 5-3-1 5-4 3-7 10-4-3 9-9Z"/><path d="m3 3 4 1 1 3 13 13-2 2L6 9 3 7Z"/></>,
 editor:<><path d="m7 5-6 7 6 7m10-14 6 7-6 7M14 2l-4 20"/></>,
 appearance:<><path d="m10 13 9-11 3 3-10 10Z"/><path d="M10 14c-6-4-4 6-9 6 6 4 12 0 9-6Z"/></>,
 signing:<><path d="M3 2h10l4 4v5M3 2v20h14v-4M12 2v5h5m-9 9 10-9 4 4-10 9-5 1Z"/></>,
 filter:<path d="M2 3h20l-8 9v9l-4-3v-6Z"/>,
};
/** Category-specific symbols matching the shapes in the checked-in Preferences capture. */
export function PreferenceIcon({kind,size=19}:{kind:Kind;size?:number}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{marks[kind]}</svg>;}
