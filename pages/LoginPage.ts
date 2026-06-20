// pages/LoginPage.ts
// Page object for the SauceDemo login screen. Handles navigation, login,
// and reading the inline error banner used for negative/error-handling tests.

import { Page, Locator, expect } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  // Locators for the login form controls.
  private readonly usernameInput: Locator = this.page.locator('[data-test="username"]');
  private readonly passwordInput: Locator = this.page.locator('[data-test="password"]');
  private readonly loginButton: Locator = this.page.locator('[data-test="login-button"]');
  private readonly errorBanner: Locator = this.page.locator('[data-test="error"]');

  /** Open the login page (base URL). */
  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  /** Fill in the credentials and submit the login form. */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  /** Return the text of the login error banner (asserted in negative tests). */
  async getErrorMessage(): Promise<string> {
    await expect(this.errorBanner).toBeVisible();
    return (await this.errorBanner.textContent())?.trim() ?? '';
  }

  /** True once the inventory page has loaded (successful login). */
  async isLoggedIn(): Promise<boolean> {
    return this.page.url().includes('/inventory.html');
  }
}
