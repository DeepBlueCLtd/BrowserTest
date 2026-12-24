/**
 * The introductory walkthrough on the published demo (spec 014). Its accessibility is checked
 * by accessibility.spec.ts, whose pages have it on show.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { submitStudentLogin } from '../helpers.js';

const demo = (file: string) => `file://${path.resolve('dita-demo', file)}`;
const card = (page: Page) => page.locator('qd-walkthrough .card');
const press = (page: Page, name: string) => card(page).getByRole('button', { name }).click();

async function logIn(page: Page, serviceId = '30012345') {
  const form = page.locator('qd-login');
  await form.locator('input[name="name"]').fill('Jo Bloggs');
  await form.locator('input[name="serviceId"]').fill(serviceId);
  await form.locator('input[name="pin"]').fill('1234');
  await submitStudentLogin(form, '1234');
  // Attached, not visible: a gram page folds the panel away
  await expect(page.locator('qd-status[data-show]')).toBeAttached();
}
async function logOut(page: Page) {
  await page.locator('qd-status .logout-button').click();
  await expect(page.locator('qd-login')).toBeVisible();
}
async function logInInstructor(page: Page) {
  await page.locator('qd-login .instructor-btn').click();
  await page.locator('qd-modal[open] input[type="password"]').fill('pwd');
  await page.locator('qd-modal[open] button[type="submit"]').click();
  await expect(page.locator('qd-instructor')).toBeVisible();
}
/** Whether the card is over any part of an element. */
async function covers(page: Page, selector: string) {
  const a = (await card(page).boundingBox())!;
  const b = (await page.locator(selector).boundingBox())!;
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

test.describe('Walkthrough', () => {
  test('covers logging in, then the course, and the instructor sees both results', async ({
    page,
  }) => {
    test.setTimeout(15000);
    await page.goto(demo('Pages/quiz-mcq.html'));
    await expect(card(page)).toContainText('New here?');
    await press(page, 'Skip');
    await logIn(page);

    await expect(card(page)).toContainText('You are logged in');
    await press(page, 'Show me');
    await expect(card(page)).toContainText('The course');
    await press(page, 'Next');
    await expect(card(page)).toContainText('press Next');
    await press(page, 'Next');
    await press(page, 'Done');
    await expect(card(page)).toHaveCount(0);
    await logOut(page);

    await logInInstructor(page);
    await expect(card(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'View All Scores' }).click();
    // The table is drawn just before the dialog opens; Escape is only heard after
    await expect(page.locator('.walkthrough-cell')).toBeVisible();
    await expect(page.locator('.walkthrough-cell')).toHaveText(
      /Before login: Skipped\s+After login: Completed/,
    );
    await page.keyboard.press('Escape');
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    const csv = readFileSync(await (await download).path(), 'utf8');
    expect(csv).toMatch(/30012345,Jo Bloggs,.*,,Before login,Skipped,,.*,walkthrough,,/);
    expect(csv).toMatch(/30012345,Jo Bloggs,.*,,After login,Completed,,.*,walkthrough,,/);
  });

  test('carries on over pages, and is not offered again once closed', async ({ page }) => {
    test.setTimeout(15000);
    await page.goto(demo('Pages/quiz-mcq.html'));
    await logIn(page);
    await press(page, 'Show me');
    await press(page, 'Next');
    await page.goto(demo('Pages/quiz-numeric.html'));
    await expect(card(page)).toContainText('Answering');
    await press(page, 'Close the walkthrough');
    await expect(card(page)).toHaveCount(0);

    await page.goto(demo('Pages/quiz-mcq.html'));
    await expect(page.locator('qd-status')).toBeVisible();
    await page.waitForTimeout(400);
    await expect(card(page)).toHaveCount(0);

    // Still there for the asking
    await page.locator('qd-status qd-help-trigger').click();
    await page.getByRole('button', { name: 'Show the walkthrough' }).click();
    await expect(card(page)).toBeFocused();
  });

  test('never covers the login panel, or the Back and Next bar', async ({ page }) => {
    await page.goto(demo('Pages/quiz-mcq.html'));
    expect(await covers(page, 'qd-login')).toBe(false);
    await logIn(page);
    await expect(card(page)).toContainText('You are logged in');
    for (const next of ['Show me', 'Next', 'Next']) {
      await expect.poll(() => covers(page, '.lx-step-foot')).toBe(false);
      await press(page, next);
    }
    await expect.poll(() => covers(page, '.lx-step-foot')).toBe(false);
  });

  test('finds the folded list on a gram page', async ({ page }) => {
    await page.goto(demo('Pages/gram-1.html'));
    await logIn(page);
    await press(page, 'Show me');
    await expect(card(page)).toContainText('folded');
    await expect(page.locator('qd-walkthrough .ring')).toBeVisible();
  });

  test('stays off pages outside the assessment', async ({ page }) => {
    await page.goto(demo('index.html'));
    await page.waitForTimeout(400);
    await expect(card(page)).toHaveCount(0);
  });
});
