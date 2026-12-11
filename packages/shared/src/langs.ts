/**
 * Languages the site is published in. The Chamber's platform has no English, so an
 * English reader's petition link falls back to the first language with an address
 * (see petition.ts). German follows once its dictionary exists.
 */
export const LANGS = ['nl', 'fr', 'en'] as const;
export type Lang = (typeof LANGS)[number];

/** Language used when nothing better is known (e.g. a malformed form post). */
export const FALLBACK_LANG: Lang = 'nl';

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}
