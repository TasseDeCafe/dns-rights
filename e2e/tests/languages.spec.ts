import { expect, test } from '@playwright/test';

test('a French browser is sent to /fr/', async ({ request }) => {
  const res = await request.get('/', {
    headers: { 'Accept-Language': 'fr-BE,fr;q=0.9,nl;q=0.8' },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(302);
  expect(res.headers().location).toBe('/fr/');
});

test('a Dutch browser is sent to /nl/', async ({ request }) => {
  const res = await request.get('/', { headers: { 'Accept-Language': 'nl-BE' }, maxRedirects: 0 });
  expect(res.headers().location).toBe('/nl/');
});

test('other browsers get the language chooser', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-GB' });
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Français' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Nederlands' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'English' })).toBeVisible();
});

for (const lang of ['nl', 'fr', 'en'] as const) {
  test(`${lang}: every share link points at the ${lang} page`, async ({ page }) => {
    await page.goto(`/${lang}/`);
    const links = page.locator('[data-share]');
    await expect(links).toHaveCount(6);
    for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      expect(decodeURIComponent(href ?? '')).toContain(`http://localhost:18080/${lang}/`);
    }
  });

  test(`${lang}: the social card exists`, async ({ request }) => {
    const res = await request.get(`/og/${lang}.png`);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toBe('image/png');
  });

  test(`${lang}: every page shows who runs the site, privacy and contact`, async ({ page }) => {
    for (const path of ['', 'privacy/', 'contact/', 'sources/', 'signup/check-inbox/']) {
      await page.goto(`/${lang}/${path}`);
      const footer = page.locator('footer');
      await expect(footer).toContainText('Test Owner');
      await expect(footer.locator(`a[href="/${lang}/privacy/"]`)).toBeVisible();
      await expect(footer.locator('a[href="mailto:test@example.invalid"]')).toBeVisible();
    }
  });
}
