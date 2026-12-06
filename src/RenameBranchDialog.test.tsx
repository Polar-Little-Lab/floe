import {expect,test} from 'vitest';import {renderToStaticMarkup} from 'react-dom/server';import {RenameBranchDialog} from './RenameBranchDialog';
const props={name:'topic',busy:false,error:'',onChange:()=>{},onClose:()=>{},onSubmit:()=>{},existingNames:['main','feature/one','topic']};
test('existing refs and ref-directory collisions block rename before native approval',()=>{for(const value of ['main','main/child','feature']){const html=renderToStaticMarkup(<RenameBranchDialog {...props} value={value}/>);expect(html).toContain('already exists or conflicts');expect(html).toContain('class="primary" disabled=""');}});
test('unused sibling and case-sensitive names remain eligible for native validation',()=>{for(const value of ['feature/two','Main','topic/child']){const html=renderToStaticMarkup(<RenameBranchDialog {...props} value={value}/>);expect(html).not.toContain('already exists or conflicts');expect(html).toContain('class="primary">Rename branch');}});

test('rename cannot submit unchanged name or during operation and escapes untrusted text',()=>{
 const props={name:'topic',value:'topic',busy:false,error:'',onChange:()=>{},onClose:()=>{},onSubmit:()=>{}};
 expect(renderToStaticMarkup(<RenameBranchDialog {...props}/>)).toContain('disabled=""');
 const pending=renderToStaticMarkup(<RenameBranchDialog {...props} value="new" busy/>);
 expect(pending.match(/disabled=""/g)).toHaveLength(3);expect(pending).toContain('Renaming…');
 const html=renderToStaticMarkup(<RenameBranchDialog {...props} value="new" error="<bad>"/>);
 expect(html).toContain('role="alert"');expect(html).toContain('&lt;bad&gt;');expect(html).not.toContain('disabled=""');expect(html).toContain('autoCorrect="off"');expect(html).toContain('autoCapitalize="none"');expect(html).toContain('spellCheck="false"');
});

test('invalid reference names cannot submit',()=>{for(const value of ['bad name','topic..bad','a.lock','-option','feature//branch']){const html=renderToStaticMarkup(<RenameBranchDialog {...props} value={value}/>);expect(html).toContain('Enter a valid Git branch name');expect(html).toContain('class="primary" disabled=""');}});
