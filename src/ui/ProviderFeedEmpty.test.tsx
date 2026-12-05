import {expect,it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {ProviderFeedEmpty} from './ProviderFeedEmpty';
it('shows pending and failed reads separately from an empty successful feed',()=>{
 const loading=renderToStaticMarkup(<ProviderFeedEmpty kind="pull requests" loaded={false} hasItems={false} loading/>);
 expect(loading).toContain('Loading');expect(loading).not.toContain('Hosting service');expect(loading).not.toContain('No open');
 const failed=renderToStaticMarkup(<ProviderFeedEmpty kind="issues" loaded={false} hasItems={false} failed/>);
 expect(failed).toContain('Could not load');expect(failed).not.toContain('Your issues appear here');
 const empty=renderToStaticMarkup(<ProviderFeedEmpty kind="issues" loaded hasItems={false}/>);
 expect(empty).toContain('No open issues');
});
