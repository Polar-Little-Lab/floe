import React from 'react';
import {createRoot} from 'react-dom/client';
import {api} from '../../src/api';
import {GitLabWorkspace} from '../../src/GitLabWorkspace';
const item={iid:1,title:'Fixture MR',description:'Body',state:'opened',updated_at:'now',sha:'fixture',source_branch:'feature',target_branch:'main'};
let discussionReads=0,fileReads=0,writes=0;
api.gitlabRequest=async (_project,_kind,action)=>{
 if(action.kind==='list')return {data:[item],nextPage:null};
 if(action.kind==='detail')return {data:item,nextPage:null};
 if(action.kind==='discussions')return {data:++discussionReads===2?[null]:[{id:'t',notes:[{id:1,body:'Retained discussion'}]}],nextPage:null};
 if(action.kind==='diffs')return {data:++fileReads===2?[null]:[{old_path:'fixture.ts',new_path:'fixture.ts',diff:''}],nextPage:null};
 document.body.dataset.writes=String(++writes);
 throw Error('Fixture uncertain write');
};
createRoot(document.getElementById('root')!).render(<GitLabWorkspace/>);
