// pages/CheckoutPage.ts
// Page object for the SauceDemo checkout steps. Fills the shipping form,
// continues to the overview, submits the order, and exposes the error banner
// and overview state used by the error-handling specs.

import { Page, Locator, expect } from '@playwright/test';

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  private readonly firstNameInput: Locator = this.page.locator('[data-test="firstName"]');
  private readonly lastNameInput: Locator = this.page.locator('[data-test="lastName"]');
  private readonly postalCodeInput: Locator = this.page.locator('[data-test="postalCode"]');
  private readonly continueButton: Locator = this.page.locator('[data-test="continue"]');
  private readonly finishButton: Locator = this.page.locator('[data-test="finish"]');
  private readonly errorBanner: Locator = this.page.locator('[data-test="error"]');

  /** Fill in the shipping details and continue to the order overview. */
  async fillShippingForm(firstName: string, lastName: string, zip: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(zip);
    await this.continueButton.click();
  }

  /** Submit the order from the overview page. */
  async finishOrder(): Promise<void> {
    await this.finishButton.click();
  }

  /** Return the text of the checkout error banner (asserted in negative tests). */
  async getErrorMessage(): Promise<string> {
    await expect(this.errorBanner).toBeVisible();
    return (await this.errorBanner.textContent())?.trim() ?? '';
  }

  /** True when the order overview (checkout step two) is showing. */
  async isOnOverview(): Promise<boolean> {
    return this.page.url().includes('/checkout-step-two.html');
  }
}
