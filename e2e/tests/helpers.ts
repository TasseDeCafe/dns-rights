import type { Page } from '@playwright/test';

export const PRELAUNCH = 'http://localhost:18080';
export const LIVE = 'http://localhost:18081';
export const PAGES = ['/', '/nl/', '/fr/', '/nl/privacy/', '/fr/contact/', '/nl/sources/'];

/** Records every request the page makes to a host other than its own. */
export function trackForeignRequests(page: Page): string[] {
  const foreign: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.hostname !== 'localhost') foreign.push(req.url());
  });
  return foreign;
}

/** Collects Content-Security-Policy violations reported by the browser. */
export function trackCspViolations(page: Page): string[] {
  const violations: string[] = [];
  page.on('console', (msg) => {
    if (/Content Security Policy/i.test(msg.text())) violations.push(msg.text());
  });
  return violations;
}
