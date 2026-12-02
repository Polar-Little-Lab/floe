/** Provider-reported state; unknown draft information is never presented as ready. */
export function ProviderItemStatus({pull,draft=false}:{pull:boolean;draft?:boolean|null}){
 const label=pull?(draft===true?'Draft pull request':draft===null?'Pull request · draft status unknown':'Open pull request'):'Open issue';
 return <span className={`provider-item-status ${draft===false?'open':'draft'}`} title={label} aria-label={label} role="img"><svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{pull?<><circle cx="4" cy="3" r="2"/><circle cx="4" cy="15" r="2"/><circle cx="12" cy="15" r="2"/><path d="M4 5v8m8 0V7c0-2-2-3-4-3m2-2L8 4l2 2"/>{draft===null&&<path d="M12 1v1"/>}</>:<><circle cx="8" cy="9" r="6"/><circle cx="8" cy="9" r="1" fill="currentColor" stroke="none"/></>}</svg></span>;
}
