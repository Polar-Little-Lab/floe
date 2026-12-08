// Pass this file to browser_run_code_unsafe.filename. Local fixtures only.
async page => {
 const base='http://127.0.0.1:1421/scripts/navigation/';
 const results=[];
 const button=name=>page.getByRole('button',{name,exact:true});
 const region=name=>page.getByRole('region',{name,exact:true});
 const dialog=name=>page.getByRole('dialog',{name,exact:true});
 const assert=(condition,message)=>{if(!condition)throw new Error(message);};
 const run=async(name,action)=>{await action();results.push(name);};
 const controls=async()=>{await page.goto(base+'harness.html');await button('Open controls fixture').click();};
 await run('nested busy Escape and Close Tab keep parent',async()=>{
  await page.goto(base+'harness.html');await button('Open detail fixture').click();await button('Start detail operation').click();
  await page.keyboard.press('Escape');await button('Close visible workspace fixture').click();
  assert(await region('Detail fixture').count()===1&&await region('Management fixture').count()===1,'Busy child dismissed');
  await button('Finish detail operation').click();await button('Close visible workspace fixture').click();
  assert(await region('Detail fixture').count()===0&&await region('Management fixture').count()===1,'Close Tab did not close only detail');
  await page.waitForFunction(()=>document.activeElement?.textContent==='Open detail fixture');
 });
 await run('modal close restores invoker but preserves a new destination',async()=>{
  await controls();await button('Close controls fixture').click();
  await page.waitForFunction(()=>document.activeElement?.textContent==='Open controls fixture');
  await button('Open controls fixture').click();await button('Go to destination fixture').click();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Destination input');
  await page.keyboard.type('destination');
  assert(await page.getByRole('textbox',{name:'Destination input',exact:true}).inputValue()==='destination','Destination lost keyboard input');
 });
 await run('dropdown Escape and adjacent Tab traversal',async()=>{
  await controls();await button('Fixture choice: Alpha').click();await page.keyboard.press('Tab');
  assert(await page.evaluate(()=>document.activeElement?.textContent)==='Fixture settings','Tab skipped next control');
  await button('Fixture choice: Alpha').click();await page.keyboard.press('Shift+Tab');
  assert(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))==='Fixture choice: Alpha','Shift+Tab skipped trigger');
  await page.keyboard.press('Escape');
  assert(await page.getByRole('listbox').count()===0&&await dialog('Controls fixture').count()===1,'Dropdown Escape closed dialog');
 });
 await run('popover composing Escape is ignored; ordinary Escape closes',async()=>{
  await button('Fixture settings').click();await button('Done').dispatchEvent('keydown',{key:'Escape',isComposing:true,bubbles:true});
  assert(await dialog('Fixture settings').count()===1,'Composing Escape closed popover');
  await page.keyboard.press('Escape');assert(await dialog('Fixture settings').count()===0&&await dialog('Controls fixture').count()===1,'Popover Escape closed parent');
 });
 await run('floating tools retain IME and restore focus',async()=>{
  await page.getByTitle('Fixture tools',{exact:true}).click();await button('Tool action').focus();
  await button('Tool action').dispatchEvent('keydown',{key:'Escape',isComposing:true,bubbles:true});
  assert(await page.locator('details.panel-tools').getAttribute('open')!==null,'Composing Escape closed tools');
  await page.keyboard.press('Escape');assert(await page.locator('details.panel-tools').getAttribute('open')===null,'Tools did not close');
  assert(await page.evaluate(()=>document.activeElement?.getAttribute('aria-label'))==='Fixture tools','Tools focus not restored');
 });
 await run('context menu is above workspace and closes alone',async()=>{
  await page.goto(base+'harness.html');await button('Open context fixture').click();
  assert(await page.evaluate(()=>Number(getComputedStyle(document.querySelector('.commit-context-backdrop')).zIndex)>Number(getComputedStyle(document.querySelector('.workspace-screen')).zIndex)),'Menu behind workspace');
  await page.getByRole('menuitem',{name:'Fixture menu action',exact:true}).click();
  assert(await dialog('Context fixture').count()===0&&await region('Management fixture').count()===1,'Menu action dismissed workspace');
 });
 await run('hidden terminal startup does not steal focus or restart session',async()=>{
  await page.goto(base+'terminal.html');await button('Open terminal fixture').click();await button('Toggle workspace fixture').click();await button('Finish terminal startup').click();
  assert(await page.evaluate(()=>!document.querySelector('.embedded-terminal').getClientRects().length&&document.querySelector('.embedded-terminal').inert&&document.activeElement?.textContent==='Finish terminal startup'),'Hidden terminal stole focus');
  await button('Toggle workspace fixture').click();assert(await page.evaluate(()=>!!document.activeElement?.closest('.embedded-terminal')),'Terminal focus not restored');
  await button('Inspect session counts').click();assert(await page.locator('output').innerText()==='1 opened / 0 close calls','Navigation restarted shell');
  await button('Close session').click();
 });
 await run('terminal output failure resumes same session',async()=>{
  await page.goto(base+'terminal.html');await button('Open terminal fixture').click();await button('Finish terminal startup').click();await button('Fail next output read').click();
  await button('Retry reading output').waitFor();await button('Retry reading output').click();await page.getByRole('alert').waitFor({state:'detached'});
  await button('Inspect session counts').click();assert(await page.locator('output').innerText()==='1 opened / 0 close calls','Read recovery restarted shell');await button('Close session').click();
 });
 await run('late startup is cleaned up once after close',async()=>{
  await page.goto(base+'terminal.html');await button('Open terminal fixture').click();await button('Close session').click();await button('Finish terminal startup').click();await button('Inspect session counts').click();
  assert(await page.locator('.embedded-terminal').count()===0&&await page.locator('output').innerText()==='1 opened / 1 close calls','Late session leaked or closed twice');
 });
 await run('close failure retains terminal and permits retry',async()=>{
  await page.goto(base+'terminal.html');await button('Open terminal fixture').click();await button('Finish terminal startup').click();await button('Fail next session close').click();await button('Close session').click();
  assert(await page.getByRole('alert').count()===1&&await button('Close session').isEnabled(),'Failed close lost pane or retry');
  await button('Close session').click();assert(await page.locator('.embedded-terminal').count()===0,'Second close failed');
 });
 await run('terminal accepts input only after startup and before shell exit',async()=>{
  await page.goto(base+'terminal.html');await button('Open terminal fixture').click();
  assert(await page.locator('.xterm-helper-textarea').evaluate(el=>el.readOnly),'Starting terminal accepts input');
  assert((await page.locator('.embedded-terminal header').innerText()).includes('Starting…'),'Missing startup status');
  await button('Finish terminal startup').click();assert(!await page.locator('.xterm-helper-textarea').evaluate(el=>el.readOnly),'Ready terminal rejects input');
  await button('Exit shell fixture').click();await page.locator('.embedded-terminal header').filter({hasText:'Exited'}).waitFor();
  assert(await page.locator('.xterm-helper-textarea').evaluate(el=>el.readOnly),'Exited shell accepts input');await button('Close session').click();
 });
 return {passed:results.length,checks:results,boundary:'Component fixtures; terminal IPC stubbed. No OS shell, external provider writes, or native package acceptance.'};
}
