/**
 * Integration: an instructor backup survives a wiped database.
 *
 * Runs the backup file against the real IndexedDB adapter (no storage
 * mocks): save the class, erase the database as clearing browser data
 * would, restore from the file, and check the records come back unchanged
 * and that newer browser work is kept.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getStorageService, resetStorageService } from '../../src/services/storage-service.js';
import { resetStorageAdapter } from '../../src/services/storage/indexeddb.js';
import {
  backupFilename,
  buildBackup,
  parseBackup,
  planRestore,
} from '../../src/services/backup-file.js';
import type { StudentRecord } from '../../src/types/contracts.js';
const DB_NAME = 'backup-restore-integration';
const RELEASE = 'TRV Connectors Autumn 2025';

function student(serviceId: string, updated: string): StudentRecord {
  return {
    schema: 3,
    docId: '',
    release: RELEASE,
    serviceId,
    name: `Student ${serviceId}`,
    attempted: 1,
    correct: 1,
    updated,
    pages: {
      'gram-1': {
        answers: [{ answer: 'b', success: true, timestamp: updated, attempts: 1 }],
        state: 'incomplete',
      },
    },
    pinHash: 'abcd',
    pinSalt: 'ef01',
    pinIterations: 1000,
  };
}

function deleteDatabase(): Promise<void> {
  return new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

async function freshStorage() {
  resetStorageService();
  resetStorageAdapter();
  const storage = getStorageService(DB_NAME);
  await storage.init();
  return storage;
}

describe('backup and restore (real IndexedDB)', () => {
  beforeEach(async () => {
    await deleteDatabase();
  });

  afterEach(async () => {
    resetStorageService();
    resetStorageAdapter();
    await deleteDatabase();
  });

  it('restores the whole class, unchanged, after the database is wiped', async () => {
    let storage = await freshStorage();
    const records = [
      student('A1', '2026-12-01T10:00:00.000Z'),
      student('B2', '2026-12-02T10:00:00.000Z'),
    ];
    for (const r of records) await storage.restoreStudentRecord(r);

    const file = JSON.stringify(buildBackup(RELEASE, await storage.getStudentsByRelease(RELEASE)));

    // Clearing browser data
    resetStorageAdapter();
    await deleteDatabase();
    storage = await freshStorage();
    expect(await storage.getStudentsByRelease(RELEASE)).toEqual([]);

    const parsed = parseBackup(file, RELEASE);
    if (!parsed.ok) throw new Error(parsed.error);
    const plan = planRestore(await storage.getStudentsByRelease(RELEASE), parsed.backup.students);
    for (const r of plan.write) await storage.restoreStudentRecord(r);

    const back = await storage.getStudentsByRelease(RELEASE);
    expect(back.sort((a, b) => a.serviceId.localeCompare(b.serviceId))).toEqual(records);
  });

  it('keeps a student whose browser record is newer than the backup', async () => {
    const storage = await freshStorage();
    const newer = student('A1', '2026-12-10T10:00:00.000Z');
    await storage.restoreStudentRecord(newer);

    const parsed = parseBackup(
      JSON.stringify(
        buildBackup(RELEASE, [
          student('A1', '2026-12-05T10:00:00.000Z'),
          student('B2', '2026-12-05T10:00:00.000Z'),
        ]),
      ),
      RELEASE,
    );
    if (!parsed.ok) throw new Error(parsed.error);
    const plan = planRestore(await storage.getStudentsByRelease(RELEASE), parsed.backup.students);
    expect(plan.keptNewer).toBe(1);
    for (const r of plan.write) await storage.restoreStudentRecord(r);

    const byId = new Map(
      (await storage.getStudentsByRelease(RELEASE)).map((s) => [s.serviceId, s]),
    );
    expect(byId.get('A1')).toEqual(newer);
    expect(byId.get('B2')?.updated).toBe('2026-12-05T10:00:00.000Z');
  });

  it('refuses a file that would write the wrong data, leaving the database alone', async () => {
    const storage = await freshStorage();
    const good = buildBackup(RELEASE, [student('A1', '2026-12-05T10:00:00.000Z')]);
    const bad = [
      'not json',
      JSON.stringify({ ...good, format: 'something-else' }),
      JSON.stringify({ ...good, version: 99 }),
      JSON.stringify(buildBackup('Another Publication', [])),
      JSON.stringify({ ...good, students: [{ serviceId: 'X' }] }),
    ];
    for (const text of bad) {
      expect(parseBackup(text, RELEASE).ok).toBe(false);
    }
    expect(await storage.getStudentsByRelease(RELEASE)).toEqual([]);
    expect(backupFilename(RELEASE, new Date('2026-12-18T12:00:00Z'))).toBe(
      'browsertest-backup-TRV-Connectors-Autumn-2025-2026-12-18T12-00-00.json',
    );
  });
});
