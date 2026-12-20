/**
 * Instructor component orchestrator
 * Delegates to sub-components based on unlock state
 */

import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { sharedStyles } from './shared-styles.js';
import type { StudentRecord, SessionData } from '../../types/contracts.js';
import { STORAGE_KEYS } from '../../types/contracts.js';
import { getJSON, INSTRUCTOR_SHOW_ANSWERS_KEY } from '../../utils/storage-helpers.js';
import { isInstructor } from '../../utils/session-state.js';
import { SessionService } from '../../services/session.js';
import { getStorageService } from '../../services/storage-service.js';
import './qd-instructor-unlock.js';
import './qd-instructor-scores.js';
import './qd-instructor-export.js';
import './qd-instructor-backup.js';
import './qd-instructor-manage.js';
import '../qd-build-info.js';
import '../qd-pin-reset-dialog.js';
import '../qd-help-trigger.js';
import '../qd-help-popup.js';
import { getHelpContent } from '../../config/help-content.js';
import { isFocusLost } from '../../utils/focus.js';

/**
 * Main instructor panel orchestrating all sub-components
 *
 * State management:
 * - unlocked: false → shows unlock component
 * - unlocked: true → shows scores/export/manage controls
 *
 * @fires qd:instructor-unlock - Forwarded from unlock component
 * @fires qd:data-cleared - Forwarded from manage component
 */
@customElement('qd-instructor')
export class QdInstructor extends LitElement {
  static override styles = [
    sharedStyles,
    css`
      :host {
        display: none; /* Hidden by default, shown when instructor logged in */
      }

      :host([data-show]) {
        display: block;
      }
    `,
  ];

  @state()
  private unlocked = false;

  @state()
  private showScores = false;

  @state()
  private students: StudentRecord[] = [];

  @state()
  private showStudentAnswers = false;

  @state()
  private showPinReset = false;

  @state()
  private helpOpen = false;

  /** Deferred restore of the show-answers view; cleared if the element leaves the page */
  private restoreAnswersTimer: ReturnType<typeof setTimeout> | undefined;

  connectedCallback() {
    super.connectedCallback();
    this.updateVisibility();

    // Auto-unlock if instructor is already logged in
    const instructorActive = isInstructor();
    if (instructorActive) {
      this.unlock();
      // Load students data for export button
      void this.refreshStudents();
    }

    // Restore toggle state from sessionStorage
    const savedState = sessionStorage.getItem(INSTRUCTOR_SHOW_ANSWERS_KEY);
    if (savedState !== null) {
      this.showStudentAnswers = savedState === 'true';

      // If toggle was enabled and instructor is logged in, dispatch event to show answers
      if (this.showStudentAnswers && instructorActive) {
        // Dispatch after tables are enhanced (use setTimeout to defer)
        this.restoreAnswersTimer = setTimeout(() => {
          this.restoreAnswersTimer = undefined;
          this.dispatchEvent(
            new CustomEvent('qd:instructor-show-answers', {
              bubbles: true,
              composed: true,
            }),
          );
        }, 100);
      }
    }

    document.addEventListener('qd:login', this.handleLoginEvent);
    document.addEventListener('qd:logout', this.handleLogoutEvent);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.restoreAnswersTimer);
    this.restoreAnswersTimer = undefined;
    document.removeEventListener('qd:login', this.handleLoginEvent);
    document.removeEventListener('qd:logout', this.handleLogoutEvent);
  }

  /**
   * Update visibility based on instructor session state
   */
  private updateVisibility(): void {
    this.toggleAttribute('data-show', isInstructor());
  }

  private handleLoginEvent = (event: Event): void => {
    const customEvent = event as CustomEvent<{ role?: string }>;
    const role = customEvent.detail?.role;

    this.updateVisibility();

    // Auto-unlock if instructor logged in
    if (role === 'instructor') {
      this.unlock();
      // Load students data for export button
      void this.refreshStudents();
      void this.takeFocusAfterLogin();
    }
  };

  /**
   * Move focus to the toolbar when the login dialog that held it has gone, so a
   * keyboard user is not sent back to the top of the page (issue #124).
   */
  private async takeFocusAfterLogin(): Promise<void> {
    await this.updateComplete;
    // Let the login form or dialog finish closing: a closing <dialog> hands focus
    // back to the button that opened it, which is hidden by then
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (this.isConnected && isFocusLost()) {
      this.shadowRoot?.querySelector<HTMLElement>('.instructor-panel')?.focus();
    }
  }

  private handleLogoutEvent = (): void => {
    this.updateVisibility();
    this.lock();
  };

  /**
   * Set student data for display
   */
  setStudents(students: StudentRecord[]): void {
    this.students = students;
  }

  /**
   * Load all students for the current release into `this.students`.
   *
   * The single source for loading students; every panel/handler that needs a
   * fresh list calls this instead of duplicating the load/try-catch.
   */
  private async refreshStudents(): Promise<void> {
    const session = getJSON<SessionData>(STORAGE_KEYS.SESSION);
    if (!session) return;

    try {
      const storageService = getStorageService();
      this.students = await storageService.getStudentsByRelease(session.release);
    } catch (err) {
      console.error('Failed to load students:', err);
      this.students = [];
    }
  }

  /**
   * Unlock instructor panel (call after successful auth)
   */
  unlock(): void {
    this.unlocked = true;
  }

  /**
   * Lock instructor panel (call on logout)
   */
  lock(): void {
    this.unlocked = false;
    this.showScores = false;
    this.showPinReset = false;
  }

  private handleResetPins = async (): Promise<void> => {
    // Load all students for current release before showing reset dialog
    await this.refreshStudents();
    this.showPinReset = true;
  };

  private handleClosePinReset = (): void => {
    this.showPinReset = false;
  };

  private handlePinReset = (): void => {
    // Forward event to parent
    this.dispatchEvent(
      new CustomEvent('qd:pin-reset', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  private handleUnlock = (): void => {
    this.unlocked = true;
    // Forward event to parent
    this.dispatchEvent(
      new CustomEvent('qd:instructor-unlock', {
        bubbles: true,
        composed: true,
      }),
    );
  };

  private handleViewScores = async (): Promise<void> => {
    // Load all students for current release before showing scores
    await this.refreshStudents();
    this.showScores = true;
  };

  private handleCloseScores = (): void => {
    this.showScores = false;
  };

  private handleDataCleared = (): void => {
    // Forward event to parent
    this.dispatchEvent(
      new CustomEvent('qd:data-cleared', {
        bubbles: true,
        composed: true,
      }),
    );
    // Refresh students list
    this.students = [];
  };

  /** A backup was restored: reload the class so scores and exports see it. */
  private handleDataRestored = (): void => {
    void this.refreshStudents();
  };

  private handleLogout = (): void => {
    const session = getJSON<SessionData>(STORAGE_KEYS.SESSION);

    // Clear session from storage (this will also emit qd:logout event)
    const sessionService = new SessionService();
    sessionService.clearSession();

    // Dispatch event for any additional listeners
    this.dispatchEvent(
      new CustomEvent('qd:logout', {
        detail: {
          serviceId: session?.serviceId || 'unknown',
        },
        bubbles: true,
        composed: true,
      }),
    );
  };

  private handleToggleStudentAnswers = async (e: Event): Promise<void> => {
    const checkbox = e.target as HTMLInputElement;
    this.showStudentAnswers = checkbox.checked;

    // FR-004: Load student data in fresh session when toggle is enabled
    if (this.showStudentAnswers && this.students.length === 0) {
      await this.refreshStudents();
    }

    // Emit event to notify table enhancers
    const eventName = this.showStudentAnswers
      ? 'qd:instructor-show-answers'
      : 'qd:instructor-hide-answers';

    this.dispatchEvent(
      new CustomEvent(eventName, {
        bubbles: true,
        composed: true,
      }),
    );

    // Persist toggle state in sessionStorage
    sessionStorage.setItem(INSTRUCTOR_SHOW_ANSWERS_KEY, String(this.showStudentAnswers));
  };

  private handleHelpOpen = (): void => {
    this.helpOpen = true;
  };

  private handleHelpClose = (): void => {
    this.helpOpen = false;
  };

  override render() {
    if (!this.unlocked) {
      return html`
        <qd-instructor-unlock @qd:instructor-unlock=${this.handleUnlock}></qd-instructor-unlock>
      `;
    }

    return html`
      <div class="instructor-panel" role="region" aria-label="Instructor tools" tabindex="-1">
        <div class="instructor-title">
          Instructor Mode
          <qd-help-trigger
            panelType="instructor"
            @qd:help-open=${this.handleHelpOpen}
          ></qd-help-trigger>
          <qd-build-info></qd-build-info>
        </div>

        <label class="toggle-label">
          <input
            type="checkbox"
            .checked=${this.showStudentAnswers}
            @change=${this.handleToggleStudentAnswers}
          />
          Show current answers
        </label>

        <button @click=${this.handleViewScores} class="primary compact">View All Scores</button>

        <qd-instructor-export .students=${this.students}></qd-instructor-export>

        <qd-instructor-backup
          .students=${this.students}
          @qd:data-restored=${this.handleDataRestored}
        ></qd-instructor-backup>

        <span class="danger-zone" role="group" aria-label="Actions that change student data">
          <button @click=${this.handleResetPins} class="outline-danger compact">Reset PINs</button>
          <qd-instructor-manage @qd:data-cleared=${this.handleDataCleared}></qd-instructor-manage>
        </span>

        <button @click=${this.handleLogout} class="logout">Logout</button>

        <qd-instructor-scores
          .students=${this.students}
          .showModal=${this.showScores}
          @close=${this.handleCloseScores}
        ></qd-instructor-scores>

        <qd-pin-reset-dialog
          .students=${this.students}
          .showModal=${this.showPinReset}
          @close=${this.handleClosePinReset}
          @qd:pin-reset=${this.handlePinReset}
        ></qd-pin-reset-dialog>

        <qd-help-popup
          .open=${this.helpOpen}
          .title=${getHelpContent('instructor').title}
          .content=${getHelpContent('instructor').body}
          @qd:modal-close=${this.handleHelpClose}
        ></qd-help-popup>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-instructor': QdInstructor;
  }
}
