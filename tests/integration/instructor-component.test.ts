/**
 * Integration: instructor login and "Erase All Data" against real storage (issue #123).
 *
 * Drives <qd-instructor-login> and <qd-instructor-manage> through their own
 * controls with the real password check, instructor session and IndexedDB
 * adapter. The unit tests mock these services.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/qd-instructor-login.js';
import '../../src/components/qd-instructor/qd-instructor-manage.js';
import type { LitElement } from 'lit';
import { getStorageService, resetStorageService } from '../../src/services/storage-service.js';
import { resetStorageAdapter } from '../../src/services/storage/indexeddb.js';
import { isInstructor } from '../../src/utils/session-state.js';
import { SCHEMA_VERSION, STORAGE_KEYS, type StudentRecord } from '../../src/types/contracts.js';
import {
  configureInstructorHash,
  loginInstructorForTest,
  resetInstructorForTest,
  TEST_INSTRUCTOR_PASSWORD,
} from '../helpers/instructor.js';

const DB_NAME = 'instructor-component-integration';
const RELEASE = 'Instructor Component Release';

function setUpPage(): void {
  document.body.innerHTML = `
    <span id="qd-db-name" hidden>${DB_NAME}</span>
    <div class="wh_publication_title"><span class="title">${RELEASE}</span></div>
  `;
}

function deleteDatabase(): Promise<void> {
  return new Promise((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

async function waitFor(check: () => boolean | Promise<boolean>, what: string): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error(`timed out waiting for ${what}`);
}

async function mount<T extends LitElement>(tag: string): Promise<T> {
  const element = document.createElement(tag) as T;
  document.body.appendChild(element);
  await element.updateComplete;
  return element;
}

function setValue(input: HTMLInputElement | null | undefined, value: string): void {
  if (!input) throw new Error('missing input');
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}

function student(serviceId: string): StudentRecord {
  return {
    schema: SCHEMA_VERSION,
    docId: '',
    release: RELEASE,
    serviceId,
    name: `Student ${serviceId}`,
    attempted: 1,
    correct: 1,
    updated: new Date().toISOString(),
    pages: {},
  };
}

describe('instructor components with real storage', () => {
  beforeEach(async () => {
    await deleteDatabase();
    resetStorageAdapter();
    resetStorageService();
    sessionStorage.clear();
    setUpPage();
  });

  afterEach(async () => {
    document.body.innerHTML = '';
    resetInstructorForTest();
    resetStorageAdapter();
    resetStorageService();
    sessionStorage.clear();
    await deleteDatabase();
  });

  describe('<qd-instructor-login>', () => {
    async function submitPassword(login: LitElement, password: string): Promise<void> {
      login.shadowRoot?.querySelector<HTMLButtonElement>('.instructor-btn')?.click();
      await login.updateComplete;
      const modal = login.shadowRoot?.querySelector('qd-password-modal') as LitElement;
      await modal.updateComplete;
      setValue(
        modal.shadowRoot?.querySelector<HTMLInputElement>('input[type="password"]'),
        password,
      );
      modal.shadowRoot
        ?.querySelector('form')
        ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }

    it('starts a verified instructor session for the right password', async () => {
      await configureInstructorHash();
      const login = await mount<LitElement>('qd-instructor-login');
      const roles: string[] = [];
      document.addEventListener('qd:login', (e) =>
        roles.push((e as CustomEvent<{ role?: string }>).detail?.role ?? ''),
      );

      await submitPassword(login, TEST_INSTRUCTOR_PASSWORD);
      await waitFor(() => roles.includes('instructor'), 'instructor qd:login');

      expect(isInstructor()).toBe(true);
      const session = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.SESSION) ?? '{}') as unknown;
      expect(session).toMatchObject({ serviceId: 'INSTRUCTOR', release: RELEASE });
    });

    it('refuses a wrong password and grants nothing', async () => {
      await configureInstructorHash();
      const login = await mount<LitElement>('qd-instructor-login');

      await submitPassword(login, 'not-the-password');
      const modal = login.shadowRoot?.querySelector('qd-password-modal') as LitElement;
      await waitFor(async () => {
        await modal.updateComplete;
        return (modal.shadowRoot?.textContent ?? '').includes('Incorrect password');
      }, 'error message');

      expect(isInstructor()).toBe(false);
      expect(sessionStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();
    });
  });

  describe('<qd-instructor-manage> Erase All Data', () => {
    async function seedClass(): Promise<void> {
      const storage = getStorageService(DB_NAME);
      await storage.init();
      await storage.restoreStudentRecord(student('A1'));
      await storage.restoreStudentRecord(student('B2'));
    }

    async function countStudents(): Promise<number> {
      const storage = getStorageService(DB_NAME);
      await storage.init();
      return (await storage.getStudentsByRelease(RELEASE)).length;
    }

    async function confirmErase(manage: LitElement, password: string): Promise<void> {
      const root = manage.shadowRoot;
      root?.querySelector<HTMLButtonElement>('button.danger')?.click();
      await manage.updateComplete;
      setValue(root?.querySelector<HTMLInputElement>('#qd-erase-confirm'), 'DELETE ALL DATA');
      setValue(root?.querySelector<HTMLInputElement>('#qd-erase-password'), password);
      await manage.updateComplete;
      const confirm = [...(root?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
        (b) => b.textContent?.trim() === 'Delete All Data',
      );
      expect(confirm?.disabled).toBe(false);
      confirm?.click();
    }

    it('keeps every record when the password is wrong', async () => {
      await seedClass();
      await loginInstructorForTest();
      const manage = await mount<LitElement>('qd-instructor-manage');

      await confirmErase(manage, 'wrong');
      await waitFor(async () => {
        await manage.updateComplete;
        return (manage.shadowRoot?.querySelector('[role="alert"]')?.textContent ?? '') !== '';
      }, 'error message');

      expect(await countStudents()).toBe(2);
    });

    it('erases the class from IndexedDB with the right password', async () => {
      await seedClass();
      await loginInstructorForTest();
      const manage = await mount<LitElement>('qd-instructor-manage');
      let cleared = false;
      manage.addEventListener('qd:data-cleared', () => (cleared = true));

      await confirmErase(manage, TEST_INSTRUCTOR_PASSWORD);
      await waitFor(() => cleared, 'qd:data-cleared');

      expect(await countStudents()).toBe(0);
    });
  });
});
