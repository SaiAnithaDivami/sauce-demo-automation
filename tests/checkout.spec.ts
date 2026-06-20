// tests/checkout.spec.ts
// End-to-end happy-path checkout coverage. The canonical test runs as
// standard_user; the data-driven block repeats the flow for every account
// that is able to complete checkout (standard, performance_glitch, visual).

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import {
  credentials,
  product,
  shippingInfo,
  checkoutCapableUsers,
} from '../fixtures/testData';

// Reusable happy-path journey shared by every checkout-capable user.
async function completeCheckout(
  page: import('@playwright/test').Page,
  username: string,
  password: string,
): Promise<void> {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);
  const confirmationPage = new ConfirmationPage(page);

  // Step 1: Navigate to the home page and verify the page title.
  await loginPage.goto();
  await loginPage.login(username, password);
  await homePage.verifyTitle();

  // Step 2: Search for a product and validate it appears, then open it.
  await homePage.searchProduct(product.name);

  // Step 3: Add the product to the cart and verify the cart count is "1".
  await homePage.addProductToCart();
  expect(await homePage.getCartCount()).toBe('1');

  // Step 4: Navigate to the cart, verify the product, and proceed to checkout.
  await homePage.goToCart();
  await cartPage.verifyProductInCart(product.name);
  await cartPage.proceedToCheckout();

  // Step 5: Fill in the shipping form and continue.
  await checkoutPage.fillShippingForm(
    shippingInfo.firstName,
    shippingInfo.lastName,
    shippingInfo.zipCode,
  );

  // Step 6: Submit the order and validate the confirmation message.
  await checkoutPage.finishOrder();
  await confirmationPage.verifyOrderConfirmation();
}

test('E2E: Complete checkout flow on SauceDemo', async ({ page }) => {
  await completeCheckout(page, credentials.username, credentials.password);
});

test.describe('Checkout flow across checkout-capable users', () => {
  for (const user of checkoutCapableUsers) {
    test(`completes checkout as ${user.username}`, async ({ page }) => {
      // performance_glitch_user is intentionally slow — extend the timeout.
      if (user.username === 'performance_glitch_user') test.slow();
      await completeCheckout(page, user.username, user.password);
    });
  }
});
