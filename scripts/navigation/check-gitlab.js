// In-memory responses only. Never contacts GitLab or native IPC.
async page=>{
 await page.goto('http://127.0.0.1:1421/scripts/navigation/gitlab.html');
 const button=name=>page.getByRole('button',{name,exact:true});
 await page.getByRole('textbox',{name:'GitLab project'}).fill('fixture/project');
 await button('Connect / Load').click();await button('!1 Fixture MR').click();
 await button('Load / Refresh discussions').click();await page.getByText('Retained discussion',{exact:true}).waitFor();
 await button('Load / Refresh discussions').click();await page.getByRole('alert').filter({hasText:'Existing results are retained'}).waitFor();
 await page.getByText('Retained discussion',{exact:true}).waitFor();
 await button('Load / Refresh discussions').click();
 if(await page.getByRole('alert').count())throw Error('Discussion retry left stale error');
 await button('Load changed files').click();await page.getByText('fixture.ts',{exact:true}).waitFor();
 await button('Load changed files').click();await page.getByRole('alert').waitFor();await page.getByText('fixture.ts',{exact:true}).waitFor();
 await button('Load changed files').click();if(await page.getByRole('alert').count())throw Error('File retry left stale error');
 await page.getByRole('textbox',{name:'New comment',exact:true}).fill('Keep my comment');
 await button('Send comment').click();await page.getByRole('alert').filter({hasText:'Fixture uncertain write'}).waitFor();
 if(await page.getByRole('textbox',{name:'New comment',exact:true}).inputValue()!=='Keep my comment')throw Error('Lost comment');
 if(!await button('Send comment').isDisabled())throw Error('Uncertain write can repeat');
 if(await page.evaluate(()=>document.body.dataset.writes)!=='1')throw Error('Repeated write');
 return {passed:3,checks:['discussion failure retains rows and retry recovers','diff failure retains rows and retry recovers','uncertain comment write retains draft and blocks repeat'],boundary:'In-memory browser fixture; not external GitLab acceptance'};
}
