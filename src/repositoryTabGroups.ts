export interface RepositoryTab {repoId:string;name:string;linkedWorktree?:boolean;worktreeGroup?:string}
export function repositoryTabGroups(tabs:RepositoryTab[]):RepositoryTab[][] {
 const groups:RepositoryTab[][]=[];
 const byCommon=new Map<string,RepositoryTab[]>();
 for(const tab of tabs){
  if(!tab.worktreeGroup){groups.push([tab]);continue;}
  let group=byCommon.get(tab.worktreeGroup);
  if(!group){group=[];groups.push(group);byCommon.set(tab.worktreeGroup,group);}
  group.push(tab);
 }
 // Keep group order stable, with the main checkout before its linked checkouts.
 return groups.map(group=>[...group].sort((a,b)=>Number(!!a.linkedWorktree)-Number(!!b.linkedWorktree)));
}
