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

  // The confirmation email is our own, with a button that leads back to this site.
  type Mail = { to: string; subject: string; text: string; html: string };
  const mails = (await (await request.get('/api/dev/mails')).json()) as Mail[];
  const mail = mails.find((m) => m.to === email);
  expect(mail?.subject).toBe('Bevestig je inschrijving voor de DNS-petitie');
  const link = /http:\/\/localhost:18080\/api\/confirm\S+/.exec(mail?.text ?? '')?.[0] ?? '';
  expect(link).not.toContain('nojs-');
  expect(mail?.html).toContain('>Bevestig mijn inschrijving</a>');

  // Nobody is on the list before the link is opened.
  const before = await (await request.get('/api/dev/contacts')).json();
  expect(before).not.toContainEqual({ email, lang: 'nl', region: 'flanders' });

  await page.goto(link);
  await expect(page).toHaveURL('/nl/signup/confirmed/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Je inschrijving is bevestigd');
  const after = await (await request.get('/api/dev/contacts')).json();
  expect(after).toContainEqual({ email, lang: 'nl', region: 'flanders' });
});

test('a confirmation link that does not work says so and offers to sign up again', async ({
  page,
}) => {
  await page.goto('/api/confirm?lang=fr&t=not-a-real-link');
  await expect(page).toHaveURL('/fr/signup/error/link/');
  await expect(page.getByText('Ce lien de confirmation ne fonctionne pas ou plus.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Réessayer' })).toBeVisible();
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
