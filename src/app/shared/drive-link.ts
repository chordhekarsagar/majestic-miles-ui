/**
 * Turns whatever an admin pastes into a value for `cover_image`.
 * Accepts a Drive photo share link, a bare file id, or a direct https image URL.
 */
export function parsePhotoLink(input: string): { value: string; error?: string } {
  const text = (input || '').trim();
  if (!text) return { value: '' };
  if (/drive\.google\.com\/drive\/(u\/\d+\/)?folders\//.test(text)) {
    return { value: '', error: 'That is a folder link. Open the folder, then copy the link of a single photo.' };
  }
  if (/(drive|docs)\.google\.com/.test(text)) {
    const id = text.match(/\/d\/([\w-]{10,})/)?.[1] ?? text.match(/[?&]id=([\w-]{10,})/)?.[1];
    return id ? { value: id } : { value: '', error: 'Could not find a photo in that Drive link.' };
  }
  if (/^https:\/\/\S+$/.test(text) || /^[\w-]{10,}$/.test(text)) return { value: text };
  return { value: '', error: 'Paste the photo\'s "Copy link" from Google Drive.' };
}
