import {ChevronDown,Check,Users} from '../OriginalIcons';
import type {CommitIdentity} from '../commitIdentity';
import {PanelTools} from './PanelTools';
import {ProfileAvatar} from './ProfileAvatar';
import './profile-menu.css';
export function ProfileMenu({identity,onManage}:{identity:CommitIdentity|null;onManage:()=>void}){
 return <div className="profile-menu"><PanelTools label="Current profile" floating icon={<span className="profile-menu-trigger"><ProfileAvatar/>Default Profile<ChevronDown size={10}/></span>}><div className="profile-menu-content"><h3>Current profile</h3><div className="profile-menu-selected"><ProfileAvatar/><span>Default Profile</span><Check size={14}/></div><small>Commit signature</small><p>{identity?.name||'Not configured'}{identity?.email&&<><br/>{identity.email}</>}</p><button onClick={onManage}><Users size={16}/>Manage profiles</button></div></PanelTools></div>;
}
