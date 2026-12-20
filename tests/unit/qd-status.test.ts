/**
 * Unit tests for QdStatus component
 *
 * Tests session display, progress tracking, and logout functionality.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { QdStatus } from '../../src/components/qd-status.js';
import type { SessionCache } from '../../src/types/contracts.js';
import { STORAGE_KEYS } from '../../src/types/contracts.js';
import { setJSON } from '../../src/utils/storage-helpers.js';
import '../../src/components/qd-status.js';

describe('QdStatus Component', () => {
  let element: QdStatus;
  let container: HTMLDivElement;

  beforeEach(async () => {
    container = document.createElement('div');
    document.body.appendChild(container);

    // Clear storage
    sessionStorage.clear();

    element = document.createElement('qd-status');
    container.appendChild(element);

    // Wait for component to render
    await element.updateComplete;
  });

  afterEach(() => {
    container.remove();
    sessionStorage.clear();
  });

  describe('Rendering', () => {
    it('should render the component', () => {
      expect(element).toBeDefined();
      expect(element.tagName.toLowerCase()).toBe('qd-status');
    });

    it('should display session info when cache exists', async () => {
      // Set up session data
      setJSON(STORAGE_KEYS.SESSION, {
        serviceId: 'RN2344',
        name: 'MAYO',
        release: 'Test Release',
        lastActivity: Date.now(),
      });

      // Set up session cache
      const cache: SessionCache = {
        totals: { total: 10, answered: 10, correct: 8 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      // Trigger cache reload
      const event = new CustomEvent('qd:state-changed');
      document.dispatchEvent(event);

      element.requestUpdate();
      await element.updateComplete;

      // Answered and correct are shown separately (SRD 013 SCO-02)
      const shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('10 answered · 8 correct');
      // Check username display
      expect(shadow?.textContent).toContain('MAYO');
      expect(shadow?.textContent).toContain('**2344');
      // A screen reader hears "ID ending 2344", not "star star 2344" (audit F17)
      const masked = shadow?.querySelector('.masked-id');
      expect(masked?.getAttribute('aria-hidden')).toBe('true');
      expect(shadow?.querySelector('.sr-only')?.textContent).toBe('ID ending 2344');
    });

    it('should display username and last 4 digits of serviceId', async () => {
      // Set up session data
      setJSON(STORAGE_KEYS.SESSION, {
        serviceId: 'AB123456',
        name: 'TestUser',
        release: 'Test Release',
        lastActivity: Date.now(),
      });

      // Trigger cache reload
      const event = new CustomEvent('qd:state-changed');
      document.dispatchEvent(event);

      element.requestUpdate();
      await element.updateComplete;

      const shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('TestUser');
      expect(shadow?.textContent).toContain('**3456');
      expect(shadow?.textContent).toContain('Test progress:');
    });

    it('should show answered and correct from stored answers, not registered questions', async () => {
      const cache: SessionCache = {
        totals: { total: 10, answered: 10, correct: 8 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      // Dispatch state-changed event to trigger cache reload
      const event = new CustomEvent('qd:state-changed');
      document.dispatchEvent(event);

      element.requestUpdate();
      await element.updateComplete;

      const shadow = element.shadowRoot;
      // The registered-question figure (total) no longer drives the panel, so
      // it cannot change with the page being viewed
      const progress = shadow?.querySelector('.progress-text')?.textContent?.trim();
      expect(progress).toBe('10 answered · 8 correct');
    });

    it('shows the publication total when the page has one (SRD 013 SCO-03)', async () => {
      const span = document.createElement('span');
      span.id = 'qd-question-total';
      span.textContent = '40';
      document.body.appendChild(span);
      setJSON(STORAGE_KEYS.CACHE, {
        totals: { total: 13, answered: 12, correct: 9 },
        pages: {},
      } satisfies SessionCache);

      document.dispatchEvent(new CustomEvent('qd:state-changed'));
      element.requestUpdate();
      await element.updateComplete;

      expect(element.shadowRoot?.textContent).toContain('12 of 40 answered · 9 correct');
      span.remove();
    });

    it('should display 0% when no questions answered', async () => {
      const cache: SessionCache = {
        totals: { total: 0, answered: 0, correct: 0 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      element.requestUpdate();
      await element.updateComplete;

      const shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('0%');
    });

    it('should render logout button', () => {
      const logoutButton = element.shadowRoot?.querySelector('button');
      expect(logoutButton).toBeDefined();
      expect(logoutButton?.textContent).toContain('Logout');
    });
  });

  describe('Progress Display', () => {
    it('should update when cache changes', async () => {
      // Initial cache
      const cache: SessionCache = {
        totals: { total: 5, answered: 5, correct: 3 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      element.requestUpdate();
      await element.updateComplete;

      let shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('5');
      expect(shadow?.textContent).toContain('3');

      // Update cache
      cache.totals.answered = 10;
      cache.totals.correct = 8;
      setJSON(STORAGE_KEYS.CACHE, cache);

      // Emit state changed event
      const event = new CustomEvent('qd:state-changed');
      document.dispatchEvent(event);

      element.requestUpdate();
      await element.updateComplete;

      shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('10');
      expect(shadow?.textContent).toContain('8');
    });
  });

  describe('Logout Functionality', () => {
    it('should emit qd:logout event when logout button clicked', async () => {
      let eventFired = false;
      element.addEventListener('qd:logout', () => {
        eventFired = true;
      });

      const logoutButton = element.shadowRoot?.querySelector('button') as HTMLButtonElement;
      expect(logoutButton).toBeDefined();

      logoutButton.click();
      await element.updateComplete;

      expect(eventFired).toBe(true);
    });

    it('should emit event with bubbles and composed properties', async () => {
      let capturedEvent: Event | null = null;
      element.addEventListener('qd:logout', (e) => {
        capturedEvent = e;
      });

      const logoutButton = element.shadowRoot?.querySelector('button') as HTMLButtonElement;
      logoutButton.click();
      await element.updateComplete;

      expect(capturedEvent).toBeDefined();
      if (capturedEvent) {
        expect((capturedEvent as CustomEvent).bubbles).toBe(true);
        expect((capturedEvent as CustomEvent).composed).toBe(true);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing cache gracefully', async () => {
      // No cache in storage
      element.requestUpdate();
      await element.updateComplete;

      // Should not throw
      expect(element.shadowRoot).toBeDefined();

      // Should show zeros
      const shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('0');
    });

    it('should handle empty pages object', async () => {
      const cache: SessionCache = {
        totals: { total: 0, answered: 0, correct: 0 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      element.requestUpdate();
      await element.updateComplete;

      // Should not throw
      expect(element.shadowRoot).toBeDefined();
    });

    it('should handle division by zero for percentage', async () => {
      const cache: SessionCache = {
        totals: { total: 0, answered: 0, correct: 0 },
        pages: {},
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      element.requestUpdate();
      await element.updateComplete;

      const shadow = element.shadowRoot;
      // Should show 0% not NaN% or Infinity%
      expect(shadow?.textContent).toContain('0%');
      expect(shadow?.textContent).not.toContain('NaN');
      expect(shadow?.textContent).not.toContain('Infinity');
    });
  });

  describe('Real-time Updates', () => {
    it('should listen for qd:state-changed events', async () => {
      const cache: SessionCache = {
        totals: { total: 5, answered: 5, correct: 3 },
        pages: {
          'page-1': { state: 'incomplete', total: 5, answered: 5, correct: 3, answers: [] },
        },
      };
      setJSON(STORAGE_KEYS.CACHE, cache);

      element.requestUpdate();
      await element.updateComplete;

      // Update cache
      cache.totals.correct = 5;
      cache.pages['page-1']!.state = 'complete';
      cache.pages['page-1']!.correct = 5;
      setJSON(STORAGE_KEYS.CACHE, cache);

      // Emit state changed event
      const event = new CustomEvent('qd:state-changed', {
        detail: { pageId: 'page-1', state: 'complete' },
      });
      document.dispatchEvent(event);

      element.requestUpdate();
      await element.updateComplete;

      const shadow = element.shadowRoot;
      expect(shadow?.textContent).toContain('5');
    });
  });
  describe('Focus after login (issue #124)', () => {
    const studentSession = () =>
      setJSON(STORAGE_KEYS.SESSION, {
        serviceId: 'RN2344',
        name: 'MAYO',
        release: 'Test Release',
        lastActivity: Date.now(),
      });
    const settle = () => new Promise((resolve) => setTimeout(resolve, 10));
    const focusedPanel = () =>
      element.shadowRoot?.activeElement?.classList.contains('status-panel');

    it('takes focus when the login form that held it has gone', async () => {
      studentSession();
      (document.activeElement as HTMLElement | null)?.blur();
      document.dispatchEvent(new CustomEvent('qd:login', { detail: { role: 'student' } }));
      await settle();
      expect(focusedPanel()).toBe(true);
    });

    it('leaves focus alone when a control on the page already has it', async () => {
      studentSession();
      const other = document.createElement('button');
      container.appendChild(other);
      other.focus();
      document.dispatchEvent(new CustomEvent('qd:login', { detail: { role: 'student' } }));
      await settle();
      expect(document.activeElement).toBe(other);
      expect(focusedPanel()).toBeFalsy();
    });
  });
});
