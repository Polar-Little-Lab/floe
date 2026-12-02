import {ProviderServiceStrip} from './ProviderServiceStrip';

/** Shared Launchpad empty-state entry into existing integration preferences. */
export function ProviderFeedEmpty({kind,loaded,hasItems,hasMore=false}:{kind:'issues'|'pull requests';loaded:boolean;hasItems:boolean;hasMore?:boolean}){
 const title=!loaded?`Your ${kind} appear here`:hasItems?`No matching ${kind}`:`No open ${kind}`;
 const description=!loaded?`Select a workspace or enter owner/repository above to load ${kind}.`:hasItems?'Change the filters to show loaded results.':hasMore?`No ${kind} in loaded pages. More pages are available.`:'Choose another repository or open integration settings.';
 return <><h3>{title}</h3><p>{description}</p>{!hasItems&&<ProviderServiceStrip/>}</>;
}
