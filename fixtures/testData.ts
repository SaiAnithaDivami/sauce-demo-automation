// fixtures/testData.ts
// Centralised test data for the SauceDemo suite: all six accounts with their
// observed behaviours, the target product, shipping details, and the exact
// UI messages the specs assert against. No values are hard-coded in tests.

export const PASSWORD = 'secret_sauce';

// Every SauceDemo account shares the same password. `expected` documents the
// behaviour observed against the live site so specs can assert consistently.
export const users = {
  standard: {
    username: 'standard_user',
    password: PASSWORD,
    canLogin: true,
    canCompleteCheckout: true,
    note: 'Happy path — full checkout succeeds.',
  },
  lockedOut: {
    username: 'locked_out_user',
    password: PASSWORD,
    canLogin: false,
    canCompleteCheckout: false,
    note: 'Login is blocked with a locked-out error.',
  },
  problem: {
    username: 'problem_user',
    password: PASSWORD,
    canLogin: true,
    canCompleteCheckout: false,
    note: 'Broken product images and a last-name field that rejects input; checkout fails validation.',
  },
  performanceGlitch: {
    username: 'performance_glitch_user',
    password: PASSWORD,
    canLogin: true,
    canCompleteCheckout: true,
    note: 'Functionally correct but slow; checkout still succeeds.',
  },
  error: {
    username: 'error_user',
    password: PASSWORD,
    canLogin: true,
    canCompleteCheckout: false,
    note: 'Reaches the overview but the Finish button silently fails — order never completes.',
  },
  visual: {
    username: 'visual_user',
    password: PASSWORD,
    canLogin: true,
    canCompleteCheckout: true,
    note: 'Has pixel-level visual glitches but is functionally able to complete checkout.',
  },
} as const;

export type UserKey = keyof typeof users;

// Convenience list for data-driven login tests.
export const allUsers = Object.values(users);

// Users that can complete the full checkout journey (data-driven E2E).
export const checkoutCapableUsers = [users.standard, users.performanceGlitch, users.visual];

// Default credentials for the canonical happy-path test.
export const credentials = {
  username: users.standard.username,
  password: users.standard.password,
} as const;

export const product = {
  name: 'Sauce Labs Backpack',
} as const;

export const shippingInfo = {
  firstName: 'Jane',
  lastName: 'Doe',
  zipCode: '94107',
} as const;

// Exact UI strings asserted by the specs (kept here so tests read cleanly).
export const messages = {
  inventoryTitle: 'Products',
  orderConfirmation: 'Thank you for your order!',
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  usernameRequired: 'Epic sadface: Username is required',
  passwordRequired: 'Epic sadface: Password is required',
  invalidCredentials: 'Epic sadface: Username and password do not match any user in this service',
  lastNameRequired: 'Error: Last Name is required',
  firstNameRequired: 'Error: First Name is required',
} as const;
