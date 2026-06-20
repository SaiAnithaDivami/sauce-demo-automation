// tests/error-handling.spec.ts
// Verifies the deliberately broken SauceDemo accounts behave as observed, and
// that the checkout form enforces its required fields. These tests PASS by
// asserting the presence of each known defect, so the suite stays consistent.

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { users, product, shippingInfo, messages } from '../fixtures/testData';

test.describe('problem_user defects', () => {
  test('renders every product with the same broken image', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);

    await loginPage.goto();
    await loginPage.login(users.problem.username, users.problem.password);
    await homePage.verifyTitle();

    const sources = await homePage.getProductImageSources();
    expect(sources.length).toBeGreaterThan(1);
    // The bug: all images collapse to a single (broken) source.
    expect(new Set(sources).size).toBe(1);
  });

  test('cannot complete checkout — last name field rejects input', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(users.problem.username, users.problem.password);
    // problem_user's product-detail links are broken, so add from the
    // inventory list directly to reach checkout reliably.
    await homePage.addProductToCartFromInventory(product.name);
    await homePage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillShippingForm(
      shippingInfo.firstName,
      shippingInfo.lastName,
      shippingInfo.zipCode,
    );

    // The last-name field never accepts input, so continue fails validation.
    expect(await checkoutPage.getErrorMessage()).toBe(messages.lastNameRequired);
  });
});

test.describe('error_user defects', () => {
  test('reaches the overview but the Finish button never completes the order', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await loginPage.goto();
    await loginPage.login(users.error.username, users.error.password);
    await homePage.searchProduct(product.name);
    await homePage.addProductToCart();
    await homePage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillShippingForm(
      shippingInfo.firstName,
      shippingInfo.lastName,
      shippingInfo.zipCode,
    );
    expect(await checkoutPage.isOnOverview()).toBe(true);

    // The bug: clicking Finish silently fails — the order is never confirmed.
    await checkoutPage.finishOrder();
    expect(await confirmationPage.isOrderComplete()).toBe(false);
    expect(await checkoutPage.isOnOverview()).toBe(true);
  });
});

test.describe('Checkout form validation (standard_user)', () => {
  test('requires a first name', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await homePage.searchProduct(product.name);
    await homePage.addProductToCart();
    await homePage.goToCart();
    await cartPage.proceedToCheckout();

    // Submit with an empty first name -> required-field error.
    await checkoutPage.fillShippingForm('', shippingInfo.lastName, shippingInfo.zipCode);
    expect(await checkoutPage.getErrorMessage()).toBe(messages.firstNameRequired);
  });
});
