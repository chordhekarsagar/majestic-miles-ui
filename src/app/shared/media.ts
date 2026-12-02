import { environment } from '../../environments/environment';

/** Resolves a Drive file id or full URL to something usable in <img>. */
export function imageUrl(ref?: string | null): string | null {
  if (!ref) return null;
  return ref.startsWith('http') ? ref : `${environment.apiUrl}/image/${ref}`;
}
