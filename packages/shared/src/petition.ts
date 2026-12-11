import { LANGS, type Lang } from './langs.ts';

/**
 * The petition's address on the Chamber's platform, one per language. The platform
 * (petitions.lachambre.be) puts the translated title in the address, e.g.
 *   /fr/petitions/<titre-en-francais>  and  /nl/petitie/<titel-in-het-nederlands>
 * so the Dutch link cannot be derived from the French one.
 */
export type PetitionUrls = Partial<Record<Lang, string | undefined>>;

const clean = (url: string | undefined) => url?.trim() || undefined;

/**
 * The link for one language. A language without its own address falls back to
 * another language's, so setting a single address already switches the whole site.
 * Returns null in pre-launch mode (no address configured).
 */
export function petitionUrlFor(urls: PetitionUrls, lang: Lang): string | null {
  const own = clean(urls[lang]);
  if (own) return new URL(own).toString();
  for (const other of LANGS) {
    const url = clean(urls[other]);
    if (url) return new URL(url).toString();
  }
  return null;
}

export type SiteMode = 'prelaunch' | 'live';

export function siteMode(urls: PetitionUrls): SiteMode {
  return LANGS.some((lang) => clean(urls[lang])) ? 'live' : 'prelaunch';
}
