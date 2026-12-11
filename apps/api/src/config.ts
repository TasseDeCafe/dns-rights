import { z } from 'zod';
import { BrevoProvider } from './providers/brevo.ts';
import { DevProvider } from './providers/dev.ts';
import type { MailingProvider } from './providers/types.ts';

const id = z.coerce.number().int().positive();

const schema = z
  .object({
    PORT: z.coerce.number().int().default(8787),
    HOST: z.string().default('0.0.0.0'),
    /** Public origin of the site, e.g. https://example.be (no trailing slash). */
    SITE_ORIGIN: z.url().transform((u) => u.replace(/\/+$/, '')),
    MAIL_PROVIDER: z.enum(['dev', 'brevo']).default('dev'),
    BREVO_API_KEY: z.string().optional(),
    BREVO_LIST_ID: id.optional(),
    BREVO_TEMPLATE_NL: id.optional(),
    BREVO_TEMPLATE_FR: id.optional(),
    BREVO_TEMPLATE_EN: id.optional(),
    /** Exposes GET /api/dev/outbox. Only for local runs and end-to-end tests. */
    DEV_OUTBOX: z.stringbool().default(false),
  })
  .superRefine((env, ctx) => {
    if (env.MAIL_PROVIDER !== 'brevo') return;
    for (const key of [
      'BREVO_API_KEY',
      'BREVO_LIST_ID',
      'BREVO_TEMPLATE_NL',
      'BREVO_TEMPLATE_FR',
      'BREVO_TEMPLATE_EN',
    ] as const) {
      if (env[key] === undefined)
        ctx.addIssue({ code: 'custom', path: [key], message: 'required when MAIL_PROVIDER=brevo' });
    }
  });

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // An empty line in .env (e.g. `BREVO_LIST_ID=`) means "not set", not "".
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== ''));
  const parsed = schema.safeParse(cleaned);
  if (!parsed.success) {
    throw new Error(`Invalid API configuration:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

export function createProvider(env: Env): MailingProvider {
  if (env.MAIL_PROVIDER === 'brevo') {
    return new BrevoProvider({
      apiKey: env.BREVO_API_KEY as string,
      listId: env.BREVO_LIST_ID as number,
      templates: {
        nl: env.BREVO_TEMPLATE_NL as number,
        fr: env.BREVO_TEMPLATE_FR as number,
        en: env.BREVO_TEMPLATE_EN as number,
      },
    });
  }
  return new DevProvider();
}
