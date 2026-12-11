import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { confirmSettings, createProvider, loadEnv } from './config.ts';

const env = loadEnv();
const app = createApp({
  provider: createProvider(env),
  siteOrigin: env.SITE_ORIGIN,
  devOutbox: env.DEV_OUTBOX,
  confirm: confirmSettings(env),
});

const server = serve({ fetch: app.fetch, port: env.PORT, hostname: env.HOST }, (info) => {
  const confirmation = env.CONFIRM_SECRET ? 'own email' : "the provider's";
  console.info(
    `[api] listening on ${info.address}:${info.port} (mail: ${env.MAIL_PROVIDER}, confirmation: ${confirmation})`,
  );
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
