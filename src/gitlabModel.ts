export type GitLabKind='mergeRequests'|'issues';
export type GitLabAction={kind:'list';page:number}|{kind:'detail';iid:number}|{kind:'discussions'|'diffs';iid:number;page:number}|{kind:'create';title:string;description:string;source:string;target:string}|{kind:'update';iid:number;title:string;description:string;updated:string}|{kind:'comment';iid:number;body:string}|{kind:'state';iid:number;close:boolean;updated:string}|{kind:'approve';iid:number;sha:string}|{kind:'merge';iid:number;sha:string;squash:boolean};
export type GitLabItem={iid:number;title:string;description:string|null;state:string;updated_at:string;sha?:string;source_branch?:string;target_branch?:string;draft?:boolean;detailed_merge_status?:string;author?:{username:string};labels?:string[]};
export type GitLabDiscussion={id:string;notes:{id:number;body:string;author?:{username:string};resolvable?:boolean;resolved?:boolean;resolved_by?:{username:string};position?:{new_path:string;new_line:number|null};system?:boolean}[]};
export type GitLabDiff={old_path:string;new_path:string;diff:string;too_large?:boolean;collapsed?:boolean};
export type GitLabResponse={data:unknown;nextPage:number|null};
type JsonObject=Record<string,unknown>;
function object(value:unknown):JsonObject{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid GitLab response object');return value as JsonObject;}
function string(value:unknown):string{if(typeof value!=='string')throw Error('Invalid GitLab response text');return value;}
function optionalString(value:unknown){return value==null?undefined:string(value);}
function optionalBoolean(value:unknown){if(value==null)return undefined;if(typeof value!=='boolean')throw Error('Invalid GitLab response flag');return value;}
function identity(value:unknown){if(value==null)return undefined;return {username:string(object(value).username)};}
function positiveId(value:unknown):number{if(typeof value!=='number'||!Number.isSafeInteger(value)||value<1)throw Error('Invalid GitLab response ID');return value;}
function list(value:unknown):unknown[]{if(!Array.isArray(value))throw Error('Invalid GitLab response list');return value;}
export function gitlabItem(value:unknown):GitLabItem{
 const item=object(value);
 return {iid:positiveId(item.iid),title:string(item.title),description:item.description==null?null:string(item.description),state:string(item.state),updated_at:string(item.updated_at),sha:optionalString(item.sha),source_branch:optionalString(item.source_branch),target_branch:optionalString(item.target_branch),draft:optionalBoolean(item.draft),detailed_merge_status:optionalString(item.detailed_merge_status),author:identity(item.author),labels:item.labels==null?undefined:list(item.labels).map(string)};
}
export function gitlabDiscussions(value:unknown):GitLabDiscussion[]{
 return list(value).map(value=>{
  const thread=object(value);
  return {id:string(thread.id),notes:list(thread.notes).map(value=>{
   const note=object(value),position=note.position==null?undefined:object(note.position);
   return {id:positiveId(note.id),body:string(note.body),author:identity(note.author),resolvable:optionalBoolean(note.resolvable),resolved:optionalBoolean(note.resolved),resolved_by:identity(note.resolved_by),system:optionalBoolean(note.system),position:position?{new_path:string(position.new_path??position.old_path),new_line:position.new_line==null?null:positiveId(position.new_line)}:undefined};
  })};
 });
}
export function gitlabDiffs(value:unknown):GitLabDiff[]{
 return list(value).map(value=>{const diff=object(value);return {old_path:string(diff.old_path),new_path:string(diff.new_path),diff:string(diff.diff),too_large:optionalBoolean(diff.too_large),collapsed:optionalBoolean(diff.collapsed)};});
}
export function gitlabProject(value:string){return value.length<=1024&&value.split('/').length>=2&&value.split('/').every(p=>!!p&&p!=='.'&&p!=='..'&&/^[A-Za-z0-9_.-]+$/.test(p));}
