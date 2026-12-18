/**
 * Integration: the student login form against real storage (issue #123).
 *
 * Drives <qd-login> as a student would (type, submit, confirm the PIN) with
 * the real AuthService, PIN hashing and IndexedDB adapter, then checks the
 * stored record, the session and the status panel. The unit tests cover the
 * component with mocked services; this covers the joins between them.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../src/components/qd-login.js';
import '../../src/components/qd-status.js';
import type { QdLogin } from '../../src/components/qd-login.js';
import { getStorageAdapter, resetStorageAdapter } from '../../src/services/storage/indexeddb.js';
import { resetStorageService } from '../../src/services/storage-service.js';
import { clearAttemptState } from '../../src/services/auth/rate-limiter.js';
import { STORAGE_KEYS } from '../../src/types/contracts.js';

const DB_NAME = 'login-component-integration';
const RELEASE = 'Login Component Release';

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

async function mountLogin(): Promise<QdLogin> {
  const login = document.createElement('qd-login');
  document.body.appendChild(login);
  await login.updateComplete;
  return login;
}

function field(login: QdLogin, name: string): HTMLInputElement {
  const input = login.shadowRoot?.querySelector<HTMLInputElement>(`input[name="${name}"]`);
  if (!input) throw new Error(`no ${name} field`);
  return input;
}

async function type(login: QdLogin, name: string, value: string): Promise<void> {
  const input = field(login, name);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await login.updateComplete;
}

/** Submit the form and wait until the login attempt has settled. */
async function submit(login: QdLogin): Promise<void> {
  const form = login.shadowRoot?.querySelector('form');
  form?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  // PIN derivation and IndexedDB are asynchronous: poll until the form is idle
  for (let i = 0; i < 200; i++) {
    await new Promise((resolve) => setTimeout(resolve, 25));
    await login.updateComplete;
    const button = login.shadowRoot?.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!button?.textContent?.includes('…') && !button?.hasAttribute('aria-busy')) break;
  }
  await new Promise((resolve) => setTimeout(resolve, 50));
  await login.updateComplete;
}

function messageText(login: QdLogin): string {
  return login.shadowRoot?.querySelector('.message-slot')?.textContent ?? '';
}

async function waitFor(check: () => boolean | Promise<boolean>, what: string): Promise<void> {
  for (let i = 0; i < 200; i++) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error(`timed out waiting for ${what}`);
}

describe('<qd-login> with real storage', () => {
  beforeEach(async () => {
    await deleteDatabase();
    resetStorageAdapter();
    resetStorageService();
    sessionStorage.clear();
    clearAttemptState('RN1234');
    setUpPage();
  });

  afterEach(async () => {
    document.body.innerHTML = '';
    resetStorageAdapter();
    resetStorageService();
    sessionStorage.clear();
    clearAttemptState('RN1234');
    await deleteDatabase();
  });

  async function createAccount(login: QdLogin, pin = '4321'): Promise<void> {
    await type(login, 'name', 'Alice Able');
    await type(login, 'serviceId', 'RN1234');
    await type(login, 'pin', pin);
    await submit(login);
    // A new account asks for the PIN again before it is stored
    expect(messageText(login)).toContain('Re-enter your PIN');
    await type(login, 'pin', pin);
    await submit(login);
  }

  it('creates the account, stores a salted PIN and starts a session', async () => {
    const login = await mountLogin();
    const logins: CustomEvent<{ role?: string }>[] = [];
    const onLogin = (e: Event): void => {
      logins.push(e as CustomEvent<{ role?: string }>);
    };
    document.addEventListener('qd:login', onLogin);

    await createAccount(login);
    // The session service also announces the login; the form's event carries the role
    await waitFor(() => logins.some((e) => e.detail?.role === 'student'), 'qd:login');
    document.removeEventListener('qd:login', onLogin);

    expect(logins.find((e) => e.detail?.role === 'student')?.detail).toMatchObject({
      serviceId: 'RN1234',
      name: 'Alice Able',
      release: RELEASE,
      role: 'student',
    });

    const session = JSON.parse(sessionStorage.getItem(STORAGE_KEYS.SESSION) ?? '{}') as unknown;
    expect(session).toMatchObject({ serviceId: 'RN1234', name: 'Alice Able', release: RELEASE });

    const storage = getStorageAdapter(DB_NAME);
    await storage.init();
    const record = await storage.getStudent(RELEASE, 'RN1234');
    expect(record?.name).toBe('Alice Able');
    expect(record?.pinHash).toMatch(/^[0-9a-f]{64}$/);
    expect(record?.pinSalt).toBeTruthy();
    // The PIN itself is never stored
    expect(JSON.stringify(record)).not.toContain('"4321"');
  }, 30_000);

  it('refuses mismatched PINs when creating an account and stores nothing', async () => {
    const login = await mountLogin();
    await type(login, 'name', 'Alice Able');
    await type(login, 'serviceId', 'RN1234');
    await type(login, 'pin', '4321');
    await submit(login);
    await type(login, 'pin', '9999');
    await submit(login);

    expect(messageText(login)).toContain('PINs did not match');
    expect(sessionStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();
    const storage = getStorageAdapter(DB_NAME);
    await storage.init();
    expect(await storage.getStudent(RELEASE, 'RN1234')).toBeNull();
  }, 30_000);

  it('lets a returning student back in with the right PIN only', async () => {
    const first = await mountLogin();
    await createAccount(first);
    await waitFor(() => sessionStorage.getItem(STORAGE_KEYS.SESSION) !== null, 'first session');
    first.remove();
    sessionStorage.clear();
    resetStorageAdapter();
    resetStorageService();

    const login = await mountLogin();
    await type(login, 'name', 'Alice Able');
    await type(login, 'serviceId', 'RN1234');
    await type(login, 'pin', '1111');
    await submit(login);
    await waitFor(() => messageText(login).includes('Incorrect PIN'), 'bad-PIN message');
    expect(sessionStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();

    await type(login, 'pin', '4321');
    await submit(login);
    await waitFor(() => sessionStorage.getItem(STORAGE_KEYS.SESSION) !== null, 'second session');
  }, 60_000);

  it('shows the logged-in student in the status panel', async () => {
    const login = await mountLogin();
    await createAccount(login);
    await waitFor(() => sessionStorage.getItem(STORAGE_KEYS.SESSION) !== null, 'session');

    const status = document.createElement('qd-status');
    document.body.appendChild(status);
    await status.updateComplete;
    await waitFor(
      () => (status.shadowRoot?.textContent ?? '').includes('Alice Able'),
      'status panel name',
    );
    expect(status.shadowRoot?.textContent).toContain('1234');
  }, 30_000);
});
