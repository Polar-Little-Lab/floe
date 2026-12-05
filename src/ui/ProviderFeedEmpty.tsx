import {ProviderServiceStrip} from './ProviderServiceStrip';

/** Shared Launchpad empty-state entry into existing integration preferences. */
export function ProviderFeedEmpty({kind,loaded,hasItems,hasMore=false,loading=false,failed=false}:{kind:'issues'|'pull requests';loaded:boolean;hasItems:boolean;hasMore?:boolean;loading?:boolean;failed?:boolean}){
 if(loading)return <><h3>Loading {kind}…</h3><p>Waiting for GitHub. The list will update when the request completes.</p></>;
 if(failed&&!loaded)return <><h3>Could not load {kind}</h3><p>Check the message above, then retry using Load {kind}.</p></>;
 const title=!loaded?`Your ${kind} appear here`:hasItems?`No matching ${kind}`:`No open ${kind}`;
 const description=!loaded?`Select a workspace or enter owner/repository above to load ${kind}.`:hasItems?'Change the filters to show loaded results.':hasMore?`No ${kind} in loaded pages. More pages are available.`:'Choose another repository or open integration settings.';
 return <><h3>{title}</h3><p>{description}</p>{!hasItems&&<ProviderServiceStrip/>}</>;
}
