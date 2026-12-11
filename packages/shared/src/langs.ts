/**
 * Languages the site is published in. Dutch and French block the launch;
 * German and English follow (add them here once their dictionaries exist).
 */
export const LANGS = ['nl', 'fr'] as const;
export type Lang = (typeof LANGS)[number];

/** Language used when nothing better is known (e.g. a malformed form post). */
export const FALLBACK_LANG: Lang = 'nl';

export function isLang(value: unknown): value is Lang {
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value);
}
