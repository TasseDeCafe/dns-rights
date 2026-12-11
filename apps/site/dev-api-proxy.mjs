// @ts-check
import { request } from 'node:http';

/**
 * `pnpm dev` only: forwards /api/* from the Astro dev server to the signup API,
 * like Caddy does in production. (Vite's `server.proxy` is ignored because Astro
 * runs Vite in middleware mode.)
 * @param {string} target e.g. http://127.0.0.1:8787
 * @returns {import('astro').AstroIntegration}
 */
export function devApiProxy(target) {
  const upstream = new URL(target);
  return {
    name: 'dev-api-proxy',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use('/api', (req, res) => {
          const proxied = request(
            {
              hostname: upstream.hostname,
              port: upstream.port,
              method: req.method,
              path: `/api${req.url ?? ''}`,
              headers: { ...req.headers, host: upstream.host },
            },
            (upstreamRes) => {
              res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers);
              upstreamRes.pipe(res);
            },
          );
          proxied.on('error', () => {
            res.writeHead(502, { 'content-type': 'text/plain' });
            res.end('Signup API not reachable on 8787. Is `pnpm dev` running both apps?');
          });
          req.pipe(proxied);
        });
      },
    },
  };
}
