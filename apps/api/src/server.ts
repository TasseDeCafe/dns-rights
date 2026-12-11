import { serve } from '@hono/node-server';
import { createApp } from './app.ts';
import { createProvider, loadEnv } from './config.ts';

const env = loadEnv();
const app = createApp({
  provider: createProvider(env),
  siteOrigin: env.SITE_ORIGIN,
  devOutbox: env.DEV_OUTBOX,
});

const server = serve({ fetch: app.fetch, port: env.PORT, hostname: env.HOST }, (info) => {
  console.info(`[api] listening on ${info.address}:${info.port} (mail: ${env.MAIL_PROVIDER})`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
