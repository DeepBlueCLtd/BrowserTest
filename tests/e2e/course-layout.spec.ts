/**
 * The template's layout (dita/template/course-map/): the course on the left, one step at a
 * time for students, the class's figures and the answer sheet for instructors.
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { chooseOption, openQuestion, submitStudentLogin } from './helpers';

const demo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dita-demo');

async function open(page: Page, file: string): Promise<void> {
  await page.goto(`file://${demo}/${file}`);
  await page.locator('qd-login[data-ready]').waitFor({ state: 'attached' });
}

async function loginStudent(page: Page, name = 'Ann Lee', id = 'LAY01'): Promise<void> {
  const form = page.locator('qd-login');
  await form.locator('input[name="name"]').fill(name);
  await form.locator('input[name="serviceId"]').fill(id);
  await form.locator('input[name="pin"]').fill('1234');
  await submitStudentLogin(form);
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

test.describe('Course layout', () => {
  test.beforeEach(async ({ page }) => {
    test.setTimeout(15_000);
    await open(page, 'Pages/quiz-mcq.html');
    await page.evaluate(() => {
      sessionStorage.clear();
      indexedDB.deleteDatabase('BrowserTestDB');
    });
    await open(page, 'Pages/quiz-mcq.html');
  });

  test('keeps the course list and the panels to the Assessment area', async ({ page }) => {
    await loginStudent(page);
    const outside = ['index', 'Introduction/seven-questions', 'Introduction/feedback'];
    for (const file of outside) {
      await page.goto(`file://${demo}/${file}.html`);
      await expect(page.locator('.wh_top_menu a').first()).toBeVisible();
      await page.waitForTimeout(300); // long enough for the quiz script to have added its panels
      await expect(page.locator('.lx-rail, qd-login, qd-status, qd-instructor')).toHaveCount(0);
      const [bar, main] = await Promise.all([
        page.locator('header.wh_header').boundingBox(),
        page.locator('.wh_content_area, #wh_topic_container').first().boundingBox(),
      ]);
      expect(bar?.width).toBe(page.viewportSize()?.width);
      expect(main?.width).toBe(bar?.width);
    }
    await expect(page.locator('.wh_top_menu [aria-current="page"]')).toHaveText('Feedback');
    // The way back, still logged in; the contents page and a page with nothing to answer are inside
    await page.getByRole('link', { name: 'Assessment', exact: true }).first().click();
    await expect(page.locator('.lx-rail')).toBeVisible();
    await expect(page.locator('qd-status')).toBeVisible();
    await open(page, 'Pages/SubjectDetail.html');
    await expect(page.locator('.lx-rail')).toBeVisible();
    await expect(page.locator('qd-status')).toBeVisible();
  });

  test('still logs an idle student out on a page without the panels', async ({ page }) => {
    await loginStudent(page);
    await page.evaluate(() => {
      const session = JSON.parse(sessionStorage.getItem('qd/session') ?? '{}') as {
        expiresAt: string;
      };
      session.expiresAt = new Date(Date.now() + 2500).toISOString();
      sessionStorage.setItem('qd/session', JSON.stringify(session));
    });
    await page.goto(`file://${demo}/Introduction/feedback.html`);
    await expect(page.locator('qd-timeout-warning')).toHaveCount(1);
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('qd/session')), { timeout: 6000 })
      .toBeNull();
  });

  test('lists the course on its own pages and marks where you are', async ({ page }) => {
    const list = page.locator('.lx-rail-list > li > a');
    await expect(list).toHaveCount(11);
    await expect(page.locator('.lx-rail-list [aria-current="page"]')).toContainText(
      'MCQ Questions Only',
    );
    const last = list.last();
    const title = (await last.getAttribute('title')) ?? '';
    await last.click();
    await expect(page.locator('h1')).toHaveText(title);
    await expect(list.last()).toHaveAttribute('aria-current', 'page');
  });

  test('takes a student through a page one question at a time, and on to the next', async ({
    page,
  }) => {
    await loginStudent(page);
    const shown = page.locator('table.qd-quiz tbody tr:visible');
    const next = page.locator('.lx-next-step');
    const total = await page.locator('table.qd-quiz tbody tr').count();
    await expect(shown).toHaveCount(1);
    await expect(page.locator('.lx-where')).toHaveText(`Question 1 of ${total}`);

    await chooseOption(page.locator('.qd-quiz-input').first(), 1);
    await expect(page.locator('.qd-answer-feedback:visible')).toBeVisible();
    const here = page.locator('.lx-rail-list [aria-current="page"]');
    await expect(here).toContainText(`1/${total}`);
    await expect(here).toContainText('In progress');

    for (let n = 2; n <= total; n++) {
      await next.click();
      await expect(page.locator('.lx-where')).toHaveText(`Question ${n} of ${total}`);
      await expect(shown).toHaveCount(1);
    }
    await expect(next).toContainText('Next page');
    await next.click();
    await expect(page).not.toHaveURL(/quiz-mcq/);
  });

  // The same rule as the quiz script's own page state: answered is not enough
  test('calls a page complete only when every answer is right', async ({ page }) => {
    await loginStudent(page);
    const inputs = page.locator('.qd-quiz-input');
    const here = page.locator('.lx-rail-list [aria-current="page"]');
    const correct = page.locator('.qd-answer-correct .qd-answer-feedback:visible');
    for (let q = 0; q < (await inputs.count()); q++) {
      await expect(here).not.toContainText('Complete');
      await openQuestion(inputs.nth(q));
      for (let option = 1; !(await correct.isVisible()); option++) {
        await chooseOption(inputs.nth(q), option);
        await page.waitForTimeout(200); // the mark for this option
      }
    }
    await expect(here).toContainText('Complete');
  });

  test("shows nothing of a student's results after they log out", async ({ page }) => {
    await loginStudent(page);
    await chooseOption(page.locator('.qd-quiz-input').first(), 1);
    await expect(page.locator('#question-1')).toHaveAttribute('data-state', 'correct');
    await page.locator('qd-status .logout-button').click();
    await expect(page.locator('qd-login')).toBeVisible();
    await expect(page.locator('#question-1')).toHaveAttribute('data-state', 'empty');
    await expect(page.locator('.lx-rail-list')).not.toContainText(/In progress|1\/5/);
  });

  test('shows the whole page when asked', async ({ page }) => {
    await loginStudent(page);
    await page.getByRole('button', { name: 'Show the whole page' }).click();
    await expect(page.locator('table.qd-quiz tbody tr:visible')).toHaveCount(
      await page.locator('table.qd-quiz tbody tr').count(),
    );
    await page.getByRole('button', { name: 'One step at a time' }).click();
    await expect(page.locator('table.qd-quiz tbody tr:visible')).toHaveCount(1);
  });

  test('checks a typed answer before moving on from it', async ({ page }) => {
    await loginStudent(page);
    await page.goto(`file://${demo}/Pages/quiz-numeric.html`);
    await page.locator('input.qd-quiz-input').first().fill('1');
    const next = page.locator('.lx-next-step');
    await expect(next).toHaveText('Check answer');
    await next.click();
    await expect(page.locator('.qd-answer-feedback:visible')).toBeVisible();
    await expect(page.locator('.lx-where')).toContainText('Question 1 ');
    await next.click();
    await expect(page.locator('.lx-where')).toContainText('Question 2 ');
  });

  test('gives an instructor the class by page, and never a student', async ({ page }) => {
    await loginStudent(page);
    await chooseOption(page.locator('.qd-quiz-input').nth(0), 1); // right
    await expect(page.locator('.qd-answer-feedback:visible')).toContainText('Correct');
    await chooseOption(page.locator('.qd-quiz-input').nth(1), 2); // wrong
    await expect(page.locator('.qd-answer-feedback:visible')).toContainText('Incorrect');
    await page.goto(`file://${demo}/page-index.html`);
    await expect(page.locator('.lx-class')).toBeHidden();
    await page.locator('qd-status .logout-button').click();
    await loginInstructor(page);
    const line = page.locator('.lx-matrix tbody tr').filter({ hasText: 'Ann Lee' });
    await expect(line).toContainText('50%*');
  });

  // The layout's colours reach the panels just after they are drawn; a fade between the two
  // sets was unreadable half way, and failed the contrast check when it caught it
  test('draws the Instructor button in its own colours at once, with no fade', async ({ page }) => {
    await page.addInitScript(() => {
      const seen = { fades: 0 };
      Object.assign(window, { seen });
      const look = (): void => {
        const button = document
          .querySelector('qd-login')
          ?.shadowRoot?.querySelector('qd-instructor-login')?.shadowRoot;
        seen.fades = Math.max(seen.fades, button?.getAnimations().length ?? 0);
        requestAnimationFrame(look);
      };
      look();
    });
    await open(page, 'Pages/quiz-mcq.html');
    await page.waitForTimeout(700); // long enough for the layout's last redraw and any fade
    expect(await page.evaluate(() => (window as never as { seen: object }).seen)).toEqual({
      fades: 0,
    });
  });

  test('puts the answer sheet to the right of the gram for an instructor', async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await open(page, 'Pages/gram-1.html');
    await loginInstructor(page);
    const gram = await page.locator('.gram-frame-container').first().boundingBox();
    const sheet = await page.locator('.lx-stage').boundingBox();
    if (!gram || !sheet) throw new Error('gram or answer sheet not on screen');
    expect(sheet.x).toBeGreaterThanOrEqual(gram.x + gram.width - 1);
    expect(sheet.y).toBeLessThan(gram.y + gram.height);
    await expect(page.locator('.lx-stage table.qd-quiz tbody tr:visible')).toHaveCount(
      await page.locator('table.qd-quiz tbody tr').count(),
    );
  });

  test('keeps the home page tiles apart and inside the window', async ({ page }) => {
    for (const width of [360, 800, 1200, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`file://${demo}/index.html`);
      const tiles = await page.locator('.wh_tile').evaluateAll((els) =>
        els.map((el) => {
          const { left, right, top } = el.getBoundingClientRect();
          return { left, right, top };
        }),
      );
      expect(tiles.length).toBeGreaterThan(1);
      tiles.forEach((tile, i) => {
        const next = tiles[i + 1];
        expect(tile.right, `tile ${i + 1} at ${width} px`).toBeLessThanOrEqual(width);
        if (next?.top === tile.top) expect(next.left - tile.right).toBeGreaterThan(8);
      });
    }
  });

  // AUTHORS.md: uncomment a line in browsertest-theme.css and publish again
  test("lets an author's own colour win over the template's", async ({ page }) => {
    const accent = (): Promise<string> =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--qd-color-primary').trim(),
      );
    expect(await accent()).not.toBe('#123456');
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = ':root { --qd-color-primary: #123456; }';
      document.head.prepend(style); // the weakest place it could load
    });
    expect(await accent()).toBe('#123456');
  });

  test('still works as an ordinary page if the layout script does not load', async ({ page }) => {
    await page.route(/course-map\/(layout|head)\.js/, (route) => route.abort());
    await open(page, 'Pages/quiz-mcq.html');
    await expect(page.locator('.lx-rail')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
    await loginStudent(page);
    await page.locator('select.qd-quiz-input').first().selectOption({ index: 1 });
    await expect(page.locator('.qd-answer-feedback').first()).toBeVisible();
  });
});
