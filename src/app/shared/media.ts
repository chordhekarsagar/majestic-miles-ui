import { environment } from '../../environments/environment';

/** Resolves a Drive file id or full URL to something usable in <img>. */
export function imageUrl(ref?: string | null): string | null {
  if (!ref) return null;
  return ref.startsWith('http') ? ref : `${environment.apiUrl}/image/${ref}`;
}

export const WHATSAPP_NUMBER = '918850623279';
export const whatsappLink = (text = 'Hi Majestic Miles, I would like to know more about your trips.') =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
