import {
  CONFIRM_PATH,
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
import { confirmationEmail } from './emails.ts';
import { DevProvider } from './providers/dev.ts';
import type { MailingProvider } from './providers/types.ts';
import { RateLimiter } from './rate-limit.ts';
import { createToken, readToken } from './token.ts';

export interface AppDeps {
  provider: MailingProvider;
  /** Public origin of the site, without trailing slash. */
  siteOrigin: string;
  /** Per-client limit: a handful of signups per 10 minutes (IPv6: per /64 network). */
  ipLimiter?: RateLimiter;
  /**
   * Safety net for requests whose client address is a private one, which means the
   * proxy is not passing visitors' real addresses (on 2026-12-11 Docker handed every
   * IPv6 connection to Caddy from its own gateway, 172.x). Those visitors would all
   * share one per-client bucket, so they get one generous bucket instead.
   */
  sharedLimiter?: RateLimiter;
  /** Per-address limit, so nobody can flood someone's inbox with confirmations. */
  emailLimiter?: RateLimiter;
  devOutbox?: boolean;
  /**
   * Set: we send our own confirmation email and add the address to the list
   * when its link is clicked. Not set, or when that email cannot be sent: the provider's
   * built-in double opt-in is used.
   */
  confirm?: ConfirmSettings;
  now?: () => number;
}

export interface ConfirmSettings {
  /** Encrypts the confirmation links. */
  secret: string;
  /** Address shown in the email for questions (also its sender). */
  contactEmail: string;
  /** Who runs the campaign; signs the email when set. */
  ownerName?: string | undefined;
}

/** How long a confirmation link works. */
const CONFIRM_VALID_MS = 7 * 24 * 60 * 60_000;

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

/**
 * True for addresses that cannot be a visitor's own: loopback, private IPv4 ranges
 * (including IPv4-mapped IPv6), IPv6 unique-local and link-local, and unknown.
 */
export function isSharedAddress(ip: string): boolean {
  const v4 = ip.replace(/^::ffff:/i, '');
  const m = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(v4);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  const lower = ip.toLowerCase();
  return lower === 'unknown' || lower === '::1' || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower);
}

/** After this many provider errors in a row, /api/health reports the mail as failing. */
const MAIL_FAILING_AFTER = 2;

/**
 * One line per signup attempt, so the status report can count outcomes.
 * Only the outcome and the language: never the address or where it came from.
 */
function logOutcome(outcome: SignupError | 'ok' | 'honeypot', lang: Lang): void {
  console.info(`[subscribe] ${outcome} lang=${lang}`);
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/**
 * What the per-client limit counts on. An IPv4 address stands for one connection.
 * With IPv6 a home or phone gets a whole /64 network and can use any address in it,
 * so the network is counted, not the single address.
 */
export function clientNetwork(ip: string): string {
  const lower = ip.toLowerCase().replace(/^::ffff:(?=\d+\.)/, '');
  if (!lower.includes(':')) return lower;
  const [head = '', tail] = lower.split('::');
  const groups = head ? head.split(':') : [];
  if (tail !== undefined) {
    const rest = tail ? tail.split(':') : [];
    while (groups.length + rest.length < 8) groups.push('0');
  }
  const network = groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, ''));
  return `${network.join(':')}::/64`;
}

function sameOrigin(c: Context, siteOrigin: string): boolean {
  const origin = c.req.header('origin');
  // Browsers send Origin on POST; old ones may not. Absent is allowed, foreign is not.
  return !origin || origin === 'null' || origin === siteOrigin;
}

export function createApp(deps: AppDeps): Hono {
  const ipLimiter = deps.ipLimiter ?? new RateLimiter(5, 10 * 60_000);
  const sharedLimiter = deps.sharedLimiter ?? new RateLimiter(120, 10 * 60_000);
  const emailLimiter = deps.emailLimiter ?? new RateLimiter(3, 24 * 60 * 60_000);
  const now = deps.now ?? Date.now;
  const app = new Hono();
  // Provider errors in a row: one blip is not an outage, a second one probably is.
  let providerErrors = 0;

  // Says so in the container log, at most once an hour, when the safety net is in use.
  let warnedAt = Number.NEGATIVE_INFINITY;
  const warnSharedAddress = () => {
    if (Date.now() - warnedAt < 60 * 60_000) return;
    warnedAt = Date.now();
    console.warn(
      '[proxy] Caddy passed a private client address: visitors share one rate-limit bucket (see README, "Server logs")',
    );
  };

  app.get('/api/health', (c) =>
    c.json({
      ok: true,
      provider: deps.provider.name,
      mail: providerErrors >= MAIL_FAILING_AFTER ? 'failing' : 'ok',
    }),
  );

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
      const fail = (reason: SignupError) => {
        logOutcome(reason, lang);
        return c.redirect(signupPaths.error(lang, reason), 303);
      };

      if (!sameOrigin(c, deps.siteOrigin)) return fail('origin');

      // Honeypot filled: answer like a success, send nothing.
      if (field(F.website)) {
        logOutcome('honeypot', lang);
        return c.redirect(signupPaths.checkInbox(lang), 303);
      }

      if (field(F.consent) !== 'yes') return fail('consent');

      const email = field(F.email).toLowerCase();
      if (email.length > 254 || !EMAIL.test(email)) return fail('email');

      const client = clientKey(c);
      const shared = isSharedAddress(client);
      if (shared) warnSharedAddress();
      const allowed = shared ? sharedLimiter.hit(client) : ipLimiter.hit(clientNetwork(client));
      if (!allowed || !emailLimiter.hit(email)) return fail('rate');

      const rawRegion = field(F.region);
      const region = isRegion(rawRegion) ? rawRegion : undefined;

      let sent = false;
      if (deps.confirm) {
        const token = createToken(
          deps.confirm.secret,
          { email, lang, region },
          now() + CONFIRM_VALID_MS,
        );
        const mail = confirmationEmail(lang, {
          link: `${deps.siteOrigin}${CONFIRM_PATH}?lang=${lang}&t=${token}`,
          siteOrigin: deps.siteOrigin,
          contactEmail: deps.confirm.contactEmail,
          ownerName: deps.confirm.ownerName,
        });
        try {
          await deps.provider.sendConfirmation({ to: email, ...mail });
          sent = true;
        } catch (err) {
          // Never log the address itself. The provider's own confirmation is tried next.
          console.error('[subscribe] provider error: own confirmation:', message(err));
        }
      }
      if (!sent) {
        try {
          await deps.provider.requestOptIn({
            email,
            lang,
            region,
            confirmedUrl: `${deps.siteOrigin}${signupPaths.confirmed(lang)}`,
          });
        } catch (err) {
          console.error('[subscribe] provider error:', message(err));
          providerErrors += 1;
          return fail('server');
        }
      }
      providerErrors = 0;
      logOutcome('ok', lang);
      return c.redirect(signupPaths.checkInbox(lang), 303);
    },
  );

  // The link in our own confirmation email. The token is the signup itself, encrypted:
  // nothing was stored when the form was sent.
  const confirm = deps.confirm;
  if (confirm) {
    app.get(CONFIRM_PATH, async (c) => {
      const asked = c.req.query('lang') ?? '';
      const signup = readToken(confirm.secret, c.req.query('t') ?? '', now());
      const lang: Lang = signup?.lang ?? (isLang(asked) ? asked : FALLBACK_LANG);
      const done = (outcome: 'ok' | 'link' | 'server', path: string) => {
        console.info(`[confirm] ${outcome} lang=${lang}`);
        return c.redirect(path, 303);
      };
      if (!signup) return done('link', signupPaths.error(lang, 'link'));
      // Mail scanners sometimes ask only for the headers of a link: that is not a click.
      if (c.req.method === 'HEAD') return c.body(null, 200);
      try {
        await deps.provider.addContact(signup);
      } catch (err) {
        console.error('[confirm] provider error:', message(err));
        return done('server', signupPaths.error(lang, 'server'));
      }
      return done('ok', signupPaths.confirmed(lang));
    });
  }

  if (deps.devOutbox && deps.provider instanceof DevProvider) {
    const dev = deps.provider;
    app.get('/api/dev/outbox', (c) => c.json(dev.outbox));
    app.get('/api/dev/mails', (c) => c.json(dev.mails));
    app.get('/api/dev/contacts', (c) => c.json(dev.contacts));
  }

  app.notFound((c) => c.text('Not found', 404));
  return app;
}
