/**
 * Help Popup Component
 *
 * A modal popup that displays contextual help content.
 * Built on qd-modal (a native <dialog>), with help-specific styling.
 *
 * @element qd-help-popup
 * @fires {CustomEvent} qd:modal-close - Emitted when popup closes
 *
 * @example
 * ```html
 * <qd-help-popup
 *   .open=${this.helpOpen}
 *   title="Login Help"
 *   .content=${helpContent}
 *   @qd:modal-close=${() => this.helpOpen = false}
 * ></qd-help-popup>
 * ```
 *
 * Feature: 008-user-guidance-popups
 */

import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import './qd-modal.js';

/**
 * Help popup modal component
 */
@customElement('qd-help-popup')
export class QdHelpPopup extends LitElement {
  static override styles = css`
    :host {
      display: contents;
    }

    .qd-help-body {
      max-width: 410px;
      line-height: 1.6;
      color: var(--qd-color-text, #444);
    }

    .qd-help-body h3 {
      margin-top: 0;
      margin-bottom: 12px;
      color: var(--qd-color-text, #333);
      font-size: 16px;
    }

    .qd-help-body p {
      margin: 0 0 12px 0;
    }

    .qd-help-body p:last-child {
      margin-bottom: 0;
    }

    .walkthrough-button {
      margin-top: 16px;
      padding: 8px 14px;
      border: 1px solid var(--qd-color-border, #767676);
      border-radius: 4px;
      background: none;
      color: var(--qd-color-text, #333);
      font: inherit;
      cursor: pointer;
    }

    .walkthrough-button:focus-visible {
      outline: 3px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .qd-help-body strong {
      color: var(--qd-color-text, #333);
    }
  `;

  /**
   * Whether the popup is open
   */
  @property({ type: Boolean, reflect: true })
  open = false;

  /**
   * Popup title
   */
  @property({ type: String })
  title = 'Help';

  /**
   * HTML content to display (from readHelpContent: the publication's own
   * help spans, written by the template)
   */
  @property({ type: String })
  content = '';

  /** Whether to offer the walkthrough (spec 014) */
  @property({ type: Boolean })
  walkthrough = false;

  /**
   * Close the popup and emit event
   */
  close() {
    this.open = false;
    this.dispatchEvent(
      new CustomEvent('qd:modal-close', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * qd-modal closed itself (Escape, backdrop, close button). Its own
   * qd:modal-close event carries on out to whoever opened the popup.
   */
  private handleModalClose = () => {
    this.open = false;
  };

  /** Close, then start the walkthrough for whoever is logged in, or nobody. */
  private startWalkthrough = () => {
    this.close();
    document.dispatchEvent(new CustomEvent('qd:walkthrough-start'));
  };

  override render() {
    // The help text is rendered only while open, so a closed popup adds no
    // text to the page (each panel has one, and they repeat button labels)
    return html`
      <qd-modal .open=${this.open} @qd:modal-close=${this.handleModalClose}>
        <span slot="header" class="qd-help-title">${this.title}</span>
        ${this.open ? html`<div class="qd-help-body">${unsafeHTML(this.content)}</div>` : nothing}
        ${
          this.open && this.walkthrough
            ? html`<button type="button" class="walkthrough-button" @click=${this.startWalkthrough}>
                Show the walkthrough
              </button>`
            : nothing
        }
      </qd-modal>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-help-popup': QdHelpPopup;
  }
}
