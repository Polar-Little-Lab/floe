import {expect,test} from 'vitest';
import {conflictingLocalBranch,validGitBranchName} from './gitBranchName';
test('branch preflight distinguishes exact/directory collisions from siblings and rename source',()=>{
 const names=['main','feature/one','topic'];
 expect(conflictingLocalBranch('main',names)).toBe('main');
 expect(conflictingLocalBranch('main/child',names)).toBe('main');
 expect(conflictingLocalBranch('feature',names)).toBe('feature/one');
 expect(conflictingLocalBranch('feature/two',names)).toBeUndefined();
 expect(conflictingLocalBranch('topic',names,'topic')).toBeUndefined();
 expect(conflictingLocalBranch('Main',names)).toBeUndefined();
});
test('shared name validation permits unicode and rejects invalid references',()=>{
 for(const name of ['main','feature/한글','release/v1'])expect(validGitBranchName(name)).toBe(true);
 for(const name of ['', 'bad name','a..b','a.lock','a/.hidden','a//b','-option','a@{b','a\\b'])expect(validGitBranchName(name)).toBe(false);
});
