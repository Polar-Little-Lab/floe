import {expect,test} from 'vitest';
import {resolutionTextError,RESOLUTION_TEXT_LIMIT as limit} from './resolutionText';
test('accepts empty deletion content and exact ASCII byte limit',()=>{
 expect(resolutionTextError('')).toBeNull();
 expect(resolutionTextError('a'.repeat(limit))).toBeNull();
 expect(resolutionTextError('a'.repeat(limit+1))).toContain('UTF-8');
});
test('counts multibyte content using the native UTF-8 boundary',()=>{
 const fitting='한'.repeat(Math.floor(limit/3));
 expect(resolutionTextError(fitting)).toBeNull();
 expect(resolutionTextError(fitting+'한')).toContain('UTF-8');
 expect(resolutionTextError('😀'.repeat(limit/4))).toBeNull();
 expect(resolutionTextError('😀'.repeat(limit/4)+'a')).toContain('UTF-8');
});
test('rejects embedded NUL without rejecting ordinary newlines',()=>{
 expect(resolutionTextError('a\0b')).toContain('NUL');
 expect(resolutionTextError('a\nb\r\n')).toBeNull();
});
