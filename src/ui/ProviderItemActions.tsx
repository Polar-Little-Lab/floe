import type {ReactNode} from 'react';
import {ChevronDown} from '../OriginalIcons';
import {PanelTools} from './PanelTools';
export function ProviderItemActions({pull,disabled,onOpen,children}:{pull:boolean;disabled:boolean;onOpen:()=>void;children:ReactNode}){
 const label=pull?'Open Pull Request Panel':'Open Issue Panel';
 return <div className="provider-item-actions"><button className="provider-open-panel" disabled={disabled} title={label} aria-label={label} onClick={onOpen}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M3 3V1h12v12h-2M1 5h10v10H1Z"/></svg>{pull?'Open Pull Request':'Open Issue'}</button><PanelTools floating label={pull?'Pull request actions':'Issue actions'} icon={<ChevronDown size={12}/>}><div data-keep-tools-open>{children}</div></PanelTools></div>;
}
