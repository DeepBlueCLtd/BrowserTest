/**
 * Instructor backup controls: save the class to a file, and restore it.
 *
 * Student records live in the browser, so clearing browser data loses the
 * whole class. "Save backup" downloads a JSON file the instructor keeps on
 * disk; "Restore backup" reads one back. Restore asks for the instructor
 * password, like the other actions that change student data (SRD 013 SEC-03),
 * and only writes records that are newer in the file than in the browser.
 */

import { LitElement, html } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { sharedStyles } from './shared-styles.js';
import type { SessionData, StudentRecord } from '../../types/contracts.js';
import { STORAGE_KEYS } from '../../types/contracts.js';
import { getJSON } from '../../utils/storage-helpers.js';
import { getStorageService } from '../../services/storage-service.js';
import { dispatchEventOn } from '../../utils/event-helpers.js';
import {
  confirmInstructorPassword,
  reauthErrorMessage,
} from '../../services/auth/instructor-session.js';
import {
  backupFilename,
  buildBackup,
  parseBackup,
  planRestore,
  type BackupFile,
} from '../../services/backup-file.js';
import '../qd-confirm-dialog.js';

/** How long the result message stays up. */
const NOTICE_MS = 5000;

/**
 * @fires qd:data-restored - After a restore wrote at least one record
 */
@customElement('qd-instructor-backup')
export class QdInstructorBackup extends LitElement {
  static override styles = sharedStyles;

  /** The class as currently loaded by the instructor panel. */
  @property({ type: Array })
  students: StudentRecord[] = [];

  /** A backup that has been read and checked, waiting for the password. */
  @state()
  private pending: BackupFile | null = null;

  @state()
  private notice: { text: string; kind: 'ok' | 'error' } | null = null;

  @query('input[type="file"]')
  private fileInput!: HTMLInputElement;

  private noticeTimer: number | undefined;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this.noticeTimer);
  }

  private get release(): string | null {
    return getJSON<SessionData>(STORAGE_KEYS.SESSION)?.release ?? null;
  }

  private show(text: string, kind: 'ok' | 'error'): void {
    this.notice = { text, kind };
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => {
      this.notice = null;
    }, NOTICE_MS);
  }

  /**
   * Save the current release's records to a file. Reads them afresh, since
   * the panel's list was loaded when the instructor logged in.
   */
  private handleSave = async (): Promise<void> => {
    const release = this.release;
    if (!release) {
      this.show('Log in as instructor again to save a backup.', 'error');
      return;
    }

    let students: StudentRecord[];
    try {
      students = await getStorageService().getStudentsByRelease(release);
    } catch {
      this.show('The student records could not be read. No backup was saved.', 'error');
      return;
    }

    const text = JSON.stringify(buildBackup(release, students), null, 2);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = backupFilename(release);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    const n = students.length;
    this.show(`Backup of ${n} student${n === 1 ? '' : 's'} saved. Keep the file safe.`, 'ok');
  };

  private handleRestoreRequest = (): void => {
    this.fileInput.value = '';
    this.fileInput.click();
  };

  private handleFileChosen = async (): Promise<void> => {
    const file = this.fileInput.files?.[0];
    if (!file) return;
    this.readBackup(await file.text());
  };

  /** Check a backup file's text and, if it is good, ask for the password. */
  readBackup(text: string): void {
    const release = this.release;
    if (!release) {
      this.show('Log in as instructor again to restore a backup.', 'error');
      return;
    }
    const parsed = parseBackup(text, release);
    if (!parsed.ok) {
      this.show(parsed.error, 'error');
      return;
    }
    this.pending = parsed.backup;
  }

  private handleCancel = (): void => {
    this.pending = null;
  };

  private handleConfirm = async (e: CustomEvent<{ password: string }>): Promise<void> => {
    const backup = this.pending;
    this.pending = null;
    if (!backup) return;

    const reauth = await confirmInstructorPassword(e.detail.password);
    if (!reauth.ok) {
      this.show(`${reauthErrorMessage(reauth)} Nothing was restored.`, 'error');
      return;
    }

    try {
      const storage = getStorageService();
      const existing = await storage.getStudentsByRelease(backup.release);
      const plan = planRestore(existing, backup.students);
      for (const record of plan.write) {
        await storage.restoreStudentRecord(record);
      }

      const restored = plan.write.length;
      const kept = plan.keptNewer
        ? ` ${plan.keptNewer} already had newer work in this browser and ${plan.keptNewer === 1 ? 'was' : 'were'} left as they are.`
        : '';
      this.show(`Restored ${restored} student${restored === 1 ? '' : 's'}.${kept}`, 'ok');
      if (restored > 0) {
        dispatchEventOn(this, 'qd:data-restored', { restored });
      }
    } catch {
      this.show('The backup could not be restored. The browser data was not changed.', 'error');
    }
  };

  private confirmMessage(backup: BackupFile): string {
    const n = backup.students.length;
    const saved = Number.isNaN(Date.parse(backup.savedAt))
      ? ''
      : ` saved ${new Date(backup.savedAt).toLocaleString()}`;
    return (
      `Restore ${n} student${n === 1 ? '' : 's'} from this backup${saved}?` +
      '<br><span style="font-size: 12px; color: var(--qd-color-text-muted, #666);">A student whose work in this browser is newer than the backup is left as it is.</span>'
    );
  }

  override render() {
    const noticeColour =
      this.notice?.kind === 'error'
        ? 'var(--qd-color-danger, #dc3545)'
        : 'var(--qd-color-success, #28a745)';
    return html`
      <button
        @click=${this.handleSave}
        ?disabled=${this.students.length === 0}
        class="primary compact"
        title=${
          this.students.length === 0
            ? 'No students to back up'
            : 'Save every student record to a file, to restore after the browser is cleared'
        }
      >
        Save backup
      </button>
      <button
        @click=${this.handleRestoreRequest}
        class="primary compact"
        title="Load student records from a backup file"
      >
        Restore backup
      </button>
      <input
        type="file"
        accept=".json,application/json"
        hidden
        aria-hidden="true"
        tabindex="-1"
        @change=${this.handleFileChosen}
      />

      <qd-confirm-dialog
        .open=${this.pending !== null}
        title="Restore backup"
        .message=${this.pending ? this.confirmMessage(this.pending) : ''}
        confirmText="Restore"
        cancelText="Cancel"
        requirePassword
        @qd:confirm=${this.handleConfirm}
        @qd:cancel=${this.handleCancel}
      ></qd-confirm-dialog>

      ${
        this.notice
          ? html`<div
              role=${this.notice.kind === 'error' ? 'alert' : 'status'}
              style="position: fixed; top: 20px; right: 20px; max-width: 360px; background: ${noticeColour}; color: var(--qd-color-on-accent, white); padding: 12px 16px; border-radius: 4px; box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0,0,0,0.2)); z-index: 10001;"
            >
              ${this.notice.text}
            </div>`
          : ''
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-instructor-backup': QdInstructorBackup;
  }
}
