import {expect,test} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {CommitTreeDialog} from './CommitTreeDialog';
const noop=()=>{};
const props={listing:{oid:'abcdef123456',path:'',offset:0,total:1,nextOffset:null,truncated:false,entries:[{id:'f',name:'README.md',path:'README.md',kind:'file',oid:'blob'}]},content:null,busy:false,error:'',onSearch:noop,onSearchFile:noop,onBlame:noop,canBack:false,canForward:false,onNavigate:noop,onReadHistory:noop,onHistory:noop,onCloseHistory:noop,onCommit:noop,onPage:noop,onPath:noop,onFile:noop,onClose:noop};
test('inline browsing is a region with a checked toggle and retains file navigation',()=>{
 const html=renderToStaticMarkup(<CommitTreeDialog {...props} inline/>);
 expect(html).toContain('role="region"');expect(html).not.toContain('aria-modal');expect(html).not.toContain('modal-backdrop');expect(html).toContain('type="checkbox" checked=""');expect(html).toContain('Find files and navigate folders');expect(html).toContain('README.md');expect(html).toContain('Find file in entire commit');expect(html).toContain('Commit folder path');
});
test('separate browser entry points retain modal semantics',()=>{
 const html=renderToStaticMarkup(<CommitTreeDialog {...props}/>);
 expect(html).toContain('role="dialog" aria-modal="true"');expect(html).toContain('modal-backdrop');expect(html).toContain('Close commit files');expect(html).not.toContain('View all files');
});
test('whole-file mode retains the unified toolbar without duplicate folder navigation',()=>{
 const html=renderToStaticMarkup(<CommitTreeDialog {...props} inline wholeFiles={{entries:[],done:false,depthLimited:0}} onMoreFiles={noop} onWholeFile={noop}/>);
 expect(html).toContain('Whole commit file layout');expect(html.match(/View all files/g)).toHaveLength(1);expect(html).toContain('Find files and navigate folders');expect(html).toContain('Load more files');expect(html).not.toContain('Back to previous commit folder page');
});
