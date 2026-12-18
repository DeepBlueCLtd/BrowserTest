/**
 * Unit tests for the instructor backup file (build, read, restore plan).
 */

import { describe, it, expect } from 'vitest';
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  backupFilename,
  buildBackup,
  parseBackup,
  planRestore,
} from '../../../src/services/backup-file.js';
import type { StudentRecord } from '../../../src/types/contracts.js';

const RELEASE = 'TRV Connectors Autumn 2025';

function student(serviceId: string, updated: string, name = 'Student'): StudentRecord {
  return {
    schema: 3,
    docId: 'doc',
    release: RELEASE,
    serviceId,
    name,
    attempted: 1,
    correct: 1,
    updated,
    pages: { 'gram-1': { answers: [], state: 'incomplete' } } as StudentRecord['pages'],
    pinHash: 'abc',
    pinSalt: 'def',
    pinIterations: 1000,
  };
}

describe('buildBackup', () => {
  it('wraps the records with the format, version, release and save time', () => {
    const records = [student('A1', '2026-12-01T10:00:00.000Z')];
    const backup = buildBackup(RELEASE, records, new Date('2026-12-18T12:00:00.000Z'));
    expect(backup).toEqual({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      release: RELEASE,
      savedAt: '2026-12-18T12:00:00.000Z',
      students: records,
    });
  });

  it('round-trips through JSON and parseBackup, PIN verifiers included', () => {
    const records = [student('A1', '2026-12-01T10:00:00.000Z')];
    const text = JSON.stringify(buildBackup(RELEASE, records));
    const parsed = parseBackup(text, RELEASE);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.backup.students).toEqual(records);
  });
});

describe('backupFilename', () => {
  it('names the release and the time, with characters safe on Windows', () => {
    expect(backupFilename(RELEASE, new Date('2026-12-18T12:30:45.123Z'))).toBe(
      'browsertest-backup-TRV-Connectors-Autumn-2025-2026-12-18T12-30-45.json',
    );
  });

  it('falls back when the release has no usable characters', () => {
    expect(backupFilename('***', new Date('2026-12-18T12:30:45.123Z'))).toBe(
      'browsertest-backup-release-2026-12-18T12-30-45.json',
    );
  });
});

describe('parseBackup', () => {
  const good = () => buildBackup(RELEASE, [student('A1', '2026-12-01T10:00:00.000Z')]);

  it('rejects text that is not JSON', () => {
    expect(parseBackup('not json', RELEASE)).toEqual({
      ok: false,
      error: 'This is not a BrowserTest backup file.',
    });
  });

  it('rejects JSON that is not a backup', () => {
    expect(parseBackup('{"students":[]}', RELEASE).ok).toBe(false);
    expect(parseBackup('[]', RELEASE).ok).toBe(false);
  });

  it('rejects another file version', () => {
    const result = parseBackup(JSON.stringify({ ...good(), version: 2 }), RELEASE);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('different version');
  });

  it('rejects a backup of another publication', () => {
    const result = parseBackup(JSON.stringify(good()), 'Other Release');
    expect(result).toEqual({
      ok: false,
      error: `This backup is for "${RELEASE}", not "Other Release".`,
    });
  });

  it('rejects the whole file when one record is damaged', () => {
    const backup = good();
    const damaged = { ...backup, students: [...backup.students, { serviceId: 'B2' }] };
    expect(parseBackup(JSON.stringify(damaged), RELEASE)).toEqual({
      ok: false,
      error: 'Student 2 in the backup is damaged. Nothing was restored.',
    });
  });

  it('rejects a record whose release differs from the file', () => {
    const backup = good();
    const stray = { ...student('B2', '2026-12-01T10:00:00.000Z'), release: 'Other' };
    const result = parseBackup(JSON.stringify({ ...backup, students: [stray] }), RELEASE);
    expect(result.ok).toBe(false);
  });

  it('accepts an empty class', () => {
    const result = parseBackup(JSON.stringify(buildBackup(RELEASE, [])), RELEASE);
    expect(result.ok).toBe(true);
  });
});

describe('planRestore', () => {
  it('writes every record when the browser has none (after a wipe)', () => {
    const incoming = [student('A1', '2026-12-01T10:00:00Z'), student('B2', '2026-12-01T10:00:00Z')];
    expect(planRestore([], incoming)).toEqual({ write: incoming, keptNewer: 0 });
  });

  it("writes a record only when the file's copy is newer", () => {
    const existing = [student('A1', '2026-12-10T10:00:00Z'), student('B2', '2026-12-01T10:00:00Z')];
    const older = student('A1', '2026-12-05T10:00:00Z');
    const newer = student('B2', '2026-12-05T10:00:00Z');
    expect(planRestore(existing, [older, newer])).toEqual({ write: [newer], keptNewer: 1 });
  });

  it('keeps the browser copy when the times are equal', () => {
    const same = student('A1', '2026-12-10T10:00:00Z');
    expect(planRestore([same], [{ ...same }])).toEqual({ write: [], keptNewer: 1 });
  });

  it('leaves students missing from the file alone', () => {
    const existing = [student('A1', '2026-12-10T10:00:00Z'), student('C3', '2026-12-10T10:00:00Z')];
    const plan = planRestore(existing, [student('A1', '2026-12-11T10:00:00Z')]);
    expect(plan.write.map((s) => s.serviceId)).toEqual(['A1']);
  });
});
