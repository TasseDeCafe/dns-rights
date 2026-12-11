/** Optional region a subscriber may give, matching the petition's regional quotas. */
export const REGIONS = ['flanders', 'wallonia', 'brussels', 'abroad'] as const;
export type Region = (typeof REGIONS)[number];

export function isRegion(value: unknown): value is Region {
  return typeof value === 'string' && (REGIONS as readonly string[]).includes(value);
}
