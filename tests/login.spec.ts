// tests/login.spec.ts
// Data-driven login coverage for every SauceDemo account plus negative
// credential cases. Demonstrates per-user behaviour and error handling.

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { allUsers, messages, PASSWORD } from '../fixtures/testData';

test.describe('Login behaviour per user', () => {
  for (const user of allUsers) {
    test(`login: ${user.username}`, async ({ page }) => {
      // performance_glitch_user is intentionally slow — give it more room.
      if (user.username === 'performance_glitch_user') test.slow();

      const loginPage = new LoginPage(page);
      const homePage = new HomePage(page);

      await loginPage.goto();
      await loginPage.login(user.username, user.password);

      if (user.canLogin) {
        // Successful users land on the inventory page.
        expect(await loginPage.isLoggedIn()).toBe(true);
        await homePage.verifyTitle();
      } else {
        // locked_out_user is rejected with a specific error banner.
        expect(await loginPage.getErrorMessage()).toBe(messages.lockedOut);
        expect(await loginPage.isLoggedIn()).toBe(false);
      }
    });
  }
});

test.describe('Login error handling (negative cases)', () => {
  test('rejects an unknown username/password combination', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('no_such_user', 'wrong_password');
    expect(await loginPage.getErrorMessage()).toBe(messages.invalidCredentials);
  });

  test('requires a username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('', PASSWORD);
    expect(await loginPage.getErrorMessage()).toBe(messages.usernameRequired);
  });

  test('requires a password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', '');
    expect(await loginPage.getErrorMessage()).toBe(messages.passwordRequired);
  });
});
