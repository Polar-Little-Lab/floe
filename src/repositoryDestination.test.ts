import {expect,test} from 'vitest';
import {repositoryDestination,repositoryFolderError,suggestedRepositoryFolder} from './repositoryDestination';
test('destination selection retains native roots and Unicode folder names',()=>{
 expect(repositoryDestination('/','프로젝트')).toBe('/프로젝트');
 expect(repositoryDestination('C:\\','floe')).toBe('C:\\floe');
 expect(repositoryDestination('\\\\server\\share\\','floe')).toBe('\\\\server\\share\\floe');
});
test('destination names cannot traverse outside the chosen parent or use Windows devices',()=>{
 for(const name of ['..','../escape','a/b','a\\b','CON','nul.txt','LPT9','trailing.','trailing ','a\0b']){
  expect(repositoryFolderError(name),name).not.toBeNull();
  expect(()=>repositoryDestination('/tmp/parent',name)).toThrow();
 }
 expect(repositoryFolderError('console')).toBeNull();
});
test('clone folder suggestions decode safe HTTPS names and reject encoded separators',()=>{
 expect(suggestedRepositoryFolder('https://example.com/org/hello%20world.git')).toBe('hello world');
 expect(suggestedRepositoryFolder('https://example.com/org/a%2Fb.git')).toBe('');
 expect(suggestedRepositoryFolder('git@example.com:org/repo.git')).toBe('');
});
