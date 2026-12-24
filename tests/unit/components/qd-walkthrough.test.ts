/** The introductory walkthrough, before and after login (spec 014). */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../../../src/components/qd-walkthrough.js';
import type { QdWalkthrough } from '../../../src/components/qd-walkthrough.js';
import { getStorageService, resetStorageService } from '../../../src/services/storage-service.js';
import {
  STORAGE_KEYS,
  type SessionData,
  type StudentRecord,
} from '../../../src/types/contracts.js';

const session: SessionData = {
  serviceId: '30012345',
  name: 'Jo Bloggs',
  release: 'R1',
  loginTime: '',
  lastActivity: '',
  expiresAt: '2099-01-01T00:00:00Z',
  instructorUnlocked: false,
};

let el: QdWalkthrough;
const root = () => el.shadowRoot!;
const heading = () => root().querySelector('h2')?.textContent?.trim();
const button = (text: string) =>
  [...root().querySelectorAll('button')].find((b) => b.textContent?.trim() === text);
const press = async (text: string) => {
  const found = button(text);
  if (!found) throw new Error(`No button "${text}" in: ${root().textContent}`);
  found.click();
  await el.updateComplete;
};
const stored = async (): Promise<StudentRecord['walkthrough']> =>
  (await getStorageService().loadStudentRecord(session)).walkthrough;
const add = async () => {
  el = document.createElement('qd-walkthrough');
  document.body.prepend(el);
  await el.updateComplete;
};
/** What the login panel and the event coordinator do between them. */
const logIn = async () => {
  sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
  document.dispatchEvent(new CustomEvent('qd:login', { detail: session }));
  document.dispatchEvent(new CustomEvent('qd:login', { detail: { ...session, role: 'student' } }));
  await getStorageService().refreshCacheOnLogin(session);
  document.dispatchEvent(new CustomEvent('qd:cache-rebuild'));
};
const logOut = async () => {
  sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  document.dispatchEvent(new CustomEvent('qd:logout', { detail: {} }));
  await el.updateComplete;
};

describe('qd-walkthrough', () => {
  beforeEach(async () => {
    resetStorageService();
    const storage = getStorageService('WalkthroughTestDB');
    await storage.init();
    await storage.clearAll();
    await add();
  });
  afterEach(() => {
    el.remove();
    vi.restoreAllMocks();
  });

  it('offers the first phase before login, without taking the focus', () => {
    expect(heading()).toBe('New here?');
    expect(document.activeElement).toBe(document.body);
  });

  it('goes through to Done, and records it at login', async () => {
    await press('Show me');
    await press('Next');
    await press('Next');
    await press('Done');
    expect(heading()).toBeUndefined();
    await logIn();
    await vi.waitFor(async () =>
      expect((await stored())?.login).toMatchObject({ outcome: 'completed', step: 4, steps: 4 }),
    );
  });

  it('records a skip before login against whoever logs in, then offers the second phase', async () => {
    await press('Skip');
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    expect((await stored())?.login?.outcome).toBe('skipped');
    expect((await stored())?.course).toBeUndefined();
  });

  it('counts logging in part-way through as completing the first phase', async () => {
    await press('Show me');
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    expect((await stored())?.login).toMatchObject({ outcome: 'completed', step: 2 });
  });

  it('records nothing for a first welcome that was ignored', async () => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    expect(await stored()).toBeUndefined();
  });

  it.each([
    ['the close button', () => root().querySelector<HTMLButtonElement>('.close')?.click()],
    [
      'Escape',
      () =>
        root()
          .querySelector('button')
          ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })),
    ],
  ])('records %s as closed, with the note reached', async (_name, close) => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    await press('Show me');
    close();
    await vi.waitFor(async () =>
      expect((await stored())?.course).toMatchObject({ outcome: 'closed', step: 2, steps: 4 }),
    );
    expect(heading()).toBeUndefined();
  });

  it('is not offered again once a student has chosen', async () => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    await press('Skip');
    await vi.waitFor(async () => expect((await stored())?.course?.outcome).toBe('skipped'));
    await logOut();
    expect(heading()).toBe('New here?');
    await logIn();
    await vi.waitFor(() => expect(heading()).toBeUndefined());
    el.remove();
    await add();
    await new Promise((r) => setTimeout(r, 50));
    expect(heading()).toBeUndefined();
  });

  it('carries on at the same note on the next page', async () => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    await press('Show me');
    await press('Next');
    const at = heading();
    el.remove();
    await add();
    await vi.waitFor(() => expect(heading()).toBe(at));
  });

  it('starts again, with the focus, when asked for from the help popup', async () => {
    await press('Skip');
    document.dispatchEvent(new CustomEvent('qd:walkthrough-start'));
    await vi.waitFor(() => expect(heading()).toBe('New here?'));
    await vi.waitFor(() => expect(document.activeElement).toBe(el));
  });

  it('is never shown to an instructor', async () => {
    sessionStorage.setItem(
      STORAGE_KEYS.SESSION,
      JSON.stringify({ ...session, serviceId: 'INSTRUCTOR' }),
    );
    document.dispatchEvent(new CustomEvent('qd:login', { detail: { role: 'instructor' } }));
    await el.updateComplete;
    expect(heading()).toBeUndefined();
    document.dispatchEvent(new CustomEvent('qd:walkthrough-start'));
    await el.updateComplete;
    expect(heading()).toBeUndefined();
  });

  it('keeps a result the page was left too soon to save, and saves it on the next', async () => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    // Leaving the page drops a write in progress: it neither finishes nor fails
    const save = vi
      .spyOn(getStorageService(), 'updateStudentRecord')
      .mockReturnValue(new Promise(() => {}));
    await press('Skip');
    el.remove();
    save.mockRestore();
    await add();
    await vi.waitFor(async () => expect((await stored())?.course?.outcome).toBe('skipped'));
    await new Promise((r) => setTimeout(r, 50));
    expect(heading()).toBeUndefined();
  });

  it('closes even if the result cannot be saved', async () => {
    await logIn();
    await vi.waitFor(() => expect(heading()).toBe('You are logged in'));
    vi.spyOn(getStorageService(), 'updateStudentRecord').mockRejectedValue(new Error('full'));
    await press('Skip');
    expect(heading()).toBeUndefined();
  });
});
