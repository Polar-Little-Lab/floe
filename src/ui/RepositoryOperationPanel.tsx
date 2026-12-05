import type {ReactNode} from 'react';
import './repository-operation-panel.css';
/** Repository operations occupy the detail side, keeping graph context visible. */
export function RepositoryOperationPanel({label,className='',children}:{label:string;className?:string;children:ReactNode}){
 return <div className="repository-operation-layer"><section className={`modal merge-preview repository-operation-panel ${className}`} role="dialog" aria-modal="true" aria-label={label}>{children}</section></div>;
}
