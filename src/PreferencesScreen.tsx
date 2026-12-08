import {focusWhenAvailable} from './focusTransition';
import {PreferenceIcon} from './ui/PreferenceIcon';
import {ProfileAvatar} from './ui/ProfileAvatar';
import {PreferencesDrafts,type PreferencesLeaveGuard} from './ui/PreferencesDrafts';
import {findPreferences,type PreferenceSearchResult} from './preferenceSearch';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ArrowLeft,Settings,Users,GitCommitHorizontal,Columns3,Keyboard,Bell,FileText,Terminal} from './OriginalIcons';
import {ScreenNavigation,WorkspaceScreen} from './ui/WorkspaceScreen';
export type PreferencesPage='general'|'profiles'|'ui'|'editor'|'shortcuts'|'notifications'|'commit'|'external'|'gitflow'|'integrations'|'lfs'|'signing'|'terminal';
type Page=PreferencesPage;
function PreferencePage({id,title,active,children}:{id:PreferencesPage;title:string;active:boolean;children:ReactNode}){
 const [visited,setVisited]=useState(active);
 useEffect(()=>{if(active)setVisited(true);},[active]);
 return <div data-preference-page={id} hidden={!active}>{id!=='integrations'&&<h2>{title}</h2>}{(active||visited)&&children}</div>;
}

const pages=[{id:'general',label:'General',icon:<Settings size={19}/>},{id:'profiles',label:'Profiles',icon:<Users size={19}/>},{id:'external',label:'External Tools',icon:<PreferenceIcon kind="external"/>},{id:'notifications',label:'Notifications',icon:<Bell size={19}/>},{id:'ui',label:'UI Customization',icon:<PreferenceIcon kind="appearance"/>},{id:'editor',label:'Editor',icon:<PreferenceIcon kind="editor"/>},{id:'shortcuts',label:'Keyboard Shortcuts',icon:<Keyboard size={19}/>} ] as const;
export function PreferencesScreen({initialPage='general',onClose,leaveGuard,general,profiles,appearance,editor,shortcuts,notifications,external,commit,gitflow,integrations,lfs,signing,repositoryName}:{initialPage?:PreferencesPage;leaveGuard?:PreferencesLeaveGuard;onClose:()=>void;general:ReactNode;profiles:ReactNode;appearance:ReactNode;editor:ReactNode;shortcuts:ReactNode;notifications?:ReactNode;external?:ReactNode;commit?:ReactNode;gitflow?:ReactNode;lfs?:ReactNode;signing?:ReactNode;integrations?:ReactNode;repositoryName?:string}){
 const [page,setPage]=useState<Page>(initialPage);
 const [query,setQuery]=useState('');
 const [searchOpen,setSearchOpen]=useState(false);
 const [searchDestination,setSearchDestination]=useState<PreferenceSearchResult|null>(null);
 const filterRef=useRef<HTMLButtonElement>(null);
 const contentRef=useRef<HTMLDivElement>(null);
 const availablePages:Partial<Record<PreferencesPage,boolean>>={commit:!!commit,gitflow:!!gitflow,lfs:!!lfs,signing:!!signing,integrations:!!integrations,notifications:!!notifications,external:!!external};
 const matches=findPreferences(query,!!commit).filter(item=>availablePages[item.page]!==false);
 const selectResult=(result:PreferenceSearchResult)=>{
  setPage(result.page);setQuery('');setSearchOpen(false);setSearchDestination(result);
 };
 // Resolve controls only after their page is mounted. Cancel pending focus when
 // navigating away or closing Preferences so a stale callback cannot steal it.
 useEffect(()=>{
  if(!searchDestination)return;
  if(searchDestination.page!==page){setSearchDestination(null);return;}
  const result=searchDestination;let openedProfile=false;let field:HTMLElement|null|undefined;
  return focusWhenAvailable(document.getElementById('root')!,()=>{
   const panel=contentRef.current?.querySelector<HTMLElement>(`[data-preference-page="${result.page}"]`);
   if(!panel||panel.hidden)return null;
   if(result.page==='profiles'){
    const input=Array.from(panel.querySelectorAll<HTMLInputElement>('input[aria-label]')).find(node=>node.getAttribute('aria-label')===result.label);
    if(input)return input;
    const edit=panel.querySelector<HTMLButtonElement>('[data-profile-open]');
    if(!openedProfile&&edit&&!edit.disabled){openedProfile=true;edit.click();}
    return null;
   }
   const control=Array.from(panel.querySelectorAll<HTMLElement>('[aria-label]')).find(node=>node.getAttribute('aria-label')===result.label);
   field=control?.closest<HTMLElement>('.settings-field')??control??Array.from(panel.querySelectorAll<HTMLElement>('.settings-field')).find(node=>node.querySelector('.settings-field-label')?.textContent===result.label);
   return control&&!control.matches(':disabled')?control:field?.querySelector<HTMLElement>('input:not(:disabled),select:not(:disabled),button:not(:disabled),textarea:not(:disabled)');
  },()=>{field?.scrollIntoView({block:'center'});setSearchDestination(null);});
 },[searchDestination,page]);
 const repositoryPages=[...(gitflow?[{id:'gitflow' as const,label:'Gitflow',icon:<Columns3 size={19}/>}]:[]),{id:'commit' as const,label:'Commit',icon:<GitCommitHorizontal size={19}/>},...(lfs?[{id:'lfs' as const,label:'LFS',icon:<FileText size={19}/>}]:[])];
 const visibleRepositoryPages=repositoryPages.filter(item=>item.label.toLowerCase().includes(query.toLowerCase()));
 // Only expose categories with connected settings surfaces.
 const navigationItems:{id:string;label:string;icon:ReactNode;disabled?:boolean;unavailableReason?:string}[]=[
  pages[0],pages[1],
  {id:'integrations',label:'Integrations',icon:<PreferenceIcon kind="integrations"/>,disabled:!integrations,unavailableReason:integrations?undefined:'Provider connection preferences are not available.'},
  pages[2],pages[3],pages[4],
  {id:'signing',label:'Commit Signing',icon:<PreferenceIcon kind="signing"/>,disabled:!signing,unavailableReason:signing?undefined:'Signing configuration is unavailable.'},
  pages[5],
  {id:'terminal',label:'In-App Terminal',icon:<Terminal size={19}/>},
  pages[6],
 ];
 const visiblePages=navigationItems.filter(item=>!item.disabled).filter(item=>item.label.toLowerCase().includes(query.toLowerCase()));
 const contents:Record<Page,ReactNode>={general,profiles,ui:appearance,editor,shortcuts,notifications,external,commit,gitflow,integrations,lfs,signing,terminal:<><p>Open Terminal from the repository toolbar or command palette to start an interactive shell in the repository folder.</p><p>Uses your login shell on macOS and the command processor on Windows. Supports interactive programs, keyboard input, resizing and scrollback. Close session terminates its shell. Refresh repository after Git commands to update the graph and files.</p></>};
 return <PreferencesDrafts onClose={onClose} leaveGuard={leaveGuard}>{(close,notice)=><WorkspaceScreen modal={false} label="설정" className="preferences-screen" onClose={close} sidebar={<><button className="preferences-exit" autoFocus data-modal-close aria-label="설정 닫기" onClick={close}><ArrowLeft size={20}/>Exit Preferences</button><p className="profile-caption">Current profile</p><button className="preferences-profile" onClick={()=>{setPage('profiles');setQuery('');}}><ProfileAvatar/>Default Profile</button><p className="profile-caption">Preferences</p><ScreenNavigation label="Preferences categories" vertical items={visiblePages} value={page} onChange={next=>{if(next==='terminal'||pages.some(item=>item.id===next)||(next==='integrations'&&integrations)||(next==='signing'&&signing))setPage(next as Page);}}/>{commit&&<><p className="profile-caption">Repo-Specific Preferences</p><p className="profile-caption">Repo: {repositoryName??'No repository'}</p><ScreenNavigation label="Repository preferences categories" vertical items={visibleRepositoryPages} value={page} onChange={setPage}/></>}{!matches.length&&!visiblePages.length&&(!commit||!visibleRepositoryPages.length)&&<p className="profile-caption">No matching preferences.</p>}</>}>
  {notice&&<p role="status">{notice}</p>}
  <div className="preferences-filter-bar"><button ref={filterRef} aria-label="Filter preferences" aria-expanded={searchOpen} aria-controls="preferences-filter-panel" onClick={()=>{setSearchOpen(!searchOpen);if(searchOpen)setQuery('');}}><PreferenceIcon kind="filter" size={20}/></button></div>
  {searchOpen&&<div id="preferences-filter-panel" className="preferences-filter-panel" onKeyDown={event=>{if(event.nativeEvent.isComposing)return;if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setSearchOpen(false);setQuery('');filterRef.current?.focus();}}}><input autoFocus className="preferences-search" aria-label="Search preferences" placeholder="Search preferences" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={event=>{if(event.nativeEvent.isComposing)return;if(event.key==='Enter'&&matches[0]){event.preventDefault();selectResult(matches[0]);}}}/>{query&&<button className="preferences-search-clear" onClick={()=>setQuery('')}>Clear search</button>}{matches.length>0&&<nav className="preference-search-results" aria-label="Matching settings">{matches.map(item=><button key={item.label} onClick={()=>selectResult(item)}><span>{item.label}</span><small>{item.page==='ui'?'UI Customization':item.page}</small></button>)}</nav>}</div>}
  <div className="preferences-pages" ref={contentRef}>{[...pages,{id:'terminal' as const,label:'In-App Terminal'},...(signing?[{id:'signing' as const,label:'Commit Signing'}]:[]),...(integrations?[{id:'integrations' as const,label:'Integrations'}]:[]),...(commit?repositoryPages:[])].map(item=><PreferencePage key={item.id} id={item.id} title={item.label} active={page===item.id}>{contents[item.id]}</PreferencePage>)}</div>
 </WorkspaceScreen>}</PreferencesDrafts>;
}
