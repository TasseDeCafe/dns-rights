import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.ts';
import { DevProvider } from './providers/dev.ts';
import type { MailingProvider } from './providers/types.ts';
import { RateLimiter } from './rate-limit.ts';

const ORIGIN = 'https://example.be';

function setup(provider: MailingProvider = new DevProvider()) {
  const app = createApp({ provider, siteOrigin: ORIGIN });
  const post = (fields: Record<string, string>, headers: Record<string, string> = {}) =>
    app.request('/api/subscribe', {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        origin: ORIGIN,
        'x-forwarded-for': '203.0.113.7',
        ...headers,
      },
      body: new URLSearchParams(fields),
    });
  return { app, post, provider };
}

const valid = { email: 'Jan@Example.be', lang: 'fr', consent: 'yes', region: 'brussels' };

describe('POST /api/subscribe', () => {
  it('asks the provider for a double opt-in and redirects to "check your inbox"', async () => {
    const provider = new DevProvider();
    const { post } = setup(provider);
    const res = await post(valid);
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/fr/signup/check-inbox/');
    expect(provider.outbox).toEqual([
      {
        email: 'jan@example.be',
        lang: 'fr',
        region: 'brussels',
        confirmedUrl: 'https://example.be/fr/signup/confirmed/',
      },
    ]);
  });

  it('rejects a missing consent box', async () => {
    const provider = new DevProvider();
    const { post } = setup(provider);
    const res = await post({ ...valid, consent: '' });
    expect(res.headers.get('location')).toBe('/fr/signup/error/consent/');
    expect(provider.outbox).toHaveLength(0);
  });

  it('rejects an invalid email address', async () => {
    const { post } = setup();
    const res = await post({ ...valid, email: 'not-an-email' });
    expect(res.headers.get('location')).toBe('/fr/signup/error/email/');
  });

  it('falls back to Dutch for an unknown language and drops an unknown region', async () => {
    const provider = new DevProvider();
    const { post } = setup(provider);
    const res = await post({ ...valid, lang: 'xx', region: 'mars' });
    expect(res.headers.get('location')).toBe('/nl/signup/check-inbox/');
    expect(provider.outbox[0]?.region).toBeUndefined();
  });

  it('pretends success but sends nothing when the honeypot is filled', async () => {
    const provider = new DevProvider();
    const { post } = setup(provider);
    const res = await post({ ...valid, website: 'http://spam' });
    expect(res.headers.get('location')).toBe('/fr/signup/check-inbox/');
    expect(provider.outbox).toHaveLength(0);
  });

  it('refuses posts from another origin', async () => {
    const { post } = setup();
    const res = await post(valid, { origin: 'https://evil.example' });
    expect(res.headers.get('location')).toBe('/fr/signup/error/origin/');
  });

  it('limits repeated signups for the same address', async () => {
    const { post } = setup();
    for (let i = 0; i < 3; i++) {
      const ok = await post(valid, { 'x-forwarded-for': `198.51.100.${i}` });
      expect(ok.headers.get('location')).toContain('check-inbox');
    }
    const res = await post(valid, { 'x-forwarded-for': '198.51.100.99' });
    expect(res.headers.get('location')).toBe('/fr/signup/error/rate/');
  });

  it('limits repeated signups from the same client', async () => {
    const { post } = setup();
    for (let i = 0; i < 5; i++) await post({ ...valid, email: `p${i}@example.be` });
    const res = await post({ ...valid, email: 'p6@example.be' });
    expect(res.headers.get('location')).toBe('/fr/signup/error/rate/');
  });

  it('shows a server error when the provider fails, without logging the address', async () => {
    const failing: MailingProvider = {
      name: 'failing',
      requestOptIn: () => Promise.reject(new Error('boom')),
    };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { post } = setup(failing);
    const res = await post(valid);
    expect(res.headers.get('location')).toBe('/fr/signup/error/server/');
    expect(JSON.stringify(log.mock.calls)).not.toContain('example.be');
    log.mockRestore();
  });

  it('rejects oversized bodies', async () => {
    const { post } = setup();
    const res = await post({ ...valid, email: `${'a'.repeat(5000)}@example.be` });
    expect(res.status).toBe(413);
  });
});

describe('RateLimiter', () => {
  it('resets after the window', () => {
    let now = 0;
    const limiter = new RateLimiter(1, 1000, () => now);
    expect(limiter.hit('k')).toBe(true);
    expect(limiter.hit('k')).toBe(false);
    now = 1000;
    expect(limiter.hit('k')).toBe(true);
  });
});
