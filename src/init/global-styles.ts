/**
 * Global style injection.
 *
 * Owns the single global CSS literal required by the quiz system (the only
 * non-Shadow-DOM CSS) and injects it once. Extracted from `bootstrap.ts` so the
 * bootstrap module stays a thin sequencer.
 */

import { info } from '../utils/logger.js';

/** Global CSS injected once into <head>. */
const GLOBAL_CSS = `
    /* Sonar Quiz System - Global Styles */
    .qd-hidden {
      display: none !important;
    }

    /* Quiz table interactive mode styles */
    .qd-quiz-interactive .qd-quiz-input {
      width: 100%;
      padding: 0.5rem;
      font-size: inherit;
      border: 1px solid var(--qd-color-border, #ccc);
      border-radius: 4px;
    }

    /*
     * A visible focus ring on every answer control: the WebHelp page CSS
     * removes the browser's own from text inputs, which left the numeric
     * answer box with no focus indicator at all (audit F3, WCAG 2.4.7)
     */
    .qd-quiz-interactive .qd-quiz-input:focus-visible,
    .qd-analysis-interactive .qd-editable:focus-visible {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    /* Ensure select elements inherit font properly */
    .qd-quiz-interactive select.qd-quiz-input {
      font-family: inherit;
      font-size: inherit;
    }

    /* Visually hidden text that screen readers still announce (SRD 013 A11Y-02) */
    .qd-sr-only {
      position: absolute !important;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    /* Validation styling for answer cells */
    .qd-quiz-interactive .qd-answer-correct {
      background-color: var(--qd-color-success-tint, #d4edda) !important;
      border-color: var(--qd-color-success, #28a745) !important;
    }

    .qd-quiz-interactive .qd-answer-incorrect {
      background-color: var(--qd-color-danger-tint, #f8d7da) !important;
      border-color: var(--qd-color-danger, #dc3545) !important;
    }

    /* Non-colour correctness cue: a mark plus hidden text (SRD 013 A11Y-02) */
    .qd-answer-feedback {
      display: inline-block;
      margin-top: 4px;
      font-size: 0.9em;
      font-weight: 600;
    }

    /* #1a6b2d is 5.3:1 on the success tint (#1e7b34 was 4.3:1; issue #124) */
    .qd-answer-correct .qd-answer-feedback {
      color: var(--qd-color-success-strong, #1a6b2d);
    }

    .qd-answer-incorrect .qd-answer-feedback {
      color: var(--qd-color-danger-strong, #b02a37);
    }

    /* Invalid numeric input message (SRD 013 UX-03) */
    .qd-input-error {
      display: block;
      margin-top: 4px;
      font-size: 0.85em;
      color: var(--qd-color-danger-strong, #b02a37);
    }

    .qd-quiz-interactive .qd-quiz-input[aria-invalid='true'] {
      border-color: var(--qd-color-danger-strong, #b02a37);
      outline-color: var(--qd-color-danger-strong, #b02a37);
    }

    /* Prompt shown above quiz tables while nobody is logged in (SRD 013 UX-05) */
    .qd-login-notice {
      margin: 0 0 8px;
      padding: 6px 10px;
      border-left: 3px solid var(--qd-color-primary, #1d6fb8);
      background: var(--qd-color-primary-tint, #e8f1fb);
      color: var(--qd-color-primary-strong, #0b4f8a);
      font-size: 0.9em;
    }

    /* In place of the login panel, in a browser that cannot run the course */
    .qd-browser-notice {
      margin: 0;
      padding: 10px 12px;
      border: 2px solid var(--qd-color-danger, #d32f2f);
      background: var(--qd-color-danger-tint, #ffebee);
      color: var(--qd-color-text, #333);
      font-size: 1rem;
      font-weight: 600;
    }

    /*
     * Narrow screens: give the header's panel container its own full-width row
     * so the login and status panels stay on screen (SRD 013 UX-06)
     */
    /* !important: Oxygen's c-no-wrap and Bootstrap's navbar-collapse rules
       outrank a single class; these only touch elements we marked */
    @media (max-width: 1000px) {
      .qd-panel-host-parent {
        flex-wrap: wrap !important;
      }

      .qd-panel-host-parent > .qd-panel-host {
        flex: 1 1 100% !important;
        max-width: 100% !important;
        justify-content: flex-end;
      }

      .qd-panel-host qd-login,
      .qd-panel-host qd-status,
      .qd-panel-host qd-instructor {
        max-width: 100%;
      }
    }

    /* Home page badge styles (R/A/G indicators) */
    .qd-badge-red {
      border-left: 4px solid var(--qd-color-danger, #d32f2f) !important;
      background-color: var(--qd-color-danger-tint, #ffebee) !important;
    }

    .qd-badge-amber {
      border-left: 4px solid var(--qd-color-warning, #ff9800) !important;
      background-color: var(--qd-color-warning-tint, #fff3e0) !important;
    }

    .qd-badge-green {
      border-left: 4px solid var(--qd-color-success, #4caf50) !important;
      background-color: var(--qd-color-success-tint, #e8f5e9) !important;
    }

    /* The page state in words, beside the colour (audit F5). The border is
       currentColor, so it stays visible in Windows High Contrast. */
    .qd-badge-state {
      display: inline-block;
      margin-left: 0.6em;
      padding: 0.1em 0.5em;
      border: 1px solid currentColor;
      border-radius: 1em;
      font-size: 0.55em;
      font-weight: 600;
      vertical-align: middle;
      white-space: nowrap;
    }

    /* A comma for screen readers only, so the title and state are not run together */
    .qd-badge-sep {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }

    /* Instructor-mode student answers/entries are now rendered by the
       Shadow-DOM <qd-student-answers> / <qd-student-entries> components, which
       own their styles. No global rules are needed here. */
  `;

/**
 * Inject the global CSS once. Must be called before any table enhancement.
 */
export function injectGlobalStyles(): void {
  // Check if styles already injected
  if (document.getElementById('qd-global-styles')) {
    return;
  }

  const style = document.createElement('style');
  style.id = 'qd-global-styles';
  style.textContent = GLOBAL_CSS;

  document.head.appendChild(style);
  info('Global styles injected');
}
