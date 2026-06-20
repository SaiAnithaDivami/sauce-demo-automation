// playwright.config.ts
// Central Playwright configuration: base URL, reporting, screenshots,
// browser projects, and retry behaviour for the SauceDemo test suite.

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Directory that holds the spec files.
  testDir: './tests',

  // Run tests inside files in parallel.
  fullyParallel: true,

  // Fail the build on CI if test.only is accidentally committed.
  forbidOnly: !!process.env.CI,

  // Retry failed tests once (locally and on CI).
  retries: 1,

  // HTML reporter; do not auto-open so CI stays non-interactive.
  reporter: [['html', { open: 'never' }]],

  // Global timeout per test (raised so the slow performance_glitch_user passes).
  timeout: 60_000,

  use: {
    // Base URL so tests can navigate with page.goto('/').
    baseURL: 'https://www.saucedemo.com',

    // Optional slow-motion: set SLOWMO=1000 (ms) to add a delay between each
    // action so a headed run is easy to follow. Defaults to 0 (full speed).
    launchOptions: {
      slowMo: process.env.SLOWMO ? Number(process.env.SLOWMO) : 0,
    },

    // Failure artifacts — all three attach to the HTML report on failure:
    //   screenshot: a PNG captured at the moment of failure
    //   video:      the full recording is kept only for failed tests
    //   trace:      a time-travel trace (DOM snapshots + network) for debugging
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // Run the suite on Chromium.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
