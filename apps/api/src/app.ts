import {
  SIGNUP_FIELDS as F,
  FALLBACK_LANG,
  isLang,
  isRegion,
  type Lang,
  type SignupError,
  signupPaths,
} from '@dns-rights/shared';
import { type Context, Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { DevProvider } from './providers/dev.ts';
import type { MailingProvider } from './providers/types.ts';
import { RateLimiter } from './rate-limit.ts';

export interface AppDeps {
  provider: MailingProvider;
  /** Public origin of the site, without trailing slash. */
  siteOrigin: string;
  /** Per-client limit: a handful of signups per 10 minutes. */
  ipLimiter?: RateLimiter;
  /** Per-address limit, so nobody can flood someone's inbox with confirmations. */
  emailLimiter?: RateLimiter;
  devOutbox?: boolean;
}

// Deliberately simple: one @, no spaces, a dot in the domain. The confirmation email
// is the real validation.
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

/**
 * The client address as seen by Caddy, which sets X-Forwarded-For to the address it
 * received the connection from. The last entry is the one Caddy added.
 */
function clientKey(c: Context): string {
  const xff = c.req.header('x-forwarded-for');
  return xff?.split(',').at(-1)?.trim() || 'unknown';
}

function sameOrigin(c: Context, siteOrigin: string): boolean {
  const origin = c.req.header('origin');
  // Browsers send Origin on POST; old ones may not. Absent is allowed, foreign is not.
  return !origin || origin === 'null' || origin === siteOrigin;
}

export function createApp(deps: AppDeps): Hono {
  const ipLimiter = deps.ipLimiter ?? new RateLimiter(5, 10 * 60_000);
  const emailLimiter = deps.emailLimiter ?? new RateLimiter(3, 24 * 60 * 60_000);
  const app = new Hono();

  app.get('/api/health', (c) => c.json({ ok: true, provider: deps.provider.name }));

  app.post(
    '/api/subscribe',
    bodyLimit({ maxSize: 4 * 1024, onError: (c) => c.text('Payload too large', 413) }),
    async (c) => {
      let body: Record<string, string | File> = {};
      try {
        body = await c.req.parseBody();
      } catch {
        // Treated as an empty form below.
      }
      const field = (name: string) => {
        const v = body[name];
        return typeof v === 'string' ? v.trim() : '';
      };

      const rawLang = field(F.lang);
      const lang: Lang = isLang(rawLang) ? rawLang : FALLBACK_LANG;
      const fail = (reason: SignupError) => c.redirect(signupPaths.error(lang, reason), 303);

      if (!sameOrigin(c, deps.siteOrigin)) return fail('origin');

      // Honeypot filled: answer like a success, send nothing.
      if (field(F.website)) return c.redirect(signupPaths.checkInbox(lang), 303);

      if (field(F.consent) !== 'yes') return fail('consent');

      const email = field(F.email).toLowerCase();
      if (email.length > 254 || !EMAIL.test(email)) return fail('email');

      if (!ipLimiter.hit(clientKey(c)) || !emailLimiter.hit(email)) return fail('rate');

      const rawRegion = field(F.region);
      const region = isRegion(rawRegion) ? rawRegion : undefined;

      try {
        await deps.provider.requestOptIn({
          email,
          lang,
          region,
          confirmedUrl: `${deps.siteOrigin}${signupPaths.confirmed(lang)}`,
        });
      } catch (err) {
        // Never log the address itself.
        console.error('[subscribe] provider error:', err instanceof Error ? err.message : err);
        return fail('server');
      }
      return c.redirect(signupPaths.checkInbox(lang), 303);
    },
  );

  if (deps.devOutbox && deps.provider instanceof DevProvider) {
    const outbox = deps.provider.outbox;
    app.get('/api/dev/outbox', (c) => c.json(outbox));
  }

  app.notFound((c) => c.text('Not found', 404));
  return app;
}
