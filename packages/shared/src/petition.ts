import type { Lang } from './langs.ts';

/**
 * The Chamber's petitions platform answers on a Dutch and a French address.
 * German and English visitors get the same path with a `locale` parameter.
 */
export const PLATFORM_HOSTS: Partial<Record<Lang | 'de' | 'en', string>> = {
  nl: 'dekamer.mijnopinie.belgium.be',
  fr: 'lachambre.monopinion.belgium.be',
};

const KNOWN_HOSTS = new Set(Object.values(PLATFORM_HOSTS));

/**
 * Turns the configured PETITION_URL into the deep link for one language.
 * Returns null in pre-launch mode (no URL configured).
 * Only URLs on the Chamber's platform are rewritten; anything else is used as is.
 */
export function petitionUrlFor(petitionUrl: string | undefined, lang: Lang): string | null {
  const raw = petitionUrl?.trim();
  if (!raw) return null;
  const url = new URL(raw);
  if (!KNOWN_HOSTS.has(url.hostname)) return url.toString();
  const host = PLATFORM_HOSTS[lang];
  if (host) url.hostname = host;
  url.searchParams.set('locale', lang);
  return url.toString();
}

export type SiteMode = 'prelaunch' | 'live';

export function siteMode(petitionUrl: string | undefined): SiteMode {
  return petitionUrl?.trim() ? 'live' : 'prelaunch';
}
