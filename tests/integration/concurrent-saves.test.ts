/**
 * Saves in flight together must not overwrite each other.
 *
 * Each save used to load the whole student record, change one answer and write
 * the record back, in separate steps. Two saves in flight both started from the
 * same record and the second write erased the first: two quick answers, an
 * analysis autosave beside a quiz answer, or an instructor's PIN reset beside a
 * student's answer. Every change now goes through one read-modify-write
 * transaction (StorageAdapter.updateStudent).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { enhanceQuizTable, getQuizTableMetadata } from '../../src/enhancers/quiz-table.js';
import { saveAnswer } from '../../src/enhancers/quiz-answer-persistence.js';
import type { SessionData } from '../../src/types/contracts.js';
import { STORAGE_KEYS } from '../../src/types/contracts.js';
import { getStorageService, resetStorageService } from '../../src/services/storage-service.js';
import { getStorageAdapter, resetStorageAdapter } from '../../src/services/storage/indexeddb.js';
import { resetStudentPin } from '../../src/services/pin-reset-service.js';

const DB = 'ConcurrentSavesDB';

const session: SessionData = {
  serviceId: 'RN1001',
  name: 'Test Student',
  release: 'R-1',
  loginTime: new Date().toISOString(),
  lastActivity: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 600_000).toISOString(),
  instructorUnlocked: false,
};

function quizTable(questions: number): HTMLTableElement {
  const table = document.createElement('table');
  table.className = 'qd-quiz';
  const rows = Array.from(
    { length: questions },
    (_, i) => `<tr><td>Q${i + 1}</td><td>1</td><td><ol><li>a</li><li>b</li></ol></td></tr>`,
  ).join('');
  table.innerHTML = `<thead><tr><th>Q</th><th>A</th><th>D</th></tr></thead><tbody>${rows}</tbody>`;
  document.body.appendChild(table);
  return table;
}

describe('concurrent saves', () => {
  beforeEach(async () => {
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    await getStorageService(DB).init();
    await getStorageService().clearAll();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    sessionStorage.clear();
    resetStorageService();
    resetStorageAdapter();
  });

  it('keeps every answer when several are saved at once', async () => {
    const table = quizTable(4);
    enhanceQuizTable(table, { interactive: true, pageId: 'page-1' });
    const metadata = getQuizTableMetadata(table)!;

    await Promise.all([0, 1, 2, 3].map((q) => saveAnswer(table, metadata, q, '1', true)));

    const record = await getStorageService().loadStudentRecord(session);
    expect(record.pages['page-1']?.answers.map((a) => a.answer)).toEqual(['1', '1', '1', '1']);
    expect(record.attempted).toBe(4);
    expect(record.correct).toBe(4);
  });

  it('applies updates in order, each starting from the last one', async () => {
    const adapter = getStorageAdapter(DB);
    const bump = () =>
      adapter.updateStudent(session.release, session.serviceId, (current) => ({
        ...(current ?? {
          schema: 1,
          serviceId: session.serviceId,
          name: 'x',
          release: session.release,
          attempted: 0,
          correct: 0,
          pages: {},
          updated: '',
        }),
        attempted: (current?.attempted ?? 0) + 1,
      }));

    await Promise.all(Array.from({ length: 10 }, bump));

    expect((await adapter.getStudent(session.release, session.serviceId))?.attempted).toBe(10);
  });

  it('writes nothing when the change throws', async () => {
    const adapter = getStorageAdapter(DB);
    await getStorageService().updateStudentRecord(session, (r) => ({ ...r, name: 'Before' }));

    await expect(
      adapter.updateStudent(session.release, session.serviceId, () => {
        throw new Error('bad change');
      }),
    ).rejects.toThrow('bad change');

    expect((await adapter.getStudent(session.release, session.serviceId))?.name).toBe('Before');
  });

  it("keeps answers saved after the instructor's list was loaded when resetting a PIN", async () => {
    document.body.insertAdjacentHTML('beforeend', `<span id="qd-db-name" hidden>${DB}</span>`);
    const service = getStorageService();
    const snapshot = await service.updateStudentRecord(session, (r) => ({ ...r, pinHash: 'abc' }));

    // The student answers after the instructor opened the list
    const table = quizTable(1);
    enhanceQuizTable(table, { interactive: true, pageId: 'page-1' });
    await saveAnswer(table, getQuizTableMetadata(table)!, 0, '1', true);

    const result = await resetStudentPin(snapshot);

    expect(result.ok).toBe(true);
    const record = await service.loadStudentRecord(session);
    expect(record.pinHash).toBe('');
    expect(record.pages['page-1']?.answers[0]?.answer).toBe('1');
  });
});
