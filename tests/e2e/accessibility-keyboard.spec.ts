/**
 * E2E Test: accessibility checks beyond axe-core (issue #124)
 *
 * The WCAG 2.1 AA audit (docs/system/maintainers/accessibility.md)
 * found faults that axe-core cannot see. These pin the fixes:
 * - focus after logging in (2.4.3 Focus Order);
 * - dialogs close on Escape and give focus back (2.1.2, 2.4.3);
 * - reflow at 320 CSS px, which is 1280 px at 400% zoom (1.4.10);
 * - contrast of the "Correct" feedback, a state the axe run did not reach (1.4.3).
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { chooseOption } from './helpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const demoPath = path.resolve(__dirname, '../../dita-demo');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

async function open(page: Page, file: string): Promise<void> {
  await page.goto(`file://${demoPath}/${file}`);
  await page.locator('qd-login[data-ready]').waitFor({ state: 'attached' });
}

/** The focused element, followed through shadow roots: "TAG.class" for each level. */
async function focusPath(page: Page): Promise<string> {
  return page.evaluate(() => {
    const parts: string[] = [];
    let el: Element | null = document.activeElement;
    while (el) {
      parts.push(
        `${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(' ')[0]}` : ''}`,
      );
      el = el.shadowRoot?.activeElement ?? null;
    }
    return parts.join(' > ');
  });
}

/** Log in as a new student using the keyboard only. */
async function keyboardStudentLogin(page: Page): Promise<void> {
  await page.locator('qd-login input[name="name"]').focus();
  await page.keyboard.type('Kay Board');
  await page.keyboard.press('Tab');
  await page.keyboard.type('30012345');
  await page.keyboard.press('Tab');
  await page.keyboard.type('1357');
  await page.keyboard.press('Enter');
  await expect(page.locator('qd-login button.login-btn')).toHaveText(/Confirm/);
  await page.keyboard.type('1357');
  await page.keyboard.press('Enter');
  await expect(page.locator('qd-status')).toBeVisible();
}

async function instructorLogin(page: Page): Promise<void> {
  await page
    .locator('qd-login button')
    .filter({ hasText: /instructor/i })
    .focus();
  await page.keyboard.press('Enter');
  await page.locator('qd-modal[open] input[type="password"]').waitFor();
  await page.keyboard.type('pwd');
  await page.keyboard.press('Enter');
  await expect(page.locator('qd-instructor')).toBeVisible();
}

/** Page scrolls sideways, and the right edge of the element, at the current viewport. */
async function overflow(page: Page, selector: string, inner?: string) {
  return page.evaluate(
    ([sel, innerSel]) => {
      const host = document.querySelector(sel);
      const target = innerSel ? host?.shadowRoot?.querySelector(innerSel) : host;
      return {
        scrollsSideways:
          document.documentElement.scrollWidth > document.documentElement.clientWidth,
        right: target?.getBoundingClientRect().right ?? 0,
        viewport: document.documentElement.clientWidth,
      };
    },
    [selector, inner ?? ''] as const,
  );
}

test.describe('Accessibility: keyboard, focus, reflow (issue #124)', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 'Pages/quiz-mcq.html');
    await page.evaluate(() => {
      sessionStorage.clear();
      indexedDB.deleteDatabase('BrowserTestDB');
    });
  });

  test('student login by keyboard leaves focus on the status panel, not the page', async ({
    page,
  }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await keyboardStudentLogin(page);
    await expect.poll(() => focusPath(page)).toContain('qd-status');
  });

  test('instructor login by keyboard leaves focus in the instructor panel', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'page-index.html');
    await instructorLogin(page);
    await expect.poll(() => focusPath(page)).toContain('qd-instructor');
  });

  test('Escape closes the instructor login and returns focus to its button', async ({ page }) => {
    await open(page, 'page-index.html');
    const button = page.locator('qd-login button').filter({ hasText: /instructor/i });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => focusPath(page)).toContain('input');
    await page.keyboard.press('Escape');
    await expect(page.locator('qd-modal[open]')).toHaveCount(0);
    await expect.poll(() => focusPath(page)).toMatch(/qd-instructor-login > button/);
  });

  test('the student status panel reflows at 320 px: no sideways scroll, Logout on screen', async ({
    page,
  }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await keyboardStudentLogin(page);
    await page.setViewportSize({ width: 320, height: 800 });
    const result = await overflow(page, 'qd-status', '.logout-button');
    expect(result.scrollsSideways).toBe(false);
    expect(result.right).toBeLessThanOrEqual(result.viewport);
  });

  test('the instructor toolbar reflows at 320 px: no sideways scroll', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await instructorLogin(page);
    await page.setViewportSize({ width: 320, height: 800 });
    const result = await overflow(page, 'qd-instructor');
    expect(result.scrollsSideways).toBe(false);
    expect(result.right).toBeLessThanOrEqual(result.viewport);
  });

  test('"Correct" feedback text meets 4.5:1 contrast on its green cell', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await keyboardStudentLogin(page);
    // The first question's answer is option 1
    await chooseOption(page.locator('table.qd-quiz select').first(), 1);
    await expect(page.locator('.qd-answer-correct .qd-answer-feedback').first()).toBeVisible();
    await page.addScriptTag({ path: axePath });
    const violations = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: { run: (...a: unknown[]) => Promise<unknown> } })
        .axe;
      const result = (await axe.run(document, { runOnly: ['color-contrast'] })) as {
        violations: { nodes: { html: string }[] }[];
      };
      return result.violations.flatMap((v) => v.nodes.map((n) => n.html));
    });
    expect(violations).toEqual([]);
  });
});
