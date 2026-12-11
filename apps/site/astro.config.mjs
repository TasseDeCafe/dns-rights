// @ts-check
import { defineConfig, envField } from 'astro/config';
import { devApiProxy } from './dev-api-proxy.mjs';

export default defineConfig({
  // Canonical origin; used for share links, social cards and the sitemap.
  site: process.env.SITE_URL || 'http://localhost:4321',
  output: 'static',
  // `pnpm dev`: the signup form posts to the API running next to the site.
  integrations: [devApiProxy('http://127.0.0.1:8787')],
  outDir: process.env.OUT_DIR || './dist',
  // Pages are folders (/nl/privacy/); 'ignore' lets the dev server pass /api/* through.
  trailingSlash: 'ignore',
  compressHTML: true,
  build: {
    // Every stylesheet and script is an external file, so the server's strict
    // Content-Security-Policy (script-src 'self'; style-src 'self') needs no hashes.
    inlineStylesheets: 'never',
    format: 'directory',
  },
  vite: {
    build: { assetsInlineLimit: 0 },
    // One .env at the repository root serves both the site and the API.
    envDir: '../../',
  },
  env: {
    schema: {
      // Both empty = pre-launch mode. Setting either switches the site to live mode
      // (a language without its own address links to the other one).
      PETITION_URL_NL: envField.string({ context: 'server', access: 'public', optional: true }),
      PETITION_URL_FR: envField.string({ context: 'server', access: 'public', optional: true }),
      OWNER_NAME: envField.string({ context: 'server', access: 'public', optional: true }),
      CONTACT_EMAIL: envField.string({ context: 'server', access: 'public', optional: true }),
      REPO_URL: envField.string({
        context: 'server',
        access: 'public',
        default: 'https://github.com/TasseDeCafe/dns-rights',
      }),
      /** Set to "true" in production builds: missing owner details then fail the build. */
      REQUIRE_OWNER: envField.boolean({ context: 'server', access: 'public', default: false }),
    },
  },
});
