import { expect, test } from '@playwright/test';
import { LIVE } from './helpers';

test.describe('pre-launch mode', () => {
  test('the main action is the email signup', async ({ page }) => {
    await page.goto('/fr/');
    const cta = page.locator('[data-cta]');
    await expect(cta).toHaveText('Prévenez-moi à l’ouverture de la pétition');
    await expect(cta).toHaveAttribute('href', '#signup');
    await expect(page.getByText('Signatures à ce jour')).toHaveCount(0);
  });
});

test.describe('live mode', () => {
  for (const [lang, host, label] of [
    ['nl', 'dekamer.mijnopinie.belgium.be', 'Teken op de website van de Kamer'],
    ['fr', 'lachambre.monopinion.belgium.be', 'Signer sur le site de la Chambre'],
  ] as const) {
    test(`${lang}: the main action links to the petition in the visitor's language`, async ({
      page,
    }) => {
      await page.goto(`${LIVE}/${lang}/`);
      const cta = page.locator('[data-cta]');
      await expect(cta).toHaveText(label);
      const href = new URL((await cta.getAttribute('href')) ?? '');
      expect(href.hostname).toBe(host);
      expect(href.searchParams.get('locale')).toBe(lang);
    });
  }

  test('the visitor reaches the petition in one tap from the landing page', async ({ page }) => {
    await page.goto(`${LIVE}/nl/`);
    // The petition link is the first link in the main content.
    const first = page.locator('main a').first();
    await expect(first).toHaveAttribute('href', /dekamer\.mijnopinie\.belgium\.be/);
  });

  test('the signature counter is shown', async ({ page }) => {
    await page.goto(`${LIVE}/nl/`);
    await expect(page.getByRole('heading', { name: 'Handtekeningen tot nu toe' })).toBeVisible();
  });
});
