/**
 * Base Modal Component
 *
 * Reusable modal built on the native `<dialog>` element, opened with
 * `showModal()`. The browser puts it in the top layer (above every stacking
 * context of the WebHelp page, with no z-index), makes the rest of the page
 * inert so focus cannot leave it, and draws the `::backdrop`.
 * Used as base for scores modal, password modal, and confirm dialogs.
 *
 * @element qd-modal
 * @fires {CustomEvent} qd:modal-close - Emitted when modal closes via Escape or backdrop click
 *
 * @slot - Default slot for modal content
 * @slot header - Optional header slot for modal title
 *
 * Feature: 007-lit-component-refactor
 */

import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { controlFont } from './control-font.js';

// Track currently open modal for collision handling
// Using globalThis to ensure state persists across module re-imports in test environments
const MODAL_STATE_KEY = '__qdModalCurrentRef__';

function getCurrentModal(): QdModal | null {
  return ((globalThis as Record<string, unknown>)[MODAL_STATE_KEY] as QdModal) ?? null;
}

function setCurrentModal(modal: QdModal | null): void {
  (globalThis as Record<string, unknown>)[MODAL_STATE_KEY] = modal;
}

/**
 * Base modal component with common modal behavior
 * The element stays where it is rendered; the dialog's top layer does the stacking.
 */
@customElement('qd-modal')
export class QdModal extends LitElement {
  static override styles = css`
    ${controlFont}

    :host {
      display: contents;
    }

    dialog {
      padding: 0;
      border: none;
      background: var(--qd-color-surface, white);
      color: inherit;
      border-radius: 8px;
      box-shadow: 0 4px 20px var(--qd-color-shadow, rgba(0, 0, 0, 0.3));
      max-width: 90vw;
      max-height: 90vh;
      overflow: auto;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      /* The dialog stays in the page where it was rendered (often inside the
         WebHelp header), so reset what it would otherwise inherit from there */
      color: var(--qd-color-text, #333);
      font-size: 14px;
      font-weight: normal;
      font-style: normal;
      line-height: normal;
      letter-spacing: normal;
      text-align: start;
      text-transform: none;
      white-space: normal;
    }

    dialog[open] {
      animation: qd-modal-slideIn 0.15s ease-out;
    }

    /* No slide-in for people who ask the system for less motion */
    @media (prefers-reduced-motion: reduce) {
      dialog[open] {
        animation: none;
      }
    }

    dialog::backdrop {
      background: var(--qd-color-overlay, rgba(0, 0, 0, 0.5));
    }

    @keyframes qd-modal-slideIn {
      from {
        transform: translateY(-20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 20px;
      border-bottom: 1px solid var(--qd-color-border-subtle, #eee);
      font-weight: 600;
      font-size: 18px;
    }

    .header ::slotted(*) {
      margin: 0;
    }

    .close-button {
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px 8px;
      font-size: 20px;
      color: var(--qd-color-text-muted, #555);
      line-height: 1;
      border-radius: 4px;
      transition:
        background-color 0.2s,
        color 0.2s;
      margin-left: auto;
    }

    .close-button:hover {
      background: var(--qd-color-surface-alt, #f0f0f0);
      color: var(--qd-color-text, #333);
    }

    .close-button:focus {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .body {
      padding: 20px;
    }
  `;

  /**
   * Whether the modal is open
   */
  @property({ type: Boolean, reflect: true })
  open = false;

  /**
   * Whether the modal can be closed via Escape/backdrop click
   */
  @property({ type: Boolean })
  closable = true;

  /**
   * Previously focused element (for focus restoration)
   */
  private previouslyFocused: Element | null = null;

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this.handleKeyDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this.handleKeyDown);

    if (getCurrentModal() === this) {
      setCurrentModal(null);
    }
  }

  override updated(changedProperties: Map<string, unknown>) {
    if (changedProperties.has('open')) {
      if (this.open) {
        this.handleOpen();
      } else {
        this.handleClose();
      }
    }
  }

  override render() {
    return html`
      <dialog
        aria-modal="true"
        aria-labelledby="qd-modal-title"
        @click=${this.handleDialogClick}
        @cancel=${this.handleCancel}
        @close=${this.handleNativeClose}
      >
        <div class="content">
          <div class="header">
            <span class="header-title" id="qd-modal-title"><slot name="header"></slot></span>
            ${
              this.closable
                ? html`<button
                    type="button"
                    class="close-button"
                    @click=${this.handleCloseClick}
                    aria-label="Close"
                    title="Close"
                  >
                    ×
                  </button>`
                : ''
            }
          </div>
          <div class="body">
            <slot></slot>
          </div>
        </div>
      </dialog>
    `;
  }

  /**
   * Open the modal
   */
  show() {
    this.open = true;
  }

  /**
   * Close the modal
   */
  close() {
    this.open = false;
  }

  /**
   * Handle modal opening
   */
  private handleOpen() {
    // Modal collision: close any existing open modal
    const currentModal = getCurrentModal();
    if (currentModal && currentModal !== this) {
      currentModal.close();
    }
    setCurrentModal(this);

    // Store currently focused element for restoration
    this.previouslyFocused = document.activeElement;

    const dialog = this.dialog;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    // Focus first element after render
    requestAnimationFrame(() => {
      this.focusFirstElement();
    });
  }

  /**
   * Handle modal closing
   */
  private handleClose() {
    if (getCurrentModal() === this) {
      setCurrentModal(null);
    }

    const dialog = this.dialog;
    if (dialog?.open) {
      dialog.close();
    }

    // Restore focus
    if (this.previouslyFocused instanceof HTMLElement) {
      this.previouslyFocused.focus();
    }
  }

  private get dialog(): HTMLDialogElement | null {
    return this.shadowRoot?.querySelector('dialog') ?? null;
  }

  /**
   * Focus the first focusable element in the modal
   */
  private focusFirstElement() {
    const content = this.shadowRoot?.querySelector('.content');
    if (!content) return;

    // This runs a frame after opening. If the user has already moved into a
    // field of the modal by then, leave them there: pulling focus back to the
    // first field would send the rest of their typing into the wrong one.
    const root = this.getRootNode() as Document | ShadowRoot;
    const active = root.activeElement;
    if (active && active !== this && this.contains(active)) return;

    // Check slotted content for focusable elements
    const slot = this.shadowRoot?.querySelector('slot:not([name])') as HTMLSlotElement;
    if (slot) {
      const assignedElements = slot.assignedElements({ flatten: true });
      for (const el of assignedElements) {
        const focusable = el.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable) {
          focusable.focus();
          return;
        }
        // Check if element itself is focusable
        if (
          el instanceof HTMLElement &&
          el.matches('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ) {
          el.focus();
          return;
        }
      }
    }

    // Fall back to close button
    const closeBtn = this.shadowRoot?.querySelector<HTMLElement>('.close-button');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  /**
   * Escape. Handled on keydown, before the browser turns it into a `cancel`,
   * so a modal that is not closable stays open however often Escape is pressed.
   */
  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.open) return;
    event.preventDefault();
    this.requestClose();
  };

  /**
   * A close request the keydown handler did not see (for example a platform
   * back gesture). The browser would close the dialog itself; route it
   * through `closable` instead.
   */
  private handleCancel = (event: Event) => {
    event.preventDefault();
    this.requestClose();
  };

  /**
   * A click on the dialog element itself, not on its content, is a click on
   * the backdrop: the content fills the dialog box.
   */
  private handleDialogClick = (event: MouseEvent) => {
    if (event.target === event.currentTarget) {
      this.requestClose();
    }
  };

  /**
   * Keep `open` in step if the dialog was closed by anything other than us.
   */
  private handleNativeClose = () => {
    if (this.open) {
      this.open = false;
    }
  };

  private handleCloseClick = () => {
    this.emitCloseEvent();
    this.close();
  };

  private requestClose() {
    if (this.closable) {
      this.emitCloseEvent();
      this.close();
    }
  }

  /**
   * Emit close event
   */
  private emitCloseEvent() {
    const event = new CustomEvent('qd:modal-close', {
      bubbles: true,
      composed: true,
    });
    this.dispatchEvent(event);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qd-modal': QdModal;
  }
}
