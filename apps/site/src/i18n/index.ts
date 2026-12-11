import { LANGS, type Lang } from '@dns-rights/shared';
import { en } from './en.ts';
import { fr } from './fr.ts';
import { type Dict, nl } from './nl.ts';

export type { Dict };

export const dictionaries: Record<Lang, Dict> = { nl, fr, en };

export function t(lang: Lang): Dict {
  return dictionaries[lang];
}

/** Replaces {placeholders} in a dictionary string. Unknown placeholders throw. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Missing value for {${key}} in "${template}"`);
    return String(value);
  });
}

export function formatNumber(lang: Lang, n: number): string {
  return new Intl.NumberFormat(t(lang).meta.htmlLang).format(n);
}

export function formatDate(lang: Lang, isoDate: string): string {
  return new Intl.DateTimeFormat(t(lang).meta.htmlLang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Brussels',
  }).format(new Date(`${isoDate}T12:00:00Z`));
}

export function langPaths() {
  return LANGS.map((lang) => ({ params: { lang }, props: { lang } }));
}
