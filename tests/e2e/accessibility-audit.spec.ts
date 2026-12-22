/**
 * E2E Test: fixes from the December 2026 accessibility audit (Orca screen
 * reader, axe-core over every state and look, keyboard, 320 px, high contrast).
 * The findings are numbered F1 to F17 in
 * docs/system/maintainers/accessibility.md; each test names the one it pins.
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { submitStudentLogin } from './helpers.js';
import { chooseOption } from './helpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const demoPath = path.resolve(__dirname, '../../dita-demo');
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

async function open(page: Page, file: string): Promise<void> {
  await page.goto(`file://${demoPath}/${file}`);
  await page.locator('qd-login[data-ready]').waitFor({ state: 'attached' });
}

async function loginStudent(page: Page): Promise<void> {
  const login = page.locator('qd-login');
  await login.locator('input[name="name"]').fill('Ally Access');
  await login.locator('input[name="serviceId"]').fill('30055555');
  await login.locator('input[name="pin"]').fill('2468');
  await submitStudentLogin(login);
  await expect(page.locator('qd-status')).toBeVisible();
}

async function loginInstructor(page: Page): Promise<void> {
  await page
    .locator('qd-login button')
    .filter({ hasText: /instructor/i })
    .click();
  await page.locator('qd-modal[open] input[type="password"]').fill('pwd');
  await page.locator('qd-modal[open] button[type="submit"]').click();
  await expect(page.locator('qd-instructor')).toBeVisible();
}

/** WCAG 2.0 to 2.2 A and AA violations rated critical or serious. */
async function seriousViolations(page: Page, rules?: string[]): Promise<string[]> {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async (only) => {
    const axe = (window as unknown as { axe: { run: (...a: unknown[]) => Promise<unknown> } }).axe;
    const result = (await axe.run(document, {
      runOnly: only ?? ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
    })) as {
      violations: {
        id: string;
        impact: string | null;
        nodes: { target: unknown[]; failureSummary?: string }[];
      }[];
    };
    return result.violations
      .filter((v) => v.impact === 'critical' || v.impact === 'serious')
      .flatMap((v) =>
        v.nodes.map(
          (n) =>
            `${v.id}: ${JSON.stringify(n.target)} ${(n.failureSummary ?? '').split('\n')[1] ?? ''}`,
        ),
      );
  }, rules ?? null);
}

/** The stored answer to the first question of a page, read from IndexedDB. */
async function firstAnswer(page: Page, pageId: string) {
  return page.evaluate(
    (id) =>
      new Promise<{ answer: string; attempts?: number } | null>((resolve) => {
        const req = indexedDB.open('BrowserTestDB');
        req.onsuccess = () => {
          const db = req.result;
          const store = db.transaction('students').objectStore('students');
          const all = store.getAll();
          all.onsuccess = () => {
            const records = all.result as {
              pages: Record<string, { answers: { answer: string; attempts?: number }[] }>;
            }[];
            resolve(records[0]?.pages[id]?.answers[0] ?? null);
          };
        };
      }),
    pageId,
  );
}

test.describe('Accessibility audit fixes (December 2026)', () => {
  test.beforeEach(async ({ page }) => {
    // Dialogs open without their fade, so axe never measures text mid-fade
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'Pages/quiz-mcq.html');
    await page.evaluate(() => {
      sessionStorage.clear();
      indexedDB.deleteDatabase('BrowserTestDB');
    });
  });

  test('F1: arrowing through the options counts one attempt, made on leaving it', async ({
    page,
  }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await loginStudent(page);
    await page.locator('table.qd-quiz .lx-options input').first().focus();
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown']) await page.keyboard.press(key);
    await page.waitForTimeout(400);
    await expect(page.locator('.qd-answer-feedback')).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect.poll(() => firstAnswer(page, 'quiz-mcq')).toMatchObject({ attempts: 1 });
    await expect(page.locator('.qd-answer-feedback').first()).toBeVisible();
  });

  test('F2: analysis text boxes in one row have different names', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/analysis-contact.html');
    await loginStudent(page);
    const names = await page.getByRole('textbox').evaluateAll((boxes) =>
      boxes.slice(0, 3).map((b) =>
        (b.getAttribute('aria-labelledby') ?? '')
          .split(' ')
          .map((id) => document.getElementById(id)?.textContent?.trim())
          .join(' '),
      ),
    );
    expect(new Set(names).size).toBe(3);
    expect(names[0]).toMatch(/^C-001 /);
  });

  test('F3: the numeric answer box shows a focus outline', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-numeric.html');
    await loginStudent(page);
    const input = page.locator('table.qd-quiz input').first();
    await input.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const outline = await input.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });

  test('F4: a wrong instructor password is announced and tied to the field', async ({ page }) => {
    await open(page, 'page-index.html');
    await page
      .locator('qd-login button')
      .filter({ hasText: /instructor/i })
      .click();
    const field = page.locator('qd-modal[open] input[type="password"]');
    await field.fill('nope');
    await page.locator('qd-modal[open] button[type="submit"]').click();
    const alert = page.locator('qd-modal[open]').getByRole('alert');
    await expect(alert).toHaveText('Incorrect password');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    const describedBy = await field.getAttribute('aria-describedby');
    expect(describedBy).toBe(await alert.getAttribute('id'));
  });

  test('F5: page badges say their state in words, in High Contrast too', async ({ page }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    await loginStudent(page);
    await chooseOption(page.locator('table.qd-quiz select').first(), 2);
    await expect(page.locator('.qd-answer-feedback').first()).toBeVisible();
    await open(page, 'page-index.html');
    const started = page.locator('a.quizPageBtn[href$="quiz-mcq.html"]');
    await expect(started).toHaveAccessibleName(/MCQ Questions Only\W+In progress$/);
    await expect(page.locator('a.quizPageBtn[href$="quiz-numeric.html"]')).toHaveAccessibleName(
      /not started/i,
    );
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(page.locator('.lx-row').filter({ has: started }).locator('small')).toHaveText(
      /^1 of \d+ answered/,
    );
  });

  test('F6: a warning with "Stay logged in" comes before the idle logout', async ({ page }) => {
    test.setTimeout(15000);
    await page.clock.install();
    await open(page, 'Pages/quiz-mcq.html');
    await loginStudent(page);
    // Let the login's own activity settle first (it extends the session)
    await page.clock.runFor(10_000);
    await page.clock.runFor(9 * 60_000 + 5_000);
    const warning = page.getByRole('alertdialog');
    await expect(warning).toBeVisible();
    await warning.getByRole('button', { name: 'Stay logged in' }).click();
    await page.clock.runFor(9 * 60_000 + 30_000);
    await expect(page.locator('qd-status')).toBeVisible();
  });

  test('F7: show current answers marks right and wrong in text, with enough contrast', async ({
    page,
  }) => {
    test.setTimeout(20000);
    await open(page, 'Pages/quiz-mcq.html');
    await loginStudent(page);
    await chooseOption(page.locator('table.qd-quiz select').nth(0), 1);
    await chooseOption(page.locator('table.qd-quiz select').nth(1), 1);
    await expect(page.locator('.qd-answer-feedback')).toHaveCount(2);
    await page.locator('qd-status button', { hasText: /logout/i }).click();
    await loginInstructor(page);
    await page.locator('qd-instructor input[type="checkbox"]').check();
    const answers = page.locator('qd-student-answers');
    await expect(answers.first()).toContainText('✓');
    await expect(answers.nth(1)).toContainText('✗');
    expect(await seriousViolations(page, ['color-contrast'])).toEqual([]);
    await open(page, 'Pages/analysis-contact.html');
    expect(await seriousViolations(page, ['color-contrast'])).toEqual([]);
  });

  test('F8, F14, F16: instructor dialogs pass axe and name every Reset button', async ({
    page,
  }) => {
    test.setTimeout(20000);
    await open(page, 'Pages/quiz-mcq.html');
    await loginStudent(page);
    await page.locator('qd-status button', { hasText: /logout/i }).click();
    await loginInstructor(page);
    await page.locator('qd-instructor button', { hasText: 'Reset PINs' }).click();
    await expect(page.getByRole('button', { name: 'Reset PIN for Ally Access' })).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await page.locator('qd-instructor button', { hasText: /erase/i }).click();
    const dialog = page.getByRole('dialog', { name: 'Confirm Data Deletion' });
    await expect(dialog).toBeVisible();
    expect(await seriousViolations(page)).toEqual([]);
  });

  test('F9: help and build-information buttons are at least 24 px', async ({ page }) => {
    await open(page, 'Pages/quiz-mcq.html');
    for (const host of ['qd-help-trigger', 'qd-build-info']) {
      const box = await page.locator(`qd-login ${host} [aria-label]`).first().boundingBox();
      expect(box?.width).toBeGreaterThanOrEqual(24);
      expect(box?.height).toBeGreaterThanOrEqual(24);
    }
  });

  test('F10: the logged-out login card reflows at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page, 'Pages/quiz-mcq.html');
    const result = await page.evaluate(() => {
      const help = document
        .querySelector('qd-login')
        ?.shadowRoot?.querySelector('qd-help-trigger')
        ?.getBoundingClientRect();
      return {
        sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        helpRight: help?.right ?? 0,
      };
    });
    expect(result.sideways).toBe(false);
    expect(result.helpRight).toBeLessThanOrEqual(320);
  });

  test('F12: the login fields have visible labels, and the confirm step is named', async ({
    page,
  }) => {
    test.setTimeout(15000);
    await open(page, 'Pages/quiz-mcq.html');
    const login = page.locator('qd-login');
    await expect(login.getByLabel('Name', { exact: true })).toBeVisible();
    await expect(login.getByLabel('Service ID', { exact: true })).toBeVisible();
    await expect(login.getByLabel('PIN (4 digits)', { exact: true })).toBeVisible();
    await expect(login.locator('label', { hasText: 'Service ID' })).toBeVisible();
    await login.locator('input[name="name"]').fill('Ally Access');
    await login.locator('input[name="serviceId"]').fill('30055555');
    await login.locator('input[name="pin"]').fill('2468');
    await login.locator('button.login-btn').click();
    await expect(login.getByLabel('Confirm PIN', { exact: true })).toBeVisible();
  });

  test('F13: Login with a missing field says what is wrong and moves to it', async ({ page }) => {
    await open(page, 'Pages/quiz-mcq.html');
    const login = page.locator('qd-login');
    await login.locator('input[name="name"]').fill('Ally Access');
    await login.locator('button.login-btn').click();
    await expect(login.locator('input[name="serviceId"]')).toBeFocused();
    await expect(login.locator('input[name="serviceId"]')).toHaveAttribute('aria-invalid', 'true');
  });
});
