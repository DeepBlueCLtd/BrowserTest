/**
 * Tests for qd-help-popup.ts component
 *
 * Feature: 008-user-guidance-popups
 * TDD: These tests are written FIRST, before implementation.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { QdHelpPopup } from '../../../src/components/qd-help-popup';

// Import component
import '../../../src/components/qd-help-popup.js';

describe('qd-help-popup', () => {
  let container: HTMLElement;
  let element: QdHelpPopup;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  // The popup renders a qd-modal (a native <dialog>) in its own shadow root
  const modal = () => element.shadowRoot?.querySelector('qd-modal') ?? null;
  const dialog = () => modal()?.shadowRoot?.querySelector('dialog') ?? null;
  const part = (selector: string) => element.shadowRoot?.querySelector(selector) ?? null;
  const closeButton = () =>
    modal()?.shadowRoot?.querySelector<HTMLElement>('.close-button') ?? null;

  async function createPopup(
    options: {
      open?: boolean;
      title?: string;
      content?: string;
    } = {},
  ): Promise<QdHelpPopup> {
    element = document.createElement('qd-help-popup');
    if (options.title) element.title = options.title;
    if (options.content) element.content = options.content;
    container.appendChild(element);
    await element.updateComplete;
    // Set open last to trigger portal creation
    if (options.open) {
      element.open = true;
      await element.updateComplete;
      // Wait for portal to be created
      await new Promise((r) => setTimeout(r, 50));
    }
    return element;
  }

  describe('initial state', () => {
    it('is hidden by default', async () => {
      const el = await createPopup();
      expect(el.open).toBe(false);
      expect(dialog()?.open).toBe(false);
    });

    it('has default title "Help"', async () => {
      const el = await createPopup();
      expect(el.title).toBe('Help');
    });

    it('has empty content by default', async () => {
      const el = await createPopup();
      expect(el.content).toBe('');
    });
  });

  describe('opening behavior', () => {
    it('opens the dialog when opened', async () => {
      await createPopup({
        open: true,
        title: 'Test Help',
        content: '<p>Help content</p>',
      });
      expect(dialog()?.open).toBe(true);
    });

    it('displays the title', async () => {
      await createPopup({
        open: true,
        title: 'Login Help',
        content: '<p>Content</p>',
      });
      const title = part('.qd-help-title');
      expect(title?.textContent).toBe('Login Help');
    });

    it('displays the content', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>This is help content</p>',
      });
      const body = part('.qd-help-body');
      expect(body?.innerHTML).toContain('This is help content');
    });

    it('renders HTML content', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<h3>Title</h3><p><strong>Bold</strong> text</p>',
      });
      const body = part('.qd-help-body');
      expect(body?.innerHTML).toContain('<h3>Title</h3>');
      expect(body?.innerHTML).toContain('<strong>Bold</strong>');
    });
  });

  describe('closing behavior', () => {
    it('closes on Escape key', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
      document.dispatchEvent(event);
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(el.open).toBe(false);
      expect(dialog()?.open).toBe(false);
    });

    it('closes on backdrop click', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      // A click whose target is the dialog itself, not its content
      dialog()?.click();
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(el.open).toBe(false);
    });

    it('closes on close button click', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      const closeBtn = closeButton();
      closeBtn?.click();
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(el.open).toBe(false);
    });

    it('does NOT close on content click', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      (part('.qd-help-body') as HTMLElement).click();
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(el.open).toBe(true);
    });

    it('emits qd:modal-close event on close', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      const closeHandler = vi.fn();
      el.addEventListener('qd:modal-close', closeHandler);

      const closeBtn = closeButton();
      closeBtn?.click();
      await el.updateComplete;

      expect(closeHandler).toHaveBeenCalled();
    });

    it('closes the dialog on close', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      el.open = false;
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(dialog()?.open).toBe(false);
    });
  });

  describe('accessibility', () => {
    it('is a native dialog', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      expect(dialog()).toBeTruthy();
    });

    it('has aria-modal="true"', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      expect(dialog()?.getAttribute('aria-modal')).toBe('true');
    });

    it('is labelled by its title', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      const labelId = dialog()?.getAttribute('aria-labelledby') ?? '';
      const label = modal()?.shadowRoot?.getElementById(labelId);
      expect(label?.querySelector('slot[name="header"]')).toBeTruthy();
      expect(part('[slot="header"]')?.textContent).toBe('Test');
    });

    it('close button has aria-label="Close"', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      expect(closeButton()?.getAttribute('aria-label')).toBe('Close');
    });

    it('focuses close button when opened', async () => {
      await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      await new Promise((r) => setTimeout(r, 100)); // Wait for focus

      expect(modal()?.shadowRoot?.activeElement).toBe(closeButton());
    });
  });

  describe('close() method', () => {
    it('provides close() method that closes popup', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });

      el.close();
      await el.updateComplete;
      await new Promise((r) => setTimeout(r, 50));

      expect(el.open).toBe(false);
    });

    it('close() method emits qd:modal-close event', async () => {
      const el = await createPopup({
        open: true,
        title: 'Test',
        content: '<p>Content</p>',
      });
      const closeHandler = vi.fn();
      el.addEventListener('qd:modal-close', closeHandler);

      el.close();
      await el.updateComplete;

      expect(closeHandler).toHaveBeenCalled();
    });
  });

  it('offers the walkthrough where there is one, closing first (spec 014)', async () => {
    await createPopup({ open: true });
    expect(part('.walkthrough-button')).toBeNull();
    element.walkthrough = true;
    await element.updateComplete;
    const started = vi.fn();
    document.addEventListener('qd:walkthrough-start', started, { once: true });
    (part('.walkthrough-button') as HTMLButtonElement).click();
    expect(element.open).toBe(false);
    expect(started).toHaveBeenCalledOnce();
  });
});
