import { describe, expect, it } from 'vitest';
import { createToken, readToken } from './token.ts';

const secret = 's'.repeat(40);
const signup = { email: 'jan@example.be', lang: 'nl' as const, region: 'flanders' as const };

describe('confirmation token', () => {
  it('carries the signup and can be read back before it expires', () => {
    const token = createToken(secret, signup, 2000);
    expect(readToken(secret, token, 1999)).toEqual(signup);
  });

  it('does not show the address', () => {
    const token = createToken(secret, signup, 2000);
    expect(Buffer.from(token, 'base64url').toString('latin1')).not.toContain('jan');
  });

  it('is different every time', () => {
    expect(createToken(secret, signup, 2000)).not.toBe(createToken(secret, signup, 2000));
  });

  it('is refused when expired, changed, made with another secret or not a token', () => {
    const token = createToken(secret, signup, 2000);
    expect(readToken(secret, token, 2000)).toBeUndefined();
    // One character changed in the middle (the last one may hold unused bits).
    const changed = `${token.slice(0, 20)}${token[20] === 'A' ? 'B' : 'A'}${token.slice(21)}`;
    expect(readToken(secret, changed, 1)).toBeUndefined();
    expect(readToken('t'.repeat(40), token, 1)).toBeUndefined();
    expect(readToken(secret, '', 1)).toBeUndefined();
    expect(readToken(secret, 'not-a-token', 1)).toBeUndefined();
  });
});
