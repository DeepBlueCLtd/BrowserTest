/**
 * The template's layout (dita/template/course-map/): the course on the left, one step at a
 * time for students, the class's figures and the answer sheet for instructors.
 */

import { test, expect, type Page } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';
import { chooseOption, submitStudentLogin } from './helpers';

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

async function logout(page: Page): Promise<void> {
  await page.locator('qd-status .logout-button').click();
  await expect(page.locator('qd-login')).toBeVisible();
}

/** The right option for each question on Pages/quiz-mcq.html (dita/dita/Pages/quiz-mcq.dita). */
const MCQ_RIGHT = [1, 3, 1, 1, 2];

/** Answer one multiple-choice question, wait for its mark, and check it is the one expected. */
async function answer(page: Page, question: number, right: boolean): Promise<void> {
  const key = MCQ_RIGHT[question - 1] ?? 0;
  await chooseOption(page.locator('.qd-quiz-input').nth(question - 1), right ? key : (key % 4) + 1);
  await expect(page.locator(`#question-${question}`)).toHaveAttribute(
    'data-state',
    right ? 'correct' : 'incorrect',
  );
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

  test('draws every button and field of the panels in the course font', async ({ page }) => {
    /** The first font of each control, however deep in Shadow DOM, bar the two round icons. */
    const fonts = (): Promise<string[]> =>
      page.evaluate(() => {
        const found = new Set<string>();
        const visit = (from: ParentNode): void => {
          from.querySelectorAll('*').forEach((el) => {
            if (el.shadowRoot) visit(el.shadowRoot);
            const icon =
              el.getRootNode() instanceof ShadowRoot && el.textContent?.trim().length === 1;
            if (!el.matches('button, input:not([type="checkbox"])') || icon) return;
            found.add(getComputedStyle(el).fontFamily.split(',')[0]?.replace(/["']/g, '') ?? '');
          });
        };
        document.querySelectorAll('qd-login, qd-status, qd-instructor').forEach((panel) => {
          if (panel.shadowRoot) visit(panel.shadowRoot);
        });
        return [...found];
      });
    expect(await fonts()).toEqual(['Figtree']);
    await loginStudent(page);
    expect(await fonts()).toEqual(['Figtree']);
    await logout(page);
    await loginInstructor(page);
    expect(await fonts()).toEqual(['Figtree']);
  });

  test('makes the question the largest text, and Next the only solid accent', async ({ page }) => {
    await loginStudent(page);
    const size = (selector: string): Promise<number> =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const fill = (selector: string): Promise<string> =>
      page.locator(selector).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await size('h1')).toBe(20); // Oxygen's own rule for a topic title must not win
    expect(await size('#question-1 .lx-q-text')).toBe(24);
    expect(await size('#question-1 .lx-option')).toBe(18); // the owner's choice
    expect(await fill('.lx-rail-list a[aria-current]')).not.toBe(await fill('.lx-next-step'));
    // Option numbers are one width, so the options' text lines up
    const lefts = await page
      .locator('#question-1 .lx-option-text')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left * 10)));
    expect(new Set(lefts).size).toBe(1);
  });

  test('still shows the current step when the list is folded to its marks', async ({ page }) => {
    await loginStudent(page);
    await page.getByRole('button', { name: 'Hide list' }).click();
    const fills = await page
      .locator('.lx-steps button')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    expect(fills[0]).not.toBe(fills[1]);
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

  // Stacked, the list and login are taller than the window; they must scroll away with the page
  for (const [width, height] of [
    [1280, 540],
    [390, 664],
  ] as const) {
    test(`opens any page from the list in a ${width} by ${height} window`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page, 'Pages/quiz-mcq.html');
      await page.locator('qd-walkthrough').getByRole('button', { name: 'Skip' }).click();
      const link = page.locator('.lx-rail-list > li > a').last();
      const title = (await link.getAttribute('title')) ?? '';
      // Scroll once, as a person would: click() hunts for a scroll position that happens to work
      await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const box = await link.boundingBox();
      if (!box) throw new Error('link not on screen');
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await expect(page.locator('h1')).toHaveText(title);
    });
  }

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
    const here = page.locator('.lx-rail-list [aria-current="page"]');
    for (let q = 1; q <= MCQ_RIGHT.length; q++) await answer(page, q, q === 1);
    await expect(here).toContainText('5/5'); // all answered, one right
    await expect(here).toContainText('In progress');
    await expect(here).not.toContainText('Complete');

    for (let q = 2; q <= MCQ_RIGHT.length; q++) {
      await expect(here).not.toContainText('Complete');
      await answer(page, q, true);
    }
    await expect(here).toContainText('Complete');
    await expect(here).not.toContainText('In progress');
  });

  test("shows nothing of a student's results after they log out", async ({ page }) => {
    await loginStudent(page);
    await chooseOption(page.locator('.qd-quiz-input').first(), 1);
    await expect(page.locator('#question-1')).toHaveAttribute('data-state', 'correct');
    await logout(page);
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

  test('counts the class by first tries, not by where they ended up', async ({ page }) => {
    await loginStudent(page);
    await answer(page, 1, true);
    await answer(page, 2, false);
    await answer(page, 2, true); // right in the end, but not first time
    await logout(page);
    await loginStudent(page, 'Bob Ray', 'LAY02');
    await answer(page, 1, false);
    await logout(page);

    await loginInstructor(page);
    // Three questions answered between them, one of them right first time
    await expect(page.locator('.lx-rail-list [aria-current="page"]')).toContainText('33%');
    await page.goto(`file://${demo}/page-index.html`);
    const lines = page.locator('.lx-matrix tbody tr');
    await expect(lines).toHaveCount(3);
    await expect(lines.filter({ hasText: 'Ann Lee' })).toContainText('50%*');
    await expect(lines.filter({ hasText: 'Bob Ray' })).toContainText('0%*');
    await expect(lines.filter({ hasText: 'Whole class' })).toContainText('33%');
  });

  test('shows an instructor what the class answered to each question', async ({ page }) => {
    await loginStudent(page);
    await answer(page, 1, true);
    await page.goto(`file://${demo}/Pages/quiz-numeric.html`);
    const typed = page.locator('input.qd-quiz-input').first();
    await typed.fill('-120.5');
    await typed.press('Enter');
    await expect(page.locator('#question-1')).toHaveAttribute('data-state', 'incorrect');
    await logout(page);
    await loginInstructor(page);
    await page.locator('qd-instructor').getByText('Show current answers').click();
    await expect(page.locator('#question-1 .lx-key-others')).toContainText('-120.5 × 1');

    await page.goto(`file://${demo}/Pages/quiz-mcq.html`);
    const options = page.locator('#question-1 .lx-key-item');
    await expect(options).toHaveCount(4);
    await expect(options.nth(0)).toContainText('Right answer');
    await expect(options.nth(0).locator('.lx-key-count')).toHaveText('1 student');
    await expect(options.nth(1).locator('.lx-key-count')).toHaveText('0 students');
    await expect(page.locator('#question-1 .lx-key-sum')).toHaveText('1 of 1 right first time');
  });

  test('leaves students of another release out of the class', async ({ page }) => {
    await loginStudent(page);
    await answer(page, 1, true);
    // The same student's record, as another course on this computer would have stored it
    await page.evaluate(async () => {
      const done = <T>(req: IDBRequest<T>): Promise<T> =>
        new Promise((resolve, reject) => {
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(new Error('IndexedDB request failed'));
        });
      const name = document.getElementById('qd-db-name')?.textContent?.trim() ?? '';
      const db = await done(indexedDB.open(name));
      const store = db.transaction('students', 'readwrite').objectStore('students');
      const [record] = (await done(store.getAll())) as Record<string, unknown>[];
      const other = { ...record, release: 'Another course', name: 'Zed Other', serviceId: 'LAY09' };
      await done(store.put(other, 'qd/Another course/uLAY09'));
      db.close();
    });
    await logout(page);
    await page.goto(`file://${demo}/page-index.html`);
    await loginInstructor(page);
    const lines = page.locator('.lx-matrix tbody tr');
    await expect(lines.filter({ hasText: 'Ann Lee' })).toHaveCount(1);
    await expect(lines).toHaveCount(2); // Ann Lee and the whole class
  });

  test('brings a student back to the question they left', async ({ page }) => {
    await loginStudent(page);
    await page.locator('.lx-next-step').click();
    await page.locator('.lx-next-step').click();
    await expect(page.locator('.lx-where')).toHaveText('Question 3 of 5');
    await page.goto(`file://${demo}/Pages/quiz-numeric.html`);
    await expect(page.locator('.lx-where')).toContainText('Question 1 ');
    await page.goto(`file://${demo}/Pages/quiz-mcq.html`);
    await expect(page.locator('.lx-where')).toHaveText('Question 3 of 5');
  });

  test('starts the next student at their own first question, not where the last one was', async ({
    page,
  }) => {
    await loginStudent(page);
    await page.locator('.lx-next-step').click();
    await page.locator('.lx-next-step').click();
    await expect(page.locator('.lx-where')).toHaveText('Question 3 of 5');
    await logout(page);
    await loginStudent(page, 'Bob Ray', 'LAY02');
    await expect(page.locator('.lx-where')).toHaveText('Question 1 of 5');
  });

  test('starts a returning student at the first question they have not answered', async ({
    page,
  }) => {
    await loginStudent(page);
    await answer(page, 1, true);
    await answer(page, 2, true);
    await logout(page);
    await loginStudent(page);
    await expect(page.locator('.lx-where')).toHaveText('Question 3 of 5');
  });

  test('links the pages in the order of the course list, both ways', async ({ page }) => {
    const names = await page
      .locator('.lx-rail-list > li > a')
      .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).title));
    const hrefs = await page
      .locator('.lx-rail-list > li > a')
      .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
    for (const [i, href] of hrefs.entries()) {
      await page.goto(href);
      const next = page.locator('.lx-pager .lx-next span');
      const prev = page.locator('.lx-pager .lx-prev span');
      if (i < names.length - 1) await expect(next).toHaveText(names[i + 1] ?? '');
      else await expect(next).toHaveCount(0);
      if (i > 0) await expect(prev).toHaveText(names[i - 1] ?? '');
      else await expect(prev).toHaveCount(0);
    }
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

  test('keeps the gram clear of the page heading', async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await open(page, 'Pages/gram-1.html');
    await loginStudent(page);
    const heading = await page.locator('h1').boundingBox();
    const gram = await page.locator('.gram-frame-container').first().boundingBox();
    if (!heading || !gram) throw new Error('heading or gram not on screen');
    expect(gram.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    await expect(page.locator('.lx-rail-mark').last()).toBeVisible();
  });

  // Often the question is in view already, so without a mark the click looks dead
  test('marks the question an instructor picks from the list', async ({ page }) => {
    await loginInstructor(page);
    const outline = (n: number): Promise<string> =>
      page.locator(`#question-${n}`).evaluate((el) => getComputedStyle(el).outlineStyle);
    await page.locator('.lx-steps button').nth(1).click();
    expect(await outline(2)).toBe('solid');
    await page.locator('.lx-steps button').nth(2).click();
    expect(await outline(3)).toBe('solid');
    expect(await outline(2)).toBe('none');
  });

  // The page's frame has no scroll bar here, so a frame that moved could not be moved back
  test('keeps the gram in place when an instructor picks a question', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await open(page, 'Pages/gram-1.html');
    await loginInstructor(page);
    const heading = page.locator('h1');
    const before = await heading.boundingBox();
    await page.locator('.lx-steps button').last().click();
    await expect(page.locator('table.qd-quiz tbody tr').last()).toBeInViewport({ ratio: 1 });
    await page.waitForTimeout(600); // the scroll is smooth
    expect(await heading.boundingBox()).toEqual(before);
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
