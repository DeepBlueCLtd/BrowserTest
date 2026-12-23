/**
 * E2E tests for Help Popups
 *
 * The help popup on the login, status and instructor panels, on the published
 * demo over file://. Feature: 008-user-guidance-popups
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { submitStudentLogin } from './helpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const demoPath = path.resolve(__dirname, '../../dita-demo');

async function openFreshPage(page: Page): Promise<void> {
  await page.goto(`file://${demoPath}/Pages/quiz-mcq.html`);
  await page.evaluate(() => {
    sessionStorage.clear();
    indexedDB.deleteDatabase('BrowserTestDB');
  });
  await page.reload();
  await page.locator('qd-login[data-ready]').waitFor({ state: 'attached', timeout: 2000 });
}

async function loginStudent(page: Page): Promise<void> {
  const form = page.locator('qd-login');
  await form.locator('input[name="name"]').fill('Help Student');
  await form.locator('input[name="serviceId"]').fill('HELP01');
  await form.locator('input[name="pin"]').fill('1234');
  await submitStudentLogin(form);
  await expect(page.locator('qd-status')).toBeVisible();
}

async function loginInstructor(page: Page): Promise<void> {
  await page
    .locator('qd-login button')
    .filter({ hasText: /instructor/i })
    .click();
  const password = page.locator('qd-modal[open] input[type="password"]');
  await expect(password).toBeVisible();
  await password.fill('pwd');
  await page.locator('qd-modal[open] button[type="submit"]').click();
  await expect(page.locator('qd-instructor')).toBeVisible();
}

const panels = [
  { name: 'Login', host: 'qd-login', setUp: async () => {}, text: 'Service ID' },
  { name: 'Status', host: 'qd-status', setUp: loginStudent, text: 'Half full' },
  {
    name: 'Instructor',
    host: 'qd-instructor',
    setUp: loginInstructor,
    text: 'Show current answers',
  },
];

// The popup is a native <dialog> inside qd-help-popup's qd-modal
const helpDialog = 'qd-help-popup dialog[open]';

for (const panel of panels) {
  test.describe(`${panel.name} panel help`, () => {
    test.beforeEach(async ({ page }) => {
      await openFreshPage(page);
      await panel.setUp(page);
      await page.locator(`${panel.host} qd-help-trigger button`).click();
      await expect(page.locator(helpDialog)).toBeVisible();
    });

    test('shows the panel’s help', async ({ page }) => {
      await expect(page.locator('qd-help-popup[open] .qd-help-title')).toBeVisible();
      await expect(page.locator('qd-help-popup[open] .qd-help-body')).toContainText(panel.text);
    });

    test('closes on Escape', async ({ page }) => {
      await page.keyboard.press('Escape');
      await expect(page.locator(helpDialog)).not.toBeVisible();
    });

    test('closes on the close button', async ({ page }) => {
      await page.locator('qd-help-popup[open] .close-button').click();
      await expect(page.locator(helpDialog)).not.toBeVisible();
    });

    test('closes on a click outside the popup', async ({ page }) => {
      // The backdrop, in the corner of the page outside the dialog box
      await page.mouse.click(5, 5);
      await expect(page.locator(helpDialog)).not.toBeVisible();
    });
  });
}
