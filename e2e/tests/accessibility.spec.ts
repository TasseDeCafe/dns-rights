import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LIVE, PAGES } from './helpers';

for (const base of ['', LIVE]) {
  for (const path of [...PAGES, '/nl/signup/error/email/']) {
    test(`${base || 'prelaunch'}${path} has no WCAG 2.1 AA violations`, async ({ page }) => {
      await page.goto(`${base}${path}`);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
}
