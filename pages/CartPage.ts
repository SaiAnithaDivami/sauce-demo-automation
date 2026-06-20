// pages/CartPage.ts
// Page object for the SauceDemo cart page. Verifies cart contents and
// initiates the checkout flow.

import { Page, expect } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  private readonly checkoutButton = this.page.locator('[data-test="checkout"]');

  /** Assert the named product is listed as a cart item. */
  async verifyProductInCart(name: string): Promise<void> {
    const cartItem = this.page.locator('.cart_item', { hasText: name });
    await expect(cartItem).toBeVisible();
  }

  /** Click the checkout button to proceed to the shipping form. */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
