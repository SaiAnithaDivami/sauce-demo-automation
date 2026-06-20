// pages/HomePage.ts
// Page object for the SauceDemo inventory (home) page. Provides product
// selection, add-to-cart, cart navigation, and verification helpers
// including product-image inspection used to detect the problem_user bug.

import { Page, Locator, expect } from '@playwright/test';

export class HomePage {
  constructor(private readonly page: Page) {}

  // Locators for the inventory page.
  private readonly pageTitle: Locator = this.page.locator('[data-test="title"]');
  private readonly cartBadge: Locator = this.page.locator('[data-test="shopping-cart-badge"]');
  private readonly cartLink: Locator = this.page.locator('[data-test="shopping-cart-link"]');
  private readonly productImages: Locator = this.page.locator('.inventory_item_img img');

  /** Assert the inventory page header reads "Products". */
  async verifyTitle(): Promise<void> {
    await expect(this.pageTitle).toHaveText('Products');
  }

  /**
   * SauceDemo has no search bar, so this finds the product by its visible
   * name in the inventory list and clicks it to open the product detail page.
   */
  async searchProduct(name: string): Promise<void> {
    const productLink: Locator = this.page.locator('.inventory_item_name', {
      hasText: name,
    });
    await expect(productLink).toBeVisible();
    await productLink.click();
  }

  /** Add the currently open product to the cart (product detail page). */
  async addProductToCart(): Promise<void> {
    await this.page.locator('[data-test^="add-to-cart"]').click();
  }

  /**
   * Add a named product to the cart directly from the inventory list using its
   * product-specific button. More robust than opening the detail page for
   * accounts (e.g. problem_user) whose product links are broken.
   */
  async addProductToCartFromInventory(name: string): Promise<void> {
    const slug = name.toLowerCase().replace(/\s+/g, '-');
    await this.page.locator(`[data-test="add-to-cart-${slug}"]`).click();
  }

  /** Return the cart badge count as a string (empty string if no badge). */
  async getCartCount(): Promise<string> {
    if ((await this.cartBadge.count()) === 0) {
      return '';
    }
    return (await this.cartBadge.textContent())?.trim() ?? '';
  }

  /** Navigate to the cart page via the cart icon. */
  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  /** Return the src of every inventory product image (for broken-image checks). */
  async getProductImageSources(): Promise<string[]> {
    await expect(this.productImages.first()).toBeVisible();
    return this.productImages.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).getAttribute('src') ?? ''),
    );
  }
}
