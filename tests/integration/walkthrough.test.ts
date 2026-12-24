/**
 * The walkthrough with the real login form, event coordinator and storage (spec 014):
 * a student's choices before and after login reach the instructor's scores and CSV.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { injectComponents } from '../../src/init/component-injector.js';
import { EventCoordinator } from '../../src/init/event-coordinator.js';
import { getStorageService, resetStorageService } from '../../src/services/storage-service.js';
import type { QdWalkthrough } from '../../src/components/qd-walkthrough.js';
import type { QdInstructorExport } from '../../src/components/qd-instructor/qd-instructor-export.js';
import type { QdLogin } from '../../src/components/qd-login.js';
import type { QdStatus } from '../../src/components/qd-status.js';

const RELEASE = 'Walkthrough Course';
let coordinator: EventCoordinator;

const card = () => document.querySelector<QdWalkthrough>('qd-walkthrough')!;
const heading = () => card().shadowRoot?.querySelector('h2')?.textContent;
async function press(text: string) {
  const buttons = [...card().shadowRoot!.querySelectorAll('button')];
  buttons.find((b) => b.textContent?.trim() === text)!.click();
  await card().updateComplete;
}

async function logIn() {
  const login = document.querySelector<QdLogin>('qd-login')!;
  await login.updateComplete;
  const fill = (name: string, value: string) => {
    const input = login.shadowRoot!.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const submit = () =>
    login
      .shadowRoot!.querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
  fill('name', 'Jo Bloggs');
  fill('serviceId', '30012345');
  fill('pin', '1234');
  submit();
  await vi.waitFor(() =>
    expect(login.shadowRoot!.querySelector('.login-btn')?.textContent?.trim()).toBe('Confirm'),
  );
  fill('pin', '1234');
  submit();
  await vi.waitFor(() => expect(heading()).toBe('You are logged in'), { timeout: 5000 });
}

describe('walkthrough, from the login form to the instructor', () => {
  beforeEach(async () => {
    document.body.innerHTML = `
      <span id="qd-db-name">WalkthroughFlowDB</span>
      <div class="wh_publication_title"><span class="title">${RELEASE}</span></div>
      <div id="panels"></div><nav class="lx-rail"></nav><button class="lx-fold"></button>`;
    resetStorageService();
    const storage = getStorageService('WalkthroughFlowDB');
    await storage.init();
    await storage.clearAll();
    coordinator = new EventCoordinator();
    coordinator.initialize();
    injectComponents({ statusPanelContainer: '#panels' });
    await card().updateComplete;
  });
  afterEach(() => {
    vi.restoreAllMocks();
    coordinator.cleanup();
    document.body.innerHTML = '';
  });

  it('stores both choices, and exports them', async () => {
    await press('Show me');
    await logIn();
    await press('Skip');
    const read = () => getStorageService().getStudentsByRelease(RELEASE);
    await vi.waitFor(async () =>
      expect((await read())[0]?.walkthrough).toMatchObject({
        login: { outcome: 'completed', step: 2 },
        course: { outcome: 'skipped', step: 1 },
      }),
    );
    // The PIN and the rest of the record are untouched
    const students = await read();
    expect(students[0]?.pinHash).toBeTruthy();
    const exporter: QdInstructorExport = document.createElement('qd-instructor-export');
    exporter.students = students;
    expect(exporter.generateCSV()).toContain(',After login,Skipped,');
  });

  it('starts from the help popup, and points at the fold button when the panel is hidden', async () => {
    await logIn();
    await press('Skip');
    // jsdom lays nothing out, so say which elements are on show. The welcome's first
    // place is hidden and its second is not: changing its text twice once looped for ever.
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
      return (this.matches('.lx-fold') ? [new DOMRect(0, 60, 40, 30)] : []) as never;
    });
    const status = document.querySelector<QdStatus>('qd-status')!;
    status
      .shadowRoot!.querySelector('qd-help-trigger')!
      .dispatchEvent(new CustomEvent('qd:help-open'));
    await status.updateComplete;
    const popup = status.shadowRoot!.querySelector('qd-help-popup')!;
    await popup.updateComplete;
    popup.shadowRoot!.querySelector<HTMLButtonElement>('.walkthrough-button')!.click();
    await card().updateComplete;
    expect(heading()).toBe('You are logged in');
    expect(card().shadowRoot?.querySelector('.ring')).not.toBeNull();
    for (const next of ['Show me', 'Next', 'Next']) await press(next);
    expect(card().shadowRoot?.querySelector('p')?.textContent).toContain('Press this to see');
    await press('Done');
    expect(heading()).toBeUndefined();
  });
});
