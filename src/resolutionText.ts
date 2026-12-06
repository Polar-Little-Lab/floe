/** Matches the native whole-file resolution boundary (FILE_LIMIT). */
export const RESOLUTION_TEXT_LIMIT = 5 * 1024 * 1024;
export function resolutionTextError(text: string): string | null {
 if (text.includes('\0')) return 'Resolution text cannot contain NUL characters.';
 if (new TextEncoder().encode(text).byteLength > RESOLUTION_TEXT_LIMIT) return 'Resolution text exceeds the 5 MiB UTF-8 limit.';
 return null;
}
