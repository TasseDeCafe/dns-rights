import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { isLang, isRegion, type Lang, type Region } from '@dns-rights/shared';

/**
 * The confirmation link carries the signup itself, encrypted, so the server stores
 * nothing between "form sent" and "link clicked". Only this server can read or make
 * a token (AES-256-GCM with a key derived from CONFIRM_SECRET), and it expires.
 */
export interface Signup {
  email: string;
  lang: Lang;
  region: Region | undefined;
}

const IV_BYTES = 12;
const TAG_BYTES = 16;

const keyOf = (secret: string) => createHash('sha256').update(secret).digest();

export function createToken(secret: string, signup: Signup, expiresAt: number): string {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', keyOf(secret), iv);
  const plain = JSON.stringify({ e: signup.email, l: signup.lang, r: signup.region, x: expiresAt });
  const body = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, body, cipher.getAuthTag()]).toString('base64url');
}

/** The signup in a token, or undefined when the token is forged, damaged or expired. */
export function readToken(secret: string, token: string, now: number): Signup | undefined {
  try {
    const raw = Buffer.from(token, 'base64url');
    if (raw.length <= IV_BYTES + TAG_BYTES) return undefined;
    const decipher = createDecipheriv('aes-256-gcm', keyOf(secret), raw.subarray(0, IV_BYTES));
    decipher.setAuthTag(raw.subarray(raw.length - TAG_BYTES));
    const plain = Buffer.concat([
      decipher.update(raw.subarray(IV_BYTES, raw.length - TAG_BYTES)),
      decipher.final(),
    ]).toString('utf8');
    const { e, l, r, x } = JSON.parse(plain) as Record<string, unknown>;
    if (typeof e !== 'string' || typeof l !== 'string' || !isLang(l)) return undefined;
    if (typeof x !== 'number' || x <= now) return undefined;
    return { email: e, lang: l, region: typeof r === 'string' && isRegion(r) ? r : undefined };
  } catch {
    return undefined;
  }
}
