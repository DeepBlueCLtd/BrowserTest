import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for E2E testing
 * The specs open the published demo (dita-demo/) over file://.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // A test that passes only on a retry fails the run: retries keep one slow CI
  // runner from failing a PR, but a flaky test is reported, not hidden.
  failOnFlakyTests: !!process.env.CI,
  workers: process.env.CI ? 2 : undefined, // Use 2 workers in CI for faster execution
  // 'html' alone starts a report server at the end of every local run and never
  // exits, which hangs scripted/CI-style invocations. 'list' gives live output;
  // the HTML report is still written to playwright-report/ but never auto-served.
  reporter: [['list'], ['html', { open: 'never' }]],

  // Global timeout for each test (5 seconds - SPA operations take <2s)
  timeout: 5000,

  // Assertion timeout (2 seconds max for expect() calls)
  expect: {
    timeout: 2000,
  },

  use: {
    baseURL: 'file://',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Action timeout (clicks, fills, etc.) - 2 seconds max per action
    actionTimeout: 2000,
    // Navigation timeout (page.goto) - 2 seconds max per navigation
    navigationTimeout: 2000,
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Default browser security, as students and instructors run it: the
        // specs open dita-demo/ over file:// and need no relaxed flags.
        ...(process.env.PW_CHROMIUM_PATH
          ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } }
          : {}),
      },
    },
    // The course cannot run in Firefox, and says so: only that message is tested there. CI
    // runs this; locally it needs `npx playwright install firefox`, then `npm run test:e2e:firefox`.
    {
      name: 'firefox',
      testMatch: 'firefox-message.spec.ts',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
