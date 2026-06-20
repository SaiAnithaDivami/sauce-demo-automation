# SauceDemo UI Automation (Playwright + TypeScript)

End-to-end UI automation for [SauceDemo](https://www.saucedemo.com/) built with
Playwright, TypeScript, and the Page Object Model. The suite covers every
SauceDemo account, the happy-path checkout, and error handling — and the test
runner captures a **screenshot, video, and trace** for any test that fails.

## Tech stack

- Playwright Test (`@playwright/test`)
- TypeScript
- Page Object Model (`pages/`)
- Centralised test data (`fixtures/testData.ts`)
- HTML reporter + GitHub Actions CI

## Project structure

```
sauce-demo-automation/
├── package.json
├── playwright.config.ts          # base URL, HTML report, retries, failure artifacts
├── tsconfig.json
├── .github/workflows/playwright.yml
├── fixtures/
│   └── testData.ts               # all 6 users, product, shipping, expected messages
├── pages/                        # Page Object Model — no raw locators in tests
│   ├── LoginPage.ts
│   ├── HomePage.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts
│   └── ConfirmationPage.ts
└── tests/
    ├── checkout.spec.ts          # happy-path E2E (data-driven across capable users)
    ├── login.spec.ts             # login behaviour per user + negative cases
    ├── error-handling.spec.ts    # asserts the deliberately broken users' defects
    └── failure-artifacts.demo.spec.ts  # skipped demo of screenshot/video/trace on failure
```

## The six SauceDemo users and their observed behaviour

All accounts share the password `secret_sauce`. Behaviour below was observed
against the live site and is what the specs assert.

| User | Login | Product images | Checkout outcome | Covered by |
| --- | --- | --- | --- | --- |
| `standard_user` | ✅ succeeds | 6 unique | ✅ completes | checkout, login |
| `locked_out_user` | ❌ "locked out" error | — | blocked at login | login |
| `problem_user` | ✅ succeeds | ⚠️ all identical (broken) | ❌ "Last Name is required" | error-handling, login |
| `performance_glitch_user` | ✅ succeeds (slow) | 6 unique | ✅ completes | checkout, login |
| `error_user` | ✅ succeeds | 6 unique | ❌ Finish button silently fails | error-handling, login |
| `visual_user` | ✅ succeeds | 6 unique | ✅ completes (functional) | checkout, login |

> `visual_user` has pixel-level visual glitches that are functionally invisible
> to DOM assertions; catching those reliably needs visual-regression snapshots
> (`expect(page).toHaveScreenshot()`), which is out of scope here.

## Test cases

**Login (`login.spec.ts`)**
- Data-driven login for all 6 users — asserts who reaches the inventory page and
  that `locked_out_user` is rejected with the exact locked-out message.
- Negative: unknown credentials, missing username, missing password.

**Checkout happy path (`checkout.spec.ts`)**
- `E2E: Complete checkout flow on SauceDemo` — the canonical 6-step journey.
- Repeats the full flow for every checkout-capable user (standard,
  performance_glitch, visual).

**Error handling (`error-handling.spec.ts`)**
- `problem_user`: all product images collapse to one broken source.
- `problem_user`: checkout fails because the last-name field rejects input.
- `error_user`: reaches the overview but the Finish button never completes the order.
- `standard_user`: checkout form enforces a required first name.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run the tests

```bash
npx playwright test                 # run everything (headless)
npx playwright test --headed        # watch it run in a browser
npx playwright test login           # run a single spec file
```

## View the HTML execution report

```bash
npx playwright show-report
```

The report opens at `http://localhost:9323` with per-test steps, timings, and —
for any failed test — the attached screenshot, video, and trace.

## Screenshots, videos, and traces on failure

Configured in [`playwright.config.ts`](playwright.config.ts):

```ts
use: {
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  trace: 'retain-on-failure',
}
```

When a test fails, Playwright writes a PNG screenshot, a `.webm` video, and a
`trace.zip` into `test-results/<test>/` and attaches all three to the HTML
report. Open the failed test in the report to see them, or open a trace
directly with:

```bash
npx playwright show-trace test-results/<failed-test-folder>/trace.zip
```

### See it for yourself

`tests/failure-artifacts.demo.spec.ts` contains a test that fails on purpose. It
is `test.skip`-ped so CI stays green. To watch the artifacts get produced:

```bash
# temporarily change test.skip -> test in that file, then:
npx playwright test failure-artifacts.demo --retries=0
npx playwright show-report
# open the failed test -> Screenshots / Videos / Trace sections are populated
```

Re-skip it afterwards.

## Continuous integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs the
suite on every push and pull request to `main`, and uploads the HTML report as a
build artifact when tests fail.
