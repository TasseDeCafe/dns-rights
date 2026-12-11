import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clientNetwork, createApp, isSharedAddress } from './app.ts';
import { DevProvider } from './providers/dev.ts';
import type { MailingProvider } from './providers/types.ts';
import { RateLimiter } from './rate-limit.ts';

const ORIGIN = 'https://example.be';

function setup(
  provider: MailingProvider = new DevProvider(),
  extra: Partial<Parameters<typeof createApp>[0]> = {},
) {
  const app = createApp({ provider, siteOrigin: ORIGIN, ...extra });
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

/** For fake providers in tests that only care about one method. */
const unused = {
  sendConfirmation: () => Promise.reject(new Error('not expected')),
  addContact: () => Promise.reject(new Error('not expected')),
};

// Every signup attempt logs one outcome line; keep the test output quiet and inspectable.
let info: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  info = vi.spyOn(console, 'info').mockImplementation(() => {});
});
afterEach(() => info.mockRestore());
const logged = () => info.mock.calls.map((call: unknown[]) => call.join(' '));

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

  it('counts IPv6 visitors per /64 network, not per address', async () => {
    const { post } = setup();
    for (let i = 0; i < 5; i++) {
      const ok = await post(
        { ...valid, email: `n${i}@example.be` },
        { 'x-forwarded-for': `2a02:a03f:1:2:${i}::1` },
      );
      expect(ok.headers.get('location'), `signup ${i}`).toContain('check-inbox');
    }
    const same = await post(
      { ...valid, email: 'n6@example.be' },
      { 'x-forwarded-for': '2a02:a03f:1:2:ffff::9' },
    );
    expect(same.headers.get('location')).toBe('/fr/signup/error/rate/');
    const other = await post(
      { ...valid, email: 'n7@example.be' },
      { 'x-forwarded-for': '2a02:a03f:1:3::1' },
    );
    expect(other.headers.get('location')).toContain('check-inbox');
  });
});

describe('POST /api/subscribe behind a proxy that hides visitor addresses', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  it('does not let visitors behind the Docker gateway share the per-client limit', async () => {
    const { post } = setup();
    for (let i = 0; i < 20; i++) {
      const ok = await post(
        { ...valid, email: `v${i}@example.be` },
        { 'x-forwarded-for': '172.18.0.1' },
      );
      expect(ok.headers.get('location'), `signup ${i}`).toContain('check-inbox');
    }
  });

  it('still limits the shared bucket', async () => {
    const { post } = setup(undefined, { sharedLimiter: new RateLimiter(2, 60_000) });
    for (let i = 0; i < 2; i++)
      await post({ ...valid, email: `s${i}@example.be` }, { 'x-forwarded-for': '172.18.0.1' });
    const res = await post(
      { ...valid, email: 's9@example.be' },
      { 'x-forwarded-for': '172.18.0.1' },
    );
    expect(res.headers.get('location')).toBe('/fr/signup/error/rate/');
  });

  it('warns once in the log, without the address', async () => {
    const { post } = setup();
    for (let i = 0; i < 3; i++)
      await post({ ...valid, email: `w${i}@example.be` }, { 'x-forwarded-for': '172.18.0.1' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(warn.mock.calls)).not.toContain('172.18');
  });
});

describe('POST /api/subscribe failures', () => {
  it('shows a server error when the provider fails, without logging the address', async () => {
    const failing: MailingProvider = {
      ...unused,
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

  it('logs one line per attempt with the outcome and language, never the address', async () => {
    const { post } = setup();
    await post(valid);
    await post({ ...valid, consent: '' });
    await post({ ...valid, website: 'https://spam.example' });
    expect(logged()).toEqual([
      expect.stringContaining('[dev-mail]'),
      '[subscribe] ok lang=fr',
      '[subscribe] consent lang=fr',
      '[subscribe] honeypot lang=fr',
    ]);
    expect(logged().join(' ')).not.toMatch(/jan@/i);
    expect(logged().join(' ')).not.toContain('203.0.113.7');
  });

  it('reports the mail as failing after two provider errors in a row, and recovers', async () => {
    let broken = true;
    const flaky: MailingProvider = {
      ...unused,
      name: 'flaky',
      requestOptIn: () => (broken ? Promise.reject(new Error('boom')) : Promise.resolve()),
    };
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { app, post } = setup(flaky);
    const mail = async () =>
      ((await (await app.request('/api/health')).json()) as { mail: string }).mail;

    expect(await mail()).toBe('ok');
    await post({ ...valid, email: 'a@example.be' });
    expect(await mail()).toBe('ok');
    await post({ ...valid, email: 'b@example.be' });
    expect(await mail()).toBe('failing');
    broken = false;
    await post({ ...valid, email: 'c@example.be' });
    expect(await mail()).toBe('ok');
    error.mockRestore();
  });

  it('rejects oversized bodies', async () => {
    const { post } = setup();
    const res = await post({ ...valid, email: `${'a'.repeat(5000)}@example.be` });
    expect(res.status).toBe(413);
  });
});

describe('our own confirmation email', () => {
  const confirm = {
    secret: 'x'.repeat(40),
    contactEmail: 'contact@example.be',
    ownerName: 'Test Owner',
  };
  const linkIn = (text: string) =>
    new URL(/https:\/\/example\.be\/api\/confirm\S+/.exec(text)?.[0] ?? '');

  it('sends a plain email with a direct link instead of asking the provider', async () => {
    const provider = new DevProvider();
    const { post } = setup(provider, { confirm });
    const res = await post(valid);
    expect(res.headers.get('location')).toBe('/fr/signup/check-inbox/');
    expect(provider.outbox).toHaveLength(0);
    expect(provider.mails).toHaveLength(1);
    const mail = provider.mails[0];
    expect(mail?.to).toBe('jan@example.be');
    expect(mail?.subject).toBe('Confirmez votre inscription à la pétition DNS');
    expect(mail?.text).toContain('Test Owner');
    // The link does not show the address, and nothing else in the email is a link elsewhere.
    const link = linkIn(mail?.text ?? '');
    expect(link.search).not.toContain('jan');
    // The formatted version has the same link as a button, and printed in full under it.
    const html = mail?.html ?? '';
    const escaped = link.href.replace(/&/g, '&amp;');
    expect(html).toContain(`<a href="${escaped}"`);
    expect(html).toContain('>Confirmer mon inscription</a>');
    expect(html).toContain(`<span style="word-break:break-all;">${escaped}</span>`);
    expect(
      html.match(/href="https?:\/\/[^"/]+/g)?.every((u) => u === 'href="https://example.be'),
    ).toBe(true);
    expect(
      (mail?.text ?? '').match(/https?:\/\/[^\s/]+/g)?.every((u) => u === 'https://example.be'),
    ).toBe(true);
  });

  it('adds the address to the list when the link is opened, and only then', async () => {
    const provider = new DevProvider();
    const { app, post } = setup(provider, { confirm });
    await post(valid);
    expect(provider.contacts).toHaveLength(0);
    const link = linkIn(provider.mails[0]?.text ?? '');

    const head = await app.request(link.pathname + link.search, { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(provider.contacts).toHaveLength(0);

    const res = await app.request(link.pathname + link.search);
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toBe('/fr/signup/confirmed/');
    expect(provider.contacts).toEqual([
      { email: 'jan@example.be', lang: 'fr', region: 'brussels' },
    ]);
    expect(logged().join(' ')).not.toMatch(/jan@/i);
  });

  it('refuses a changed or expired link', async () => {
    let time = 1_000_000;
    const provider = new DevProvider();
    const { app, post } = setup(provider, { confirm, now: () => time });
    await post(valid);
    const link = linkIn(provider.mails[0]?.text ?? '');

    // One character changed in the middle (the last ones may hold unused bits).
    const t = link.searchParams.get('t') ?? '';
    const tampered = `${t.slice(0, 20)}${t[20] === 'A' ? 'B' : 'A'}${t.slice(21)}`;
    const changed = await app.request(`${link.pathname}?lang=nl&t=${tampered}`);
    expect(changed.headers.get('location')).toBe('/nl/signup/error/link/');

    time += 8 * 24 * 60 * 60_000;
    const late = await app.request(link.pathname + link.search);
    expect(late.headers.get('location')).toBe('/fr/signup/error/link/');
    expect(provider.contacts).toHaveLength(0);
  });

  it("falls back to the provider's confirmation when our email cannot be sent", async () => {
    const dev = new DevProvider();
    const provider: MailingProvider = {
      name: 'half-broken',
      requestOptIn: (request) => dev.requestOptIn(request),
      sendConfirmation: () => Promise.reject(new Error('boom')),
      addContact: (contact) => dev.addContact(contact),
    };
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { app, post } = setup(provider, { confirm });
    const res = await post(valid);
    expect(res.headers.get('location')).toBe('/fr/signup/check-inbox/');
    expect(dev.outbox).toHaveLength(1);
    expect(JSON.stringify(error.mock.calls)).toContain('own confirmation');
    expect(JSON.stringify(error.mock.calls)).not.toMatch(/jan@/i);
    const health = (await (await app.request('/api/health')).json()) as { mail: string };
    expect(health.mail).toBe('ok');
    error.mockRestore();
  });

  it('shows the server error page when the list cannot be reached at confirmation', async () => {
    const dev = new DevProvider();
    const provider: MailingProvider = {
      name: 'list-down',
      requestOptIn: (request) => dev.requestOptIn(request),
      sendConfirmation: (mail) => dev.sendConfirmation(mail),
      addContact: () => Promise.reject(new Error('boom')),
    };
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { app, post } = setup(provider, { confirm });
    await post(valid);
    const link = linkIn(dev.mails[0]?.text ?? '');
    const res = await app.request(link.pathname + link.search);
    expect(res.headers.get('location')).toBe('/fr/signup/error/server/');
    error.mockRestore();
  });

  it('has no confirmation link when switched off', async () => {
    const { app } = setup();
    expect((await app.request('/api/confirm?t=abc')).status).toBe(404);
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

describe('clientNetwork', () => {
  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['2a02:a03f:1:2:3:4:5:6', '2a02:a03f:1:2::/64'],
    ['2A02:A03F:0001:0002::1', '2a02:a03f:1:2::/64'],
    ['2a02:a03f::1', '2a02:a03f:0:0::/64'],
    ['2a02:a03f:1:2::', '2a02:a03f:1:2::/64'],
    ['2001:db8:0:1:2:3:4:5', '2001:db8:0:1::/64'],
  ])('%s is counted as %s', (ip, network) => expect(clientNetwork(ip)).toBe(network));
});

describe('isSharedAddress', () => {
  it.each([
    '172.18.0.1',
    '10.0.0.5',
    '192.168.1.1',
    '127.0.0.1',
    '::ffff:172.18.0.1',
    '::1',
    'fd00::1',
    'fe80::1',
    'unknown',
  ])('%s is shared', (ip) => expect(isSharedAddress(ip)).toBe(true));
  it.each(['203.0.113.7', '172.32.0.1', '81.82.1.2', '2a02:a03f::1', '2001:db8::1'])(
    '%s is a visitor',
    (ip) => expect(isSharedAddress(ip)).toBe(false),
  );
});
