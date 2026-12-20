/**
 * Student Answers Component
 *
 * Reusable, Shadow-DOM-isolated display of student quiz answers for the
 * instructor overlay. Bindings are auto-escaped (no `innerHTML`), and all
 * styles live in `static styles` (no global CSS).
 *
 * @element qd-student-answers
 */

import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { StudentAnswerDisplay } from '../services/answer-display.js';

/**
 * Renders the list of student answers for a single question.
 */
@customElement('qd-student-answers')
export class QdStudentAnswers extends LitElement {
  /** Formatted student answers to display. */
  @property({ attribute: false })
  answers: StudentAnswerDisplay[] = [];

  static override styles = css`
    :host {
      display: block;
      margin-top: 12px;
      padding: 8px;
      background: var(--qd-color-surface-alt, #f8f9fa);
      border-radius: 4px;
      border: 1px solid var(--qd-color-border-subtle, #dee2e6);
    }

    .qd-student-answer {
      font-size: 12px;
      padding: 4px 0;
      line-height: 1.4;
    }

    /* The -strong text colours (5:1 and more on this panel); the old fallbacks
       were 2.97:1 and 4.29:1, and right or wrong was shown by colour alone
       (audit F7) */
    .qd-student-answer.qd-correct {
      color: var(--qd-color-success-strong, #1a6b2d);
    }

    .qd-student-answer.qd-incorrect {
      color: var(--qd-color-danger-strong, #b02a37);
    }

    .qd-mark {
      display: inline-block;
      width: 1.2em;
      font-weight: 700;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .qd-student-name {
      font-weight: 600;
    }

    .qd-student-answer-text {
      margin: 0 4px;
    }

    .qd-timestamp {
      color: var(--qd-color-text-muted, #555);
      font-size: 11px;
      margin-left: 8px;
    }
  `;

  override render() {
    return this.answers.map(
      (sa) =>
        html`<div class="qd-student-answer ${sa.cssClass}">
          <span class="qd-mark" aria-hidden="true">${sa.success ? '✓' : '✗'}</span>
          <span class="sr-only">${sa.success ? 'correct' : 'incorrect'}</span>
          <span class="qd-student-name">${sa.name} (${sa.maskedServiceId})</span>:
          <span class="qd-student-answer-text">${sa.answer}</span>
          <span class="qd-timestamp">${sa.formattedTimestamp}</span>
        </div>`,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-student-answers': QdStudentAnswers;
  }
}
