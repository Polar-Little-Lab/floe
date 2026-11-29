import type {ProviderAction,ProviderDetail,ProviderReceipt} from './providerActions';

/** Apply only fields acknowledged by a successful write; unrelated remote data needs refresh. */
export function providerConfirmedDetail(detail:ProviderDetail|null,action:ProviderAction,receipt:ProviderReceipt):ProviderDetail|null{
 if(!detail||!('number' in action)||detail.number!==action.number||receipt.number!==action.number)return detail;
 switch(action.kind){
  case 'updateIssue':case 'updatePull':return {...detail,title:action.title,body:action.body,state:action.state};
  case 'setItemState':return {...detail,state:action.state};
  case 'setMilestone':return {...detail,milestoneNumber:action.milestone,milestone:action.milestone===null?null:`#${action.milestone} (refresh for title)`};
  case 'setLabels':return {...detail,labels:[...action.labels]};
  case 'setAssignees':return {...detail,assignees:[...action.assignees]};
  case 'changeReviewers':return {...detail,reviewers:action.remove?action.expectedReviewers.filter(login=>!action.reviewers.some(value=>value.toLowerCase()===login.toLowerCase())):[...action.expectedReviewers,...action.reviewers]};
  case 'merge':return receipt.merged?{...detail,merged:true,state:'closed'}:detail;
  default:return detail;
 }
}
