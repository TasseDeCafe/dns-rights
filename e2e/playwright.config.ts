import { defineConfig, devices } from '@playwright/test';

/**
 * Runs against the production Caddy config in Docker (see compose.yml):
 * :18080 is the site in pre-launch mode, :18081 in live mode. Build first with
 * `pnpm --filter e2e build`.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:18080',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'docker compose -f compose.yml up --force-recreate',
    url: 'http://localhost:18080/api/health',
    // CI starts the stack before the tests (Lighthouse and the link check reuse it).
    reuseExistingServer: true,
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
  },
});
