/**
 * Styles for the <qd-login> component.
 *
 * Extracted from qd-login.ts to keep the component focused on behavior.
 */

import { css } from 'lit';
import { controlFont } from './control-font.js';

export const loginStyles = css`
  ${controlFont}

  :host {
    display: none; /* Hidden if already logged in */
    font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
  }

  :host([data-show]) {
    display: block;
  }

  .login-container {
    padding: 8px 12px;
    background: var(--qd-color-surface, #fff);
    border: 1px solid var(--qd-color-border, #ddd);
    border-radius: 4px;
    /* Wide enough to keep every control on one row, including the PIN field
         with its "PIN (4 digits)" placeholder. The surrounding header has
         ample horizontal space; this panel was the constraint, not the page. */
    max-width: 560px;
  }

  /*
     * Messages share the title row: the space left of the title is otherwise
     * empty, so a hint, error or lockout notice needs no row of its own and
     * the header does not resize as they come and go (SRD 013 UX-11). An
     * earlier reserved row under the form left an empty band on every page.
     */
  .header-row {
    display: flex;
    align-items: center;
    /* Wraps at narrow widths so the title's buttons stay on screen (audit F10) */
    flex-wrap: wrap;
    gap: 8px;
    /* Tall enough for a message, so one appearing does not move the form */
    min-height: 22px;
    margin: 0 0 8px 0;
  }

  .message-slot {
    flex: 1 1 auto;
    min-width: 0;
    text-align: left;
  }

  .title {
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
    margin: 0 0 0 auto;
    font-size: 15px;
    font-weight: 600;
    color: var(--qd-color-text, #333);
  }

  .login-form {
    display: flex;
    gap: 6px;
    align-items: flex-end;
    flex-wrap: wrap;
  }

  /* Visible labels: a placeholder vanishes as soon as the student types (audit F12) */
  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .field-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--qd-color-text, #333);
  }

  input {
    padding: 6px 10px;
    border: 1px solid var(--qd-color-border, #ccc);
    border-radius: 4px;
    font-size: 11px;
    width: 110px;
    min-width: 75px;
    max-width: 110px;
  }

  input.pin-input {
    /* Sized to show the "PIN (4 digits)" placeholder in full, so the field
         states its own rule rather than reading as an unexplained box. */
    width: 88px;
    min-width: 88px;
    max-width: 88px;
    text-align: center;
    letter-spacing: 1px;
  }

  input:focus {
    outline: none;
    border-color: var(--qd-color-primary, #0066cc);
    box-shadow: 0 0 0 2px var(--qd-color-focus-ring, rgba(0, 102, 204, 0.45));
  }

  input:disabled {
    background-color: var(--qd-color-surface-alt, #f5f5f5);
    cursor: not-allowed;
  }

  button {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    white-space: nowrap;
  }

  .login-btn {
    background: var(--qd-color-primary, #0066cc);
    color: var(--qd-color-on-accent, white);
  }

  .login-btn:hover:not(:disabled) {
    background: var(--qd-color-primary-strong, #0052a3);
  }

  .login-btn:disabled {
    background: var(--qd-color-surface-muted, #ccc);
    cursor: not-allowed;
  }

  .instructor-btn {
    background: var(--qd-color-neutral, #6c757d);
    color: var(--qd-color-on-accent, white);
  }

  .instructor-btn:hover {
    background: var(--qd-color-neutral-strong, #5a6268);
  }

  input[aria-invalid='true'] {
    border-color: var(--qd-color-danger, #d32f2f);
  }

  .hint-message {
    width: 100%;
    /* Padding inside the 100% width, so long messages stay in the panel */
    box-sizing: border-box;
    color: var(--qd-color-text-muted, #555);
    font-size: 11px;
    padding: 4px 8px;
    background: var(--qd-color-surface-alt, #f1f3f4);
    border-radius: 3px;
    border-left: 3px solid var(--qd-color-neutral, #9aa0a6);
  }

  .notice-message {
    color: var(--qd-color-primary-strong, #0b4f8a);
    font-size: 11px;
    margin: 0 0 6px;
    padding: 4px 8px;
    background: var(--qd-color-primary-tint, #e8f1fb);
    border-radius: 3px;
    border-left: 3px solid var(--qd-color-primary, #1d6fb8);
  }

  .error-message {
    width: 100%;
    /* Padding inside the 100% width, so long messages stay in the panel */
    box-sizing: border-box;
    color: var(--qd-color-danger-strong, #d32f2f);
    font-size: 11px;
    padding: 4px 8px;
    background: var(--qd-color-danger-tint, #ffebee);
    border-radius: 3px;
    border-left: 3px solid var(--qd-color-danger, #d32f2f);
  }

  .lockout-message {
    width: 100%;
    /* Padding inside the 100% width, so long messages stay in the panel */
    box-sizing: border-box;
    color: var(--qd-color-warning-strong, #f57c00);
    font-size: 11px;
    margin-top: 3px;
    padding: 4px 8px;
    background: var(--qd-color-warning-tint, #fff3e0);
    border-radius: 3px;
    border-left: 3px solid var(--qd-color-warning, #f57c00);
  }

  /* Responsive */
  @media (max-width: 600px) {
    .login-form {
      flex-direction: column;
      align-items: stretch;
    }

    input,
    input.pin-input,
    button {
      width: 100%;
      max-width: none;
      box-sizing: border-box;
    }
  }
`;
