/** Day Cloudflare stops answering 1.1.1.1 queries from Belgium (fact: cf-cutoff). */
export const CUTOFF_DATE = '2027-01-02';

/** Signatures needed for the right to be heard (fact: law-threshold). */
export const THRESHOLDS = {
  total: 25_000,
  flanders: 14_500,
  wallonia: 8_000,
  brussels: 2_500,
} as const;

const BRUSSELS_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Brussels',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Calendar date (YYYY-MM-DD) in Belgium at the given instant. */
export function brusselsDate(now: Date): string {
  return BRUSSELS_DAY.format(now);
}

/**
 * Whole calendar days from today (in Belgium) until `isoDate`.
 * 0 on the day itself, negative afterwards.
 */
export function daysUntil(isoDate: string, now: Date = new Date()): number {
  const today = Date.parse(`${brusselsDate(now)}T00:00:00Z`);
  const target = Date.parse(`${isoDate}T00:00:00Z`);
  return Math.round((target - today) / 86_400_000);
}
