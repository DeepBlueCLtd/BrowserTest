/**
 * Unit tests for qd-instructor-backup (save and restore a backup file)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { StudentRecord } from '../../../../src/types/contracts.js';

const { getStudentsMock, restoreMock } = vi.hoisted(() => ({
  getStudentsMock: vi.fn(),
  restoreMock: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('../../../../src/services/storage-service.js', () => ({
  getStorageService: () => ({
    getStudentsByRelease: getStudentsMock,
    restoreStudentRecord: restoreMock,
  }),
}));

import '../../../../src/components/qd-instructor/qd-instructor-backup.js';
import type { QdInstructorBackup } from '../../../../src/components/qd-instructor/qd-instructor-backup.js';
import { buildBackup } from '../../../../src/services/backup-file.js';
import { STORAGE_KEYS } from '../../../../src/types/contracts.js';
import {
  configureInstructorHash,
  resetInstructorForTest,
  TEST_INSTRUCTOR_PASSWORD,
} from '../../../helpers/instructor.js';
import { resetReauthLimiterForTests } from '../../../../src/services/auth/instructor-session.js';

const RELEASE = 'TRV Connectors Autumn 2025';

function student(serviceId: string, updated: string): StudentRecord {
  return {
    schema: 3,
    docId: 'doc',
    release: RELEASE,
    serviceId,
    name: `Student ${serviceId}`,
    attempted: 1,
    correct: 1,
    updated,
    pages: {},
  };
}

async function settle(el: QdInstructorBackup): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
  }
}

function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsText(blob);
  });
}

function button(el: QdInstructorBackup, index: number): HTMLButtonElement {
  const found = el.shadowRoot?.querySelectorAll('button')[index];
  if (!found) throw new Error(`no button ${index}`);
  return found;
}

function dialog(el: QdInstructorBackup) {
  return el.shadowRoot?.querySelector('qd-confirm-dialog') as HTMLElement & { open: boolean };
}

function notice(el: QdInstructorBackup): string {
  return el.shadowRoot?.querySelector('[role="alert"], [role="status"]')?.textContent?.trim() ?? '';
}

function confirmWith(el: QdInstructorBackup, password: string): void {
  dialog(el).dispatchEvent(new CustomEvent('qd:confirm', { detail: { password } }));
}

describe('qd-instructor-backup', () => {
  let element: QdInstructorBackup;
  let container: HTMLDivElement;

  beforeEach(async () => {
    getStudentsMock.mockReset();
    restoreMock.mockClear();
    resetReauthLimiterForTests();
    await configureInstructorHash();
    sessionStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ serviceId: 'instructor', release: RELEASE }),
    );
    container = document.createElement('div');
    document.body.appendChild(container);
    element = document.createElement('qd-instructor-backup');
    container.appendChild(element);
    await element.updateComplete;
  });

  afterEach(() => {
    resetInstructorForTest();
    sessionStorage.clear();
    container.remove();
    vi.restoreAllMocks();
  });

  it('disables Save backup when there are no students, and enables Restore', () => {
    const save = button(element, 0);
    const restore = button(element, 1);
    expect(save.textContent?.trim()).toBe('Save backup');
    expect(save.disabled).toBe(true);
    expect(restore.textContent?.trim()).toBe('Restore backup');
    expect(restore.disabled).toBe(false);
  });

  it('saves the release, read afresh from storage, as a JSON download', async () => {
    const records = [student('A1', '2026-12-01T10:00:00.000Z')];
    getStudentsMock.mockResolvedValue(records);
    const blobs: Blob[] = [];
    vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => {
      blobs.push(b as Blob);
      return 'blob:x';
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clicked: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this.download);
    });

    element.students = records;
    await element.updateComplete;
    button(element, 0).click();
    await settle(element);

    expect(getStudentsMock).toHaveBeenCalledWith(RELEASE);
    expect(clicked[0]).toMatch(/^browsertest-backup-TRV-Connectors-Autumn-2025-.*\.json$/);
    const blob = blobs[0];
    if (!blob) throw new Error('nothing downloaded');
    const saved = JSON.parse(await readBlob(blob)) as unknown;
    expect(saved).toMatchObject({
      format: 'browsertest-backup',
      release: RELEASE,
      students: records,
    });
    expect(notice(element)).toContain('Backup of 1 student saved');
  });

  it('rejects a file that is not a backup, without asking for the password', async () => {
    element.readBackup('hello');
    await settle(element);
    expect(dialog(element).open).toBe(false);
    expect(notice(element)).toBe('This is not a BrowserTest backup file.');
  });

  it('rejects a backup of another publication', async () => {
    const other = buildBackup('Other', []);
    element.readBackup(JSON.stringify(other));
    await settle(element);
    expect(dialog(element).open).toBe(false);
    expect(notice(element)).toContain('This backup is for "Other"');
  });

  it('asks for the password, then restores only records newer than the browser', async () => {
    const browserNewer = student('A1', '2026-12-10T10:00:00.000Z');
    getStudentsMock.mockResolvedValue([browserNewer]);
    const fileOlder = student('A1', '2026-12-05T10:00:00.000Z');
    const fileNew = student('B2', '2026-12-05T10:00:00.000Z');
    const restored = vi.fn();
    element.addEventListener('qd:data-restored', restored);

    element.readBackup(JSON.stringify(buildBackup(RELEASE, [fileOlder, fileNew])));
    await settle(element);
    expect(dialog(element).open).toBe(true);

    confirmWith(element, TEST_INSTRUCTOR_PASSWORD);
    await settle(element);

    expect(restoreMock).toHaveBeenCalledTimes(1);
    expect(restoreMock).toHaveBeenCalledWith(fileNew);
    expect(restored).toHaveBeenCalledTimes(1);
    expect(notice(element)).toContain('Restored 1 student.');
    expect(notice(element)).toContain('1 already had newer work');
  });

  it('restores nothing when the password is wrong', async () => {
    getStudentsMock.mockResolvedValue([]);
    element.readBackup(
      JSON.stringify(buildBackup(RELEASE, [student('A1', '2026-12-05T10:00:00.000Z')])),
    );
    await settle(element);

    confirmWith(element, 'wrong-password');
    await settle(element);

    expect(restoreMock).not.toHaveBeenCalled();
    expect(notice(element)).toContain('Nothing was restored.');
  });

  it('closes without restoring when cancelled', async () => {
    element.readBackup(JSON.stringify(buildBackup(RELEASE, [])));
    await settle(element);
    dialog(element).dispatchEvent(new CustomEvent('qd:cancel'));
    await settle(element);
    expect(dialog(element).open).toBe(false);
    expect(restoreMock).not.toHaveBeenCalled();
  });
});
