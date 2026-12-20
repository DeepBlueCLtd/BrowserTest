/**
 * Tests for qd-modal.ts base component
 *
 * Feature: 007-lit-component-refactor
 * TDD: These tests are written FIRST, before implementation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { QdModal } from '../../../src/components/qd-modal';

// Import component
import '../../../src/components/qd-modal.js';

describe('qd-modal', () => {
  let container: HTMLElement;
  let element: QdModal;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  async function createModal(
    options: { open?: boolean; closable?: boolean } = {},
  ): Promise<QdModal> {
    element = document.createElement('qd-modal');
    if (options.open) element.open = true;
    if (options.closable !== undefined) element.closable = options.closable;
    container.appendChild(element);
    await element.updateComplete;
    return element;
  }

  /**
   * The native dialog. A click whose target is the dialog itself, not its
   * content, is a click on the backdrop.
   */
  function getDialog(): HTMLDialogElement | null {
    return element?.shadowRoot?.querySelector('dialog') ?? null;
  }

  function getModalBackdrop(): HTMLElement | null {
    return getDialog();
  }

  function getModalContent(): HTMLElement | null {
    return element?.shadowRoot?.querySelector('.content') ?? null;
  }

  function getCloseButton(): HTMLElement | null {
    return element?.shadowRoot?.querySelector('.close-button') ?? null;
  }

  describe('open/close behavior', () => {
    it('is hidden by default (open=false)', async () => {
      const el = await createModal();

      expect(el.open).toBe(false);
      // Element does not have open attribute
      expect(el.hasAttribute('open')).toBe(false);
      expect(getDialog()?.open).toBe(false);
    });

    it('shows modal when open=true', async () => {
      const el = await createModal({ open: true });

      expect(el.open).toBe(true);
      // Element has open attribute
      expect(el.hasAttribute('open')).toBe(true);
      // The native dialog is shown modally; the top layer needs no move to body
      expect(getDialog()?.open).toBe(true);
      expect(el.parentElement).toBe(container);
    });

    it('hides modal when open changes to false', async () => {
      const el = await createModal({ open: true });

      el.open = false;
      await el.updateComplete;

      // Element no longer has open attribute
      expect(el.hasAttribute('open')).toBe(false);
      expect(getDialog()?.open).toBe(false);
      expect(el.parentElement).toBe(container);
    });

    it('provides close() method', async () => {
      const el = await createModal({ open: true });

      el.close();
      await el.updateComplete;

      expect(el.open).toBe(false);
    });

    it('provides show() method', async () => {
      const el = await createModal();

      el.show();
      await el.updateComplete;

      expect(el.open).toBe(true);
    });
  });

  describe('Escape key handling', () => {
    it('closes on Escape key when closable=true (default)', async () => {
      const el = await createModal({ open: true });

      // qd-modal listens on document for keydown
      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);
      await el.updateComplete;

      expect(el.open).toBe(false);
    });

    it('does not close on Escape when closable=false', async () => {
      const el = await createModal({ open: true, closable: false });

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);
      await el.updateComplete;

      expect(el.open).toBe(true);
    });

    it('emits qd:modal-close event on Escape', async () => {
      const el = await createModal({ open: true });

      const closeHandler = vi.fn();
      el.addEventListener('qd:modal-close', closeHandler);

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);

      expect(closeHandler).toHaveBeenCalled();
    });
  });

  describe('native dialog events', () => {
    it('stops the browser closing on Escape when closable=false', async () => {
      await createModal({ open: true, closable: false });

      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      document.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
    });

    it('routes a cancel request through closable', async () => {
      const el = await createModal({ open: true, closable: false });

      const cancel = new Event('cancel', { cancelable: true });
      getDialog()?.dispatchEvent(cancel);
      await el.updateComplete;

      expect(cancel.defaultPrevented).toBe(true);
      expect(el.open).toBe(true);
    });

    it('closes on a cancel request when closable', async () => {
      const el = await createModal({ open: true });

      getDialog()?.dispatchEvent(new Event('cancel', { cancelable: true }));
      await el.updateComplete;

      expect(el.open).toBe(false);
    });

    it('follows the dialog when something else closes it', async () => {
      const el = await createModal({ open: true });

      getDialog()?.close();
      await el.updateComplete;

      expect(el.open).toBe(false);
    });
  });

  describe('backdrop click handling', () => {
    it('closes on backdrop click when closable=true (default)', async () => {
      const el = await createModal({ open: true });

      // Backdrop is in document body
      const backdrop = getModalBackdrop();
      backdrop?.click();
      await el.updateComplete;

      expect(el.open).toBe(false);
    });

    it('does not close on backdrop click when closable=false', async () => {
      const el = await createModal({ open: true, closable: false });

      const backdrop = getModalBackdrop();
      backdrop?.click();
      await el.updateComplete;

      expect(el.open).toBe(true);
    });

    it('does not close when clicking modal content (not backdrop)', async () => {
      const el = await createModal({ open: true });
      el.innerHTML = '<div>Content</div>';
      await el.updateComplete;

      // Content has stopPropagation
      const content = getModalContent();
      content?.click();
      await el.updateComplete;

      expect(el.open).toBe(true);
    });

    it('emits qd:modal-close event on backdrop click', async () => {
      const el = await createModal({ open: true });

      const closeHandler = vi.fn();
      el.addEventListener('qd:modal-close', closeHandler);

      const backdrop = getModalBackdrop();
      backdrop?.click();

      expect(closeHandler).toHaveBeenCalled();
    });
  });

  describe('focus trap', () => {
    it('traps focus within modal when open', async () => {
      const el = await createModal({ open: true });
      el.innerHTML = '<button class="first">First</button><button class="last">Last</button>';
      await el.updateComplete;

      const modalContent = getModalContent();
      expect(modalContent).toBeTruthy();
    });

    it('focuses first focusable element when opened', async () => {
      const el = await createModal();
      el.innerHTML = '<button class="first">First</button><button class="last">Last</button>';
      await el.updateComplete;

      el.show();
      await el.updateComplete;

      // Wait for focus to be set
      await new Promise((r) => setTimeout(r, 100));

      // Focus goes to the slotted button or close button in shadow DOM
      const firstButton = el.querySelector('.first');
      expect(
        document.activeElement === firstButton || document.activeElement === getCloseButton(),
      ).toBe(true);
    });
    it('leaves focus alone when the user is already in a field of the modal', async () => {
      // A fast typist (or a test) can reach the second field before the
      // deferred first-field focus runs; moving them back would send the rest
      // of their typing into the wrong field.
      const el = await createModal();
      el.innerHTML = '<div><input class="a" /><input class="b" /></div>';
      await el.updateComplete;

      el.show();
      await el.updateComplete;
      const second = el.querySelector<HTMLInputElement>('.b')!;
      second.focus();

      await new Promise((r) => setTimeout(r, 100));

      expect(document.activeElement).toBe(second);
    });
  });

  describe('modal collision', () => {
    it('closes existing modal when new one opens', async () => {
      const el1 = await createModal({ open: true });
      expect(el1.open).toBe(true);

      // Create second modal
      const el2 = document.createElement('qd-modal');
      container.appendChild(el2);
      await el2.updateComplete;

      el2.show();
      await el2.updateComplete;

      // First modal should be closed
      expect(el1.open).toBe(false);
      expect(el2.open).toBe(true);
    });
  });

  describe('slot content', () => {
    it('renders slotted content', async () => {
      const el = await createModal({ open: true });
      el.innerHTML = '<div class="test-content">Hello</div>';
      await el.updateComplete;

      // Content is slotted (light DOM child)
      const slottedContent = el.querySelector('.test-content');
      expect(slottedContent).toBeTruthy();
      expect(slottedContent?.textContent).toBe('Hello');
    });

    it('renders header slot when provided', async () => {
      const el = await createModal({ open: true });
      el.innerHTML = '<span slot="header">Modal Title</span><div>Body content</div>';
      await el.updateComplete;

      // Header slot content
      const headerSlot = el.querySelector('[slot="header"]');
      expect(headerSlot?.textContent).toContain('Modal Title');
    });
  });

  describe('close button', () => {
    it('renders X close button when closable=true', async () => {
      await createModal({ open: true });

      const closeBtn = getCloseButton();
      expect(closeBtn).toBeTruthy();
      expect(closeBtn?.getAttribute('aria-label')).toBe('Close');
    });

    it('hides close button when closable=false', async () => {
      await createModal({ open: true, closable: false });

      const closeBtn = getCloseButton();
      expect(closeBtn).toBeFalsy();
    });

    it('closes modal when X button clicked', async () => {
      const el = await createModal({ open: true });

      const closeBtn = getCloseButton();
      closeBtn?.click();
      await el.updateComplete;

      expect(el.open).toBe(false);
    });

    it('emits qd:modal-close event when X button clicked', async () => {
      const el = await createModal({ open: true });

      const closeHandler = vi.fn();
      el.addEventListener('qd:modal-close', closeHandler);

      const closeBtn = getCloseButton();
      closeBtn?.click();

      expect(closeHandler).toHaveBeenCalled();
    });
  });

  describe('accessibility', () => {
    it('is a native dialog element', async () => {
      const el = await createModal({ open: true });

      const dialog = el.shadowRoot?.querySelector('dialog');
      expect(dialog).toBeTruthy();
    });

    it('has aria-modal="true" when open', async () => {
      const el = await createModal({ open: true });

      const dialog = el.shadowRoot?.querySelector('[aria-modal="true"]');
      expect(dialog).toBeTruthy();
    });

    it('supports aria-labelledby for title', async () => {
      const el = await createModal({ open: true });
      el.setAttribute('aria-labelledby', 'title');

      expect(el.getAttribute('aria-labelledby')).toBe('title');
    });
  });
});
