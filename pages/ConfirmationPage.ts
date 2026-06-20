// pages/ConfirmationPage.ts
// Page object for the SauceDemo order confirmation (checkout complete) page.
// Verifies the success message and exposes a boolean check used to assert that
// certain users (e.g. error_user) never reach completion.

import { Page, Locator, expect } from '@playwright/test';

export class ConfirmationPage {
  constructor(private readonly page: Page) {}

  private readonly confirmationHeader: Locator = this.page.locator('[data-test="complete-header"]');

  /** Assert the order confirmation message is displayed. */
  async verifyOrderConfirmation(): Promise<void> {
    await expect(this.confirmationHeader).toHaveText('Thank you for your order!');
  }

  /** True only if the confirmation header is present (order actually completed). */
  async isOrderComplete(): Promise<boolean> {
    return (await this.confirmationHeader.count()) > 0 && this.page.url().includes('/checkout-complete.html');
  }
}
