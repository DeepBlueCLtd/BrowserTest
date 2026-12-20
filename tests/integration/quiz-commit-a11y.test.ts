/**
 * Integration tests for when a quiz answer counts as an attempt, from the
 * December 2026 accessibility audit (findings F1 and F15).
 *
 * F1: in Chrome and Edge on Windows and Linux, the arrow keys change a closed
 * drop-down's value and fire `change` at every step. Counting each step as an
 * attempt cost keyboard and screen-reader students "right first time", and the
 * feedback told them which option was right as they passed it.
 *
 * F15: feedback was announced at every keystroke of a numeric answer.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { enhanceQuizTable } from '../../src/enhancers/quiz-table.js';
import type { SessionData, SessionCache, StudentRecord } from '../../src/types/contracts.js';
import { STORAGE_KEYS } from '../../src/types/contracts.js';
import { getStorageService, resetStorageService } from '../../src/services/storage-service.js';
import { resetStorageAdapter } from '../../src/services/storage/indexeddb.js';

const TEST_DB_NAME = 'BrowserTestDB';
const SAVE_WAIT_MS = 300;

const wait = (ms = SAVE_WAIT_MS): Promise<void> => new Promise((r) => setTimeout(r, ms));

function mcqTable(): HTMLTableElement {
  const table = document.createElement('table');
  table.className = 'qd-quiz';
  table.innerHTML = `
    <thead><tr><th>Question</th><th>Answer</th><th>Detail</th></tr></thead>
    <tbody>
      <tr><td>What is 2 + 2?</td><td>3</td><td><ol><li>5</li><li>6</li><li>4</li></ol></td></tr>
    </tbody>`;
  return table;
}

function numericTable(): HTMLTableElement {
  const table = document.createElement('table');
  table.className = 'qd-quiz';
  table.innerHTML = `
    <thead><tr><th>Question</th><th>Answer</th><th>Tolerance</th></tr></thead>
    <tbody><tr><td>Speed of sound in seawater (m/s)?</td><td>1500</td><td>10</td></tr></tbody>`;
  return table;
}

/** Arrow to a new option on the closed list, as Chrome does: keydown, then change. */
function arrowTo(select: HTMLSelectElement, value: string): void {
  select.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

/** Pick an option with the mouse from the open list: change with no key. */
function pick(select: HTMLSelectElement, value: string): void {
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

async function storedAnswer(
  pageId: string,
): Promise<StudentRecord['pages'][string]['answers'][number] | undefined> {
  const records = await getStorageService().getStudentsByRelease('R1');
  const record = records.find((r) => r.serviceId === 'RN2344');
  return record?.pages[pageId]?.answers[0];
}

function liveRegionText(): string {
  return document.querySelector('[role="status"][aria-live="polite"]')?.textContent ?? '';
}

describe('when a quiz answer counts as an attempt (audit F1, F15)', () => {
  let container: HTMLDivElement;

  beforeEach(async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    sessionStorage.clear();
    await getStorageService(TEST_DB_NAME).init();
    const session: SessionData = {
      serviceId: 'RN2344',
      name: 'Test User',
      release: 'R1',
      loginTime: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 600_000).toISOString(),
      instructorUnlocked: false,
    };
    const cache: SessionCache = { totals: { total: 0, answered: 0, correct: 0 }, pages: {} };
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    sessionStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify(cache));
  });

  afterEach(async () => {
    container.remove();
    document.body.innerHTML = '';
    sessionStorage.clear();
    await getStorageService().clearAll();
    resetStorageService();
    resetStorageAdapter();
  });

  describe('drop-down questions', () => {
    it('does not count options passed with the arrow keys as attempts', async () => {
      const table = mcqTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-1' });
      const select = table.querySelector('select')!;

      arrowTo(select, '1');
      arrowTo(select, '2');
      arrowTo(select, '3');
      await wait();
      expect(await storedAnswer('kb-1')).toBeUndefined();

      select.dispatchEvent(new Event('blur'));
      await wait();
      const answer = await storedAnswer('kb-1');
      expect(answer?.answer).toBe('3');
      expect(answer?.attempts).toBe(1);
      expect(answer?.firstSuccess).toBe(true);
    });

    it('shows no right-or-wrong feedback while arrowing', async () => {
      const table = mcqTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-2' });
      const select = table.querySelector('select')!;

      arrowTo(select, '3');
      await wait();
      expect(table.querySelector('.qd-answer-feedback')).toBeNull();
      expect(liveRegionText()).toBe('');
    });

    it('commits the arrowed choice when Enter is pressed', async () => {
      const table = mcqTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-3' });
      const select = table.querySelector('select')!;

      arrowTo(select, '1');
      select.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await wait();
      const answer = await storedAnswer('kb-3');
      expect(answer?.answer).toBe('1');
      expect(answer?.attempts).toBe(1);
      expect(liveRegionText()).toBe('Question 1: incorrect');
    });

    it('still commits at once when an option is picked from the open list', async () => {
      const table = mcqTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-4' });
      const select = table.querySelector('select')!;

      pick(select, '3');
      await wait();
      const answer = await storedAnswer('kb-4');
      expect(answer?.attempts).toBe(1);
      expect(table.querySelector('.qd-answer-feedback')?.textContent).toContain('Correct');
    });

    it('counts nothing when the question is left unchanged', async () => {
      const table = mcqTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-5' });
      const select = table.querySelector('select')!;

      pick(select, '3');
      await wait();
      select.dispatchEvent(new Event('blur'));
      arrowTo(select, '1');
      arrowTo(select, '3');
      select.dispatchEvent(new Event('blur'));
      await wait();
      expect((await storedAnswer('kb-5'))?.attempts).toBe(1);
    });
  });

  describe('numeric questions', () => {
    it('gives feedback once, when the answer is committed, not at every keystroke', async () => {
      const table = numericTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-6' });
      const input = table.querySelector('input')!;

      for (const value of ['1', '15', '150']) {
        input.value = value;
        input.dispatchEvent(new Event('input'));
        await wait();
      }
      expect(table.querySelector('.qd-answer-feedback')).toBeNull();
      expect(liveRegionText()).toBe('');

      input.dispatchEvent(new Event('change'));
      await wait();
      expect(liveRegionText()).toBe('Question 1: incorrect');
      expect(table.querySelector('.qd-answer-feedback')?.textContent).toContain('Incorrect');
    });

    it('removes an earlier verdict as soon as the answer is edited', async () => {
      const table = numericTable();
      container.appendChild(table);
      enhanceQuizTable(table, { interactive: true, pageId: 'kb-7' });
      const input = table.querySelector('input')!;

      input.value = '150';
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('change'));
      await wait();
      expect(table.querySelector('.qd-answer-feedback')).not.toBeNull();

      input.value = '1500';
      input.dispatchEvent(new Event('input'));
      await wait();
      expect(table.querySelector('.qd-answer-feedback')).toBeNull();
    });
  });
});
