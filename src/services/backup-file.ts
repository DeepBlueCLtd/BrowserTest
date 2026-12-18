/**
 * Instructor backup file.
 *
 * Student records live in the browser's IndexedDB, so clearing browser data
 * (or a profile reset) loses the whole cohort. A backup is a JSON file the
 * instructor saves to disk and can load back. It holds the records exactly as
 * the app reads them, PIN verifiers included, so students can still log in
 * after a restore; treat the file as being as sensitive as the database.
 *
 * Restore never loses work: a record is written only when the file's copy is
 * newer than the one in the browser, or the browser has none.
 */

import type { ReleaseId, StudentRecord } from '../types/contracts.js';

/** Identifies a BrowserTest backup file. */
export const BACKUP_FORMAT = 'browsertest-backup';

/** Version of the backup file layout. */
export const BACKUP_VERSION = 1;

/** The backup file's contents. */
export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  release: ReleaseId;
  savedAt: string;
  students: StudentRecord[];
}

/** Result of reading a backup file. */
export type ParsedBackup = { ok: true; backup: BackupFile } | { ok: false; error: string };

/** Which records a restore will write. */
export interface RestorePlan {
  /** Records to write: absent from the browser, or newer in the file. */
  write: StudentRecord[];
  /** Records left alone because the browser's copy is as new or newer. */
  keptNewer: number;
}

/**
 * Build a backup of one release's student records.
 */
export function buildBackup(
  release: ReleaseId,
  students: StudentRecord[],
  savedAt: Date = new Date(),
): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    release,
    savedAt: savedAt.toISOString(),
    students,
  };
}

/**
 * File name for a backup, e.g. `browsertest-backup-TRV-Autumn-2025-2026-12-18T12-30-00.json`.
 */
export function backupFilename(release: ReleaseId, savedAt: Date = new Date()): string {
  const safeRelease = release.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'release';
  const stamp = savedAt.toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `${BACKUP_FORMAT}-${safeRelease}-${stamp}.json`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStudentRecord(value: unknown, release: ReleaseId): value is StudentRecord {
  return (
    isObject(value) &&
    typeof value.serviceId === 'string' &&
    value.serviceId !== '' &&
    typeof value.name === 'string' &&
    value.release === release &&
    typeof value.schema === 'number' &&
    typeof value.updated === 'string' &&
    isObject(value.pages)
  );
}

/**
 * Read a backup file's text and check it belongs to this publication.
 *
 * @param text - The file's contents
 * @param release - The release of the page the instructor is on
 */
export function parseBackup(text: string, release: ReleaseId): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This is not a BrowserTest backup file.' };
  }

  if (!isObject(data) || data.format !== BACKUP_FORMAT || !Array.isArray(data.students)) {
    return { ok: false, error: 'This is not a BrowserTest backup file.' };
  }
  if (data.version !== BACKUP_VERSION) {
    return {
      ok: false,
      error: 'This backup was made by a different version of BrowserTest and cannot be read.',
    };
  }
  if (data.release !== release) {
    return {
      ok: false,
      error: `This backup is for "${String(data.release)}", not "${release}".`,
    };
  }

  const students: unknown[] = data.students;
  const bad = students.findIndex((s) => !isStudentRecord(s, release));
  if (bad !== -1) {
    return {
      ok: false,
      error: `Student ${bad + 1} in the backup is damaged. Nothing was restored.`,
    };
  }

  return {
    ok: true,
    backup: {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      release,
      savedAt: typeof data.savedAt === 'string' ? data.savedAt : '',
      students: students as StudentRecord[],
    },
  };
}

/**
 * Decide which records to write, keeping any browser record that is as new as
 * the file's or newer.
 */
export function planRestore(existing: StudentRecord[], incoming: StudentRecord[]): RestorePlan {
  const current = new Map(existing.map((s) => [s.serviceId, s]));
  const write: StudentRecord[] = [];
  let keptNewer = 0;

  for (const record of incoming) {
    const mine = current.get(record.serviceId);
    if (!mine || Date.parse(record.updated) > Date.parse(mine.updated)) {
      write.push(record);
    } else {
      keptNewer++;
    }
  }

  return { write, keptNewer };
}
