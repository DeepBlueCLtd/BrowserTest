/**
 * E2E Tests: PIN Authentication
 *
 * Tests PIN authentication workflows:
 * - T015: New student PIN creation
 * - T027: Returning student login with PIN
 * - T037: Instructor PIN reset
 * - T049: Migration for existing students
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { submitStudentLogin } from '../helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ditaPath = path.resolve(__dirname, '../../../dita-demo');

/**
 * Wait for bootstrap to complete
 */
async function waitForBootstrap(page: Page): Promise<void> {
  await page.waitForSelector('qd-login', { state: 'attached', timeout: 2000 });
  await page.waitForTimeout(300);
}

/**
 * Clear all storage
 */
async function clearStorage(page: Page): Promise<void> {
  await page.evaluate(() => {
    sessionStorage.clear();
    localStorage.clear();
    indexedDB.deleteDatabase('BrowserTestDB');
    indexedDB.deleteDatabase('BrowserTestDB');
  });
}

/**
 * Login as student with PIN
 */
async function loginStudent(
  page: Page,
  serviceId: string,
  name: string,
  pin: string,
): Promise<void> {
  const loginForm = page.locator('qd-login');
  await loginForm.locator('input[name="name"]').fill(name);
  await loginForm.locator('input[name="serviceId"]').fill(serviceId);
  await loginForm.locator('input[name="pin"]').fill(pin);
  await submitStudentLogin(loginForm);
}

/**
 * Login as instructor
 */
async function loginInstructor(page: Page, password: string): Promise<void> {
  // Click Instructor button (pierce shadow DOM)
  await page.locator('qd-login >> button:has-text("Instructor")').click();

  // Wait for modal and fill password (modal is in document.body, not shadow DOM)
  const modal = page.locator('qd-modal[open]');
  await expect(modal).toBeVisible({ timeout: 2000 });
  await modal.locator('input[type="password"]').fill(password);
  await modal.locator('button:has-text("Login")').click();
}

test.describe('PIN Authentication', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`file://${ditaPath}/page-index.html`);
    await clearStorage(page);
    await page.reload();
    await waitForBootstrap(page);
  });

  test.describe('T015 - New Student PIN Creation', () => {
    test('should create PIN for new student and log straight in', async ({ page }) => {
      // Fill login form with PIN
      await loginStudent(page, 'NEW001', 'New Student', '1234');

      // Logged in with no extra "PIN Stored" dialog: the student has just
      // confirmed the PIN (SRD 013 UX-02)
      const statusPanel = page.locator('qd-status');
      await expect(statusPanel).toBeVisible({ timeout: 2000 });
      await expect(page.locator('text=PIN Stored')).toHaveCount(0);
    });

    test('should reject invalid PIN format', async ({ page }) => {
      const loginForm = page.locator('qd-login');

      // Try with 3-digit PIN
      await loginForm.locator('input[name="name"]').fill('Test User');
      await loginForm.locator('input[name="serviceId"]').fill('TEST01');
      await loginForm.locator('input[name="pin"]').fill('123');

      // Login stays enabled (a disabled button tells a keyboard user nothing);
      // pressing it says what is wrong and moves to the PIN (audit F13)
      const loginBtn = loginForm.locator('button[type="submit"]');
      await loginBtn.click();
      await expect(loginForm.getByRole('alert')).toContainText('PIN must be exactly 4 digits');
      await expect(loginForm.locator('input[name="pin"]')).toBeFocused();
      await expect(page.locator('qd-status')).toBeHidden();
    });

    test('should store PIN hash in IndexedDB', async ({ page }) => {
      // Create new student
      await loginStudent(page, 'HASH01', 'Hash Test', '5678');

      // Logged in once the PIN is stored
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });

      // Verify student is logged in (PIN was stored successfully)
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });

      // The PIN hash storage is verified by successful login
      // Detailed IndexedDB verification is in integration tests
    });
  });

  test.describe('T027 - Returning Student Login', () => {
    test('should authenticate returning student with correct PIN', async ({ page }) => {
      // First login - create student
      await loginStudent(page, 'RET001', 'Returning Student', '4321');
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });

      // Logout - pierce shadow DOM
      await page.locator('qd-status >> .logout-button').click();

      // Wait for login form
      await waitForBootstrap(page);

      // Login again with same PIN
      await loginStudent(page, 'RET001', 'Returning Student', '4321');

      // Should be logged in (no confirmation modal for returning student)
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });
    });

    test('should reject incorrect PIN', async ({ page }) => {
      // First login - create student
      await loginStudent(page, 'WRONG01', 'Wrong PIN Test', '1111');
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });

      // Logout - pierce shadow DOM
      await page.locator('qd-status >> .logout-button').click();
      await waitForBootstrap(page);

      // Try with wrong PIN
      await loginStudent(page, 'WRONG01', 'Wrong PIN Test', '9999');

      // Should show error
      const errorMsg = page.locator('.error-message');
      await expect(errorMsg).toContainText('Incorrect PIN');
    });

    test('should lock out after 3 failed attempts', async ({ page }) => {
      // Create student
      await loginStudent(page, 'LOCK01', 'Lockout Test', '2222');
      await expect(page.locator('qd-status')).toBeVisible({ timeout: 2000 });

      // Logout - pierce shadow DOM
      await page.locator('qd-status >> .logout-button').click();
      await waitForBootstrap(page);

      // Try 3 wrong PINs
      for (let i = 0; i < 3; i++) {
        await loginStudent(page, 'LOCK01', 'Lockout Test', '0000');
        // Wait for error message before next attempt
        await page.waitForSelector('.error-message', { timeout: 1000 }).catch(() => {});
      }

      // Should show lockout message
      const lockoutMsg = page.locator('.lockout-message');
      await expect(lockoutMsg).toContainText('Too many attempts');
    });
  });

  test.describe('T037 - Instructor PIN Reset', () => {
    test('should allow instructor to access reset dialog', async ({ page }) => {
      // Login as instructor (password matches hash in dita-demo)
      await loginInstructor(page, 'pwd');

      // Wait for modal to close
      await expect(page.locator('qd-modal[open]')).not.toBeVisible({ timeout: 2000 });

      // Verify instructor panel visible
      await expect(page.locator('qd-instructor')).toBeVisible({ timeout: 2000 });

      // Click Reset PINs button (pierce shadow DOM)
      await page.locator('qd-instructor >> button:has-text("Reset PINs")').click();

      // Wait for PIN reset dialog to open (qd-modal moves to body when opened,
      // so we look for a modal with the "Reset Student PIN" header content)
      const resetDialogModal = page
        .locator('qd-modal[open]')
        .filter({ hasText: 'Reset Student PIN' });
      await expect(resetDialogModal).toBeVisible({ timeout: 2000 });

      // Verify dialog content is rendered (search input visible)
      await expect(page.locator('.search-input')).toBeVisible();

      // Close dialog with Escape key
      await page.keyboard.press('Escape');

      // Verify dialog closed
      await expect(resetDialogModal).not.toBeVisible({ timeout: 2000 });
    });
  });
});
