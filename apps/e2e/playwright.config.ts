import { defineConfig, devices } from '@playwright/test';

const PORT = 4310;

/**
 * Runs against the production build served by the API (`npm start`), on a
 * fresh in-memory database, so every run starts from the seed data.
 * PLAYWRIGHT_CHROMIUM_PATH points at a preinstalled Chromium where
 * `npx playwright install chromium` isn't possible.
 */
const launchOptions = process.env.PLAYWRIGHT_CHROMIUM_PATH
  ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
  : {};

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // A test that fails once on CI keeps a trace of its retry to debug from.
    trace: 'on-first-retry',
    launchOptions,
  },
  projects: [
    // The phone is the main target (SPEC §2): iPhone 13 size and touch, in Chromium.
    { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: 'npm run build -w @food/web && npm start -w @food/server',
    cwd: '../..',
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { PORT: String(PORT), DATABASE_FILE: ':memory:' },
  },
});
