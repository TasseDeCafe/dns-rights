import { z } from 'zod';
import raw from './signatures.json';

/**
 * Signature counts, updated by hand from the Chamber's platform (see README).
 * Validated at build time: a typo in signatures.json fails the build instead of
 * showing a wrong number.
 */
const count = z.number().int().nonnegative();
export const signaturesSchema = z.object({
  updated: z.iso.date(),
  total: count,
  regions: z.object({ flanders: count, wallonia: count, brussels: count }),
});

export type Signatures = z.infer<typeof signaturesSchema>;
export const signatures: Signatures = signaturesSchema.parse(raw);
