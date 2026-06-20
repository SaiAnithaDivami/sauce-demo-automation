// tests/failure-artifacts.demo.spec.ts
// DEMONSTRATION ONLY — skipped by default.
//
// Run it to see how Playwright attaches a screenshot, video, and trace to the
// HTML report when a test fails (configured in playwright.config.ts as
// screenshot/video/trace = *-on-failure). To trigger it, run:
//
//   npx playwright test failure-artifacts.demo --retries=0
//
// then `npx playwright show-report` and open the failed test — the Screenshots,
// Videos, and Trace sections will be populated. Re-skip it afterwards so CI
// stays green.

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { credentials } from '../fixtures/testData';

test.skip('DEMO: intentional failure to showcase screenshot/video/trace', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(credentials.username, credentials.password);

  // This assertion is wrong on purpose — the real header is "Products".
  await expect(page.locator('[data-test="title"]')).toHaveText('This Text Does Not Exist');
});
