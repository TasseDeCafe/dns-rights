import { expect, test } from '@playwright/test';
import { LIVE, PAGES, trackCspViolations, trackForeignRequests } from './helpers';

for (const base of ['', LIVE]) {
  for (const path of PAGES) {
    test(`${base || 'prelaunch'}${path}: no third-party requests, no CSP violations`, async ({
      page,
    }) => {
      const foreign = trackForeignRequests(page);
      const csp = trackCspViolations(page);
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });
      expect(foreign).toEqual([]);
      expect(csp).toEqual([]);
    });
  }
}

test('security headers are set', async ({ request }) => {
  const res = await request.get('/nl/');
  const csp = res.headers()['content-security-policy'] ?? '';
  expect(csp).toContain("default-src 'none'");
  expect(csp).toContain("script-src 'self'");
  expect(csp).not.toContain('unsafe-inline');
  expect(res.headers()['x-content-type-options']).toBe('nosniff');
  expect(res.headers().server).toBeUndefined();
});

test('no cookies are set', async ({ page, context }) => {
  await page.goto('/nl/');
  expect(await context.cookies()).toEqual([]);
});

test('unknown pages return a 404 with the bilingual not-found page', async ({ request }) => {
  const res = await request.get('/nl/does-not-exist/');
  expect(res.status()).toBe(404);
  expect(await res.text()).toContain('Cette page n’existe pas');
});
