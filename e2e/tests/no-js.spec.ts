import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the signup works without JavaScript', async ({ page, request }) => {
  await page.goto('/nl/');
  await page.getByRole('link', { name: 'Laat me weten wanneer de petitie opent' }).click();
  await expect(page).toHaveURL(/#signup$/);

  const consent = page.getByRole('checkbox');
  await expect(consent).not.toBeChecked();
  await expect(page.getByText('Campagne-updates, geen handtekening.')).toBeVisible();

  const email = `nojs-${Date.now()}@example.be`;
  await page.getByLabel('E-mailadres').fill(email);
  await page.getByLabel('Gewest (niet verplicht)').selectOption('flanders');
  await consent.check();
  await page.getByRole('button', { name: 'Hou me op de hoogte' }).click();

  await expect(page).toHaveURL('/nl/signup/check-inbox/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Nog één stap: bevestig je e-mailadres',
  );
  // The page names the email to look for, so nobody thinks the form was the last step.
  await expect(page.getByText('Je bent nog niet ingeschreven.')).toBeVisible();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'DNS-petitie / Pétition DNS' }),
  ).toContainText('Bevestig je inschrijving voor de DNS-petitie');

  const outbox = await (await request.get('/api/dev/outbox')).json();
  expect(outbox).toContainEqual({
    email,
    lang: 'nl',
    region: 'flanders',
    confirmedUrl: 'http://localhost:18080/nl/signup/confirmed/',
  });
});

test('the countdown is rendered on the server', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page.locator('.countdown')).toContainText(/2 janvier/);
});

test('copy buttons stay hidden without JavaScript, the message stays selectable', async ({
  page,
}) => {
  await page.goto('/fr/');
  await expect(page.getByRole('button', { name: 'Copier le lien' })).toBeHidden();
  await expect(page.getByLabel(/copiez ce message/)).toHaveValue(/http:\/\/localhost:18080\/fr\//);
});
