// In-memory fixture only; no native or provider writes.
async page=>{
 await page.goto('http://127.0.0.1:1421/scripts/navigation/editors.html');
 await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
 const draft=page.getByRole('textbox',{name:'Draft',exact:true});
 await draft.evaluate(el=>{el.focus();el.setSelectionRange(0,5);});
 await page.getByRole('button',{name:'Bold: Draft',exact:true}).evaluate(el=>el.click());
 await page.waitForFunction(()=>{const e=document.querySelector('textarea');return e.value==='**hello**'&&document.activeElement===e&&e.selectionStart===2&&e.selectionEnd===7;});
 const button=name=>page.getByRole('button',{name,exact:true});
 const focus=name=>page.waitForFunction(name=>document.activeElement?.textContent?.trim()===name,name);
 await button('Save a View').evaluate(el=>el.click());
 await page.getByRole('textbox',{name:'Saved view name'}).fill('Fixture');
 await button('Create View').evaluate(el=>el.click());await focus('Save a View');
 await button('Manage saved view Fixture').evaluate(el=>el.click());
 await button('Remove View').evaluate(el=>el.click());
 await button('Confirm removal').evaluate(el=>el.click());await focus('Save a View');
 if(await button('Fixture').count())throw Error('Removed view remains visible');
 await page.getByRole('checkbox',{name:'Fail save'}).check();
 await button('Save a View').evaluate(el=>el.click());
 await page.getByRole('textbox',{name:'Saved view name'}).fill('Retry');
 await button('Create View').evaluate(el=>el.click());
 await page.getByRole('alert').filter({hasText:'Fixture save failure'}).waitFor();
 if(await page.getByRole('textbox',{name:'Saved view name'}).inputValue()!=='Retry')throw Error('Failure lost draft');
 await button('Cancel').evaluate(el=>el.click());await focus('Save a View');
 return {passed:4,checks:['format selection without animation frames','save restores opener','remove restores surviving create button','save failure preserves draft and cancel restores focus'],boundary:'Browser fixture, not macOS/Windows or provider persistence acceptance'};
}
