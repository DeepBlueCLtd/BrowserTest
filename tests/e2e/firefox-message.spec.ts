/**
 * Firefox gives every file:// page its own storage, so logins and answers do not carry from
 * page to page (Mozilla bug 1730419). The course says so instead of taking a login it would
 * lose. Runs in real Firefox in CI, and in Chromium under Firefox's name.
 */

import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const demo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dita-demo');

test.describe('In Firefox', () => {
  test.use({
    // Real Firefox keeps its own name
    userAgent: async ({ browserName, userAgent }, use) => {
      await use(
        browserName === 'firefox'
          ? userAgent
          : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0',
      );
    },
  });

  for (const file of ['Pages/quiz-mcq.html', 'Pages/gram-1.html', 'page-index.html']) {
    test(`${file} asks for Chrome or Edge, and takes no login`, async ({ page }) => {
      await page.goto(`file://${demo}/${file}`);
      const message = page.locator('.qd-browser-notice');
      await expect(message).toBeVisible();
      await expect(message).toHaveAttribute('role', 'alert');
      await expect(message).toContainText('Open this course in Chrome or Edge');
      await expect(page.locator('qd-login, qd-status, qd-instructor')).toHaveCount(0);
      await expect(page.locator('h1')).toBeVisible();
    });
  }

  // These pages have no login panel for the message to stand in for
  for (const file of ['index.html', 'Introduction/feedback.html']) {
    test(`${file} says so too, between the top bar and the page`, async ({ page }) => {
      await page.goto(`file://${demo}/${file}`);
      const message = page.locator('.qd-browser-notice');
      await expect(message).toBeVisible();
      const box = await message.boundingBox();
      const bar = await page.locator('header.wh_header').boundingBox();
      const main = await page
        .locator('.on-home > .wh_content_area, #wh_topic_container')
        .first()
        .boundingBox();
      expect(box?.y).toBeGreaterThanOrEqual((bar?.y ?? 0) + (bar?.height ?? 0));
      expect(main?.y).toBeGreaterThanOrEqual((box?.y ?? 0) + (box?.height ?? 0));
    });
  }

  test('a quiz page shows its questions but not the answers', async ({ page }) => {
    await page.goto(`file://${demo}/Pages/quiz-mcq.html`);
    await expect(page.locator('.qd-browser-notice')).toBeVisible();
    await expect(page.locator('#question-1')).toContainText('What does SONAR stand for?');
    await expect(page.locator('table.qd-quiz')).not.toContainText('qd1:');
    await expect(page.locator('table.qd-quiz tbody td:nth-child(2)').first()).toHaveText('');
    await expect(page.locator('.qd-login-notice')).toHaveText(
      'Open this course in Chrome or Edge to answer these questions.',
    );
  });
});
