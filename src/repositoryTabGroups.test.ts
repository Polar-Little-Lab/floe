import {expect,test} from 'vitest';
import {repositoryTabGroups} from './repositoryTabGroups';
test('groups by native common-directory identity, never by duplicate display name',()=>{
 const linked={repoId:'linked',name:'project',worktreeGroup:'shared',linkedWorktree:true};
 const other={repoId:'other',name:'project',worktreeGroup:'other'};
 const main={repoId:'main',name:'project',worktreeGroup:'shared',linkedWorktree:false};
 const tabs=[linked,other,main];
 expect(repositoryTabGroups(tabs)).toEqual([[main,linked],[other]]);
 expect(tabs).toEqual([linked,other,main]);
});
test('older snapshots without group metadata stay independent and linked-only groups retain order',()=>{
 const tabs=[{repoId:'a',name:'a'},{repoId:'b',name:'b'},{repoId:'w1',name:'one',worktreeGroup:'shared',linkedWorktree:true},{repoId:'w2',name:'two',worktreeGroup:'shared',linkedWorktree:true}];
 expect(repositoryTabGroups(tabs)).toEqual([[tabs[0]],[tabs[1]],[tabs[2],tabs[3]]]);
});
