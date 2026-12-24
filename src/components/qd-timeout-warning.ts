/**
 * Warning shown a minute before the idle logout (audit F6, WCAG 2.2.1
 * Timing Adjustable).
 *
 * The session ends after ten minutes without activity (SRD 013 SEC-09). A
 * student reading a long page with a screen reader makes no activity the page
 * can see, because the screen reader keeps its reading keys, so without a
 * warning they were logged out while working. This says the session is about
 * to end and offers to keep it: the button takes focus, so a screen reader
 * reads the warning at once.
 *
 * @element qd-timeout-warning
 * @fires {CustomEvent<void>} qd:stay-logged-in - When the student keeps the session
 */

import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { controlFont } from './control-font.js';

@customElement('qd-timeout-warning')
export class QdTimeoutWarning extends LitElement {
  /** Whole seconds left when the warning appears */
  @property({ type: Number }) seconds = 60;

  static styles = css`
    ${controlFont}

    :host {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10002;
      max-width: calc(100vw - 32px);
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
    }

    .warning {
      padding: 12px 16px;
      background: var(--qd-color-warning-tint, #fff3e0);
      color: var(--qd-color-text, #333);
      border: 2px solid var(--qd-color-warning-strong, #b26a00);
      border-radius: 4px;
      box-shadow: 0 2px 8px var(--qd-color-shadow, rgba(0, 0, 0, 0.2));
    }

    h2 {
      margin: 0 0 4px;
      font-size: 15px;
    }

    p {
      margin: 0 0 8px;
      font-size: 13px;
    }

    button {
      min-height: 32px;
      padding: 6px 14px;
      border: none;
      border-radius: 4px;
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-size: 13px;
      cursor: pointer;
    }

    button:focus-visible {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }
  `;

  override firstUpdated(): void {
    this.renderRoot.querySelector('button')?.focus();
  }

  private handleStay = (): void => {
    this.dispatchEvent(new CustomEvent('qd:stay-logged-in', { bubbles: true, composed: true }));
  };

  override render() {
    return html`
      <div
        class="warning"
        role="alertdialog"
        aria-modal="false"
        aria-labelledby="timeout-title"
        aria-describedby="timeout-text"
      >
        <h2 id="timeout-title">Your session is about to end</h2>
        <p id="timeout-text">
          You will be logged out in ${this.seconds} seconds because nothing has happened on the
          page. Your answers are saved.
        </p>
        <button type="button" @click=${this.handleStay}>Stay logged in</button>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-timeout-warning': QdTimeoutWarning;
  }
}
