// Developer-only UI checks; no repository IPC or filesystem mutations.
async page => {
 const url='http://127.0.0.1:1421/scripts/navigation/tabs.html';
 const button=name=>page.getByRole('button',{name,exact:true});
 const input=()=>page.getByRole('textbox',{name:'Unrelated input',exact:true});
 const finish=()=>button('Finish close fixture').evaluate(element=>element.click());
 const active=()=>page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='tab'&&document.activeElement?.textContent==='one');
 await page.goto(url);
 await button('Close repository two').click();await finish();await active();
 await page.reload();await input().focus();
 await button('Close repository two').evaluate(element=>element.click());await finish();await active();
 await page.reload();await button('Close repository two').click();await input().fill('keep focus');await finish();
 if(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))!=='Unrelated input')throw new Error('Completion stole focus from unrelated input');
 await page.reload();
 await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
 await button('Close repository two').evaluate(element=>element.click());await finish();await active();
 return {passed:4,checks:['active-tab close restores survivor','activation without prior button focus restores survivor','focus moved elsewhere during close is preserved','suspended animation frames do not block restoration'],boundary:'Component state fixture; native macOS exact tab focus remains pending.'};
}
