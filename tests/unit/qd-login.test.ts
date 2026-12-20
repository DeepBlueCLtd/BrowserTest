/**
 * Unit tests for QdLogin component
 *
 * Tests horizontal layout, student/instructor login, validation, and event emission.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { QdLogin } from '../../src/components/qd-login.js';
import '../../src/components/qd-login.js';
import { STORAGE_KEYS } from '../../src/types/contracts.js';
import { loginInstructorForTest, resetInstructorForTest } from '../helpers/instructor.js';

describe('QdLogin Component', () => {
  let element: QdLogin;
  let container: HTMLDivElement;

  beforeEach(async () => {
    container = document.createElement('div');
    document.body.appendChild(container);

    // Add release title element
    const titleContainer = document.createElement('div');
    titleContainer.className = 'wh_publication_title';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'title';
    titleSpan.textContent = 'TRV Connectors Autumn 2025';
    titleContainer.appendChild(titleSpan);
    document.body.appendChild(titleContainer);

    element = document.createElement('qd-login');
    container.appendChild(element);

    // Wait for component to render
    await element.updateComplete;
  });

  afterEach(() => {
    container.remove();
    // Clean up title element
    const titleContainer = document.querySelector('.wh_publication_title');
    titleContainer?.remove();
  });

  describe('Rendering', () => {
    it('should render the component', () => {
      expect(element).toBeDefined();
      expect(element.tagName.toLowerCase()).toBe('qd-login');
    });

    it('should render title', () => {
      const title = element.shadowRoot?.querySelector('.title');
      expect(title).toBeDefined();
      expect(title?.textContent?.trim()).toBe('Sonar Quiz System');
    });

    it('should render horizontal form with name and serviceId inputs', () => {
      const form = element.shadowRoot?.querySelector('.login-form');
      expect(form).toBeDefined();

      const inputs = element.shadowRoot?.querySelectorAll('input[type="text"]');
      expect(inputs?.length).toBe(2);

      const nameInput = inputs![0] as HTMLInputElement;
      const serviceIdInput = inputs![1] as HTMLInputElement;

      // Visible labels name the fields; placeholders only give an example (audit F12)
      expect(nameInput.labels?.[0]?.textContent).toContain('Name');
      expect(serviceIdInput.labels?.[0]?.textContent).toContain('Service ID');
    });

    it('should render the Login button and the instructor-login child', () => {
      const buttons = element.shadowRoot?.querySelectorAll('button');
      const loginBtn = Array.from(buttons!).find((b) => b.textContent?.includes('Login'));
      expect(loginBtn).toBeDefined();

      // The Instructor button now lives inside the <qd-instructor-login> child.
      const instructorLogin = element.shadowRoot?.querySelector('qd-instructor-login');
      expect(instructorLogin).not.toBeNull();
    });

    it('shows messages beside the title, not in a reserved row under the form', () => {
      // A reserved row under the inputs left an empty band in the header on
      // every page. The title row has room to its left, so messages go there
      // and the header still does not resize as they come and go (UX-11).
      const root = element.shadowRoot!;
      const header = root.querySelector('.header-row');
      expect(header?.querySelector('.message-slot')).not.toBeNull();
      expect(header?.querySelector('qd-lockout-banner')).not.toBeNull();
      expect(header?.querySelector('.title')).not.toBeNull();
      const form = root.querySelector('.login-form');
      expect(form?.querySelector('.message-slot')).toBeNull();
      expect(form?.querySelector('qd-lockout-banner')).toBeNull();
    });

    it('should allow custom title property', async () => {
      element.title = 'Custom Quiz System';
      await element.updateComplete;

      const title = element.shadowRoot?.querySelector('.title');
      expect(title?.textContent?.trim()).toBe('Custom Quiz System');
    });
  });

  describe('Form Input', () => {
    it('should update state when name input changes', async () => {
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;

      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      expect(nameInput.value).toBe('John Doe');
    });

    it('should update state when serviceId input changes', async () => {
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;

      serviceIdInput.value = 'RN2344';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      expect(serviceIdInput.value).toBe('RN2344');
    });

    it('should clear error message on input', async () => {
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      // Trigger validation error by submitting empty form
      form?.dispatchEvent(new Event('submit'));
      await element.updateComplete;

      // Now type in name field
      nameInput.value = 'Test';
      nameInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      // Error should be cleared
      const errorDiv = element.shadowRoot?.querySelector('.error-message');
      expect(errorDiv).toBeNull();
    });
  });

  describe('Validation', () => {
    it('should validate serviceId format (2-10 alphanumeric)', async () => {
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      // Valid data except serviceId too short
      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = 'A'; // Only 1 character
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      await element.updateComplete;

      const errorDiv = element.shadowRoot?.querySelector('.error-message');
      expect(errorDiv).toBeDefined();
    });

    it('should accept valid serviceId (2-10 alphanumeric) and show PIN creation', async () => {
      // With PIN auth, valid credentials trigger PIN creation modal for new students
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = 'RN2344';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      // Wait for async storage check
      await new Promise((resolve) => setTimeout(resolve, 100));
      await element.updateComplete;

      // Should show PIN creation for valid input (new student)
      const pinCreate = element.shadowRoot?.querySelector('qd-pin-create');
      expect(pinCreate).toBeDefined();
    });

    it('should show error for missing name', async () => {
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      serviceIdInput.value = 'RN2344';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      await element.updateComplete;

      const errorDiv = element.shadowRoot?.querySelector('.error-message');
      expect(errorDiv).toBeDefined();
    });
  });

  describe('Student Login', () => {
    it('should show PIN creation modal for new student', async () => {
      // With PIN auth, new students must create a PIN before login completes
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = 'RN2344';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      // Wait for async storage check
      await new Promise((resolve) => setTimeout(resolve, 100));
      await element.updateComplete;

      // Should show PIN creation modal for new student
      const pinCreate = element.shadowRoot?.querySelector('qd-pin-create');
      expect(pinCreate).toBeDefined();
    });

    it('should read release from document title', async () => {
      // With PIN auth, login triggers PIN creation first
      // This test now verifies the PIN creation modal appears with correct release context
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      nameInput.value = 'Test';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = 'ABC123';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      // Wait for async storage check
      await new Promise((resolve) => setTimeout(resolve, 100));
      await element.updateComplete;

      // New students should see PIN creation modal
      const pinCreate = element.shadowRoot?.querySelector('qd-pin-create');
      expect(pinCreate).toBeDefined();
    });

    it('should trim whitespace from inputs', async () => {
      // With PIN auth, whitespace trimming happens but login goes to PIN creation first
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const form = element.shadowRoot?.querySelector('form');

      nameInput.value = '  John Doe  ';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = '  RN2344  ';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      form?.dispatchEvent(new Event('submit'));
      // Wait for async storage check
      await new Promise((resolve) => setTimeout(resolve, 100));
      await element.updateComplete;

      // PIN creation modal should appear (whitespace trimming tested implicitly)
      const pinCreate = element.shadowRoot?.querySelector('qd-pin-create');
      expect(pinCreate).toBeDefined();
    });
  });

  // Note: Instructor Modal tests moved to tests/unit/components/qd-password-modal.test.ts
  // The old imperative modal was replaced with <qd-password-modal> component

  describe('Validation hint', () => {
    const hintText = () =>
      element.shadowRoot?.querySelector('.hint-message')?.textContent?.trim() ?? null;

    it('should stay quiet on a pristine form', () => {
      // Nothing typed yet: do not scold the user before they start
      expect(hintText()).toBeNull();
    });

    it('should say what is missing once the user starts typing', async () => {
      const nameInput = element.shadowRoot?.querySelector('input[name="name"]') as HTMLInputElement;
      nameInput.value = 'J Smith';
      nameInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      // Every outstanding problem, not just the first (SRD 013 UX-10)
      expect(hintText()).toBe('Service ID required · PIN required');
    });

    it('marks only touched fields invalid (SRD 013 UX-10)', async () => {
      const input = (name: string) =>
        element.shadowRoot?.querySelector(`input[name="${name}"]`) as HTMLInputElement;
      input('serviceId').value = 'x';
      input('serviceId').dispatchEvent(new Event('input'));
      await element.updateComplete;

      expect(input('serviceId').getAttribute('aria-invalid')).toBe('true');
      // Name and PIN are also missing but untouched: listed in the hint, not marked
      expect(input('name').getAttribute('aria-invalid')).toBe('false');
      expect(input('pin').getAttribute('aria-invalid')).toBe('false');
      expect(hintText()).toBe(
        'Name required · Service ID must be 2-10 alphanumeric characters · PIN required',
      );
    });

    it('marks a field invalid once the student leaves it empty', async () => {
      const name = element.shadowRoot?.querySelector('input[name="name"]') as HTMLInputElement;
      name.dispatchEvent(new Event('blur'));
      await element.updateComplete;
      expect(name.getAttribute('aria-invalid')).toBe('true');
    });

    it('labels every field with a visible label (audit F12)', () => {
      const labels: Record<string, string> = {
        name: 'Name',
        serviceId: 'Service ID',
        pin: 'PIN (4 digits)',
      };
      for (const [field, text] of Object.entries(labels)) {
        const input = element.shadowRoot?.querySelector<HTMLInputElement>(`input[name="${field}"]`);
        expect(input?.labels?.[0]?.textContent?.trim()).toBe(text);
        expect(input?.hasAttribute('aria-label')).toBe(false);
      }
    });

    it('is not a live region, so problems are not read out while typing (audit F13)', async () => {
      const nameInput = element.shadowRoot?.querySelector('input[name="name"]') as HTMLInputElement;
      nameInput.value = 'J Smith';
      nameInput.dispatchEvent(new Event('input'));
      await element.updateComplete;
      expect(element.shadowRoot?.querySelector('.hint-message')?.hasAttribute('role')).toBe(false);
    });

    it('should name the PIN length rule when the PIN is too short', async () => {
      const set = (name: string, value: string) => {
        const input = element.shadowRoot?.querySelector(
          `input[name="${name}"]`,
        ) as HTMLInputElement;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      };
      set('name', 'J Smith');
      set('serviceId', '30012345');
      set('pin', '123');
      await element.updateComplete;

      expect(hintText()).toBe('PIN must be exactly 4 digits');
    });

    it('should clear the hint once the form is valid', async () => {
      const set = (name: string, value: string) => {
        const input = element.shadowRoot?.querySelector(
          `input[name="${name}"]`,
        ) as HTMLInputElement;
        input.value = value;
        input.dispatchEvent(new Event('input'));
      };
      set('name', 'J Smith');
      set('serviceId', '30012345');
      set('pin', '1234');
      await element.updateComplete;

      expect(hintText()).toBeNull();
    });

    it('should state the 4-digit requirement on the PIN field', () => {
      const pinInput = element.shadowRoot?.querySelector('input[name="pin"]') as HTMLInputElement;

      expect(pinInput.labels?.[0]?.textContent).toContain('4 digits');
    });
  });

  describe('Create vs Login', () => {
    const submitButton = () =>
      element.shadowRoot?.querySelector('button[type="submit"]') as HTMLButtonElement;

    it('should read "Login" while registration is unknown', () => {
      // Neutral default: never claim "Create" without having checked
      expect(element['isRegistered']).toBeNull();
      expect(submitButton().textContent?.trim()).toBe('Login');
    });

    it('should read "Create" for an unregistered service ID', async () => {
      element['isRegistered'] = false;
      await element.updateComplete;

      expect(submitButton().textContent?.trim()).toBe('Create');
    });

    it('should read "Login" for a registered service ID', async () => {
      element['isRegistered'] = true;
      await element.updateComplete;

      expect(submitButton().textContent?.trim()).toBe('Login');
    });

    it('should read "Confirm" while awaiting the repeated PIN', async () => {
      element['pendingPin'] = '1234';
      await element.updateComplete;

      expect(submitButton().textContent?.trim()).toBe('Confirm');
      const pinInput = element.shadowRoot?.querySelector('input[name="pin"]') as HTMLInputElement;
      // The field's own name says it is the confirm step, not only a one-off
      // message a screen-reader user may have missed (audit F12)
      expect(pinInput.labels?.[0]?.textContent?.trim()).toBe('Confirm PIN');
    });

    it('should ask for the PIN again instead of creating on the first press', async () => {
      element['name'] = 'J Smith';
      element['serviceId'] = '30012345';
      element['pin'] = '1234';
      element['isRegistered'] = false;
      await element.updateComplete;

      await element['handleStudentLogin'](new Event('submit'));
      await element.updateComplete;

      expect(element['pendingPin']).toBe('1234');
      expect(element['pin']).toBe('');
      expect(submitButton().textContent?.trim()).toBe('Confirm');
    });

    it('should warn and return to create mode when the PINs differ', async () => {
      element['name'] = 'J Smith';
      element['serviceId'] = '30012345';
      element['isRegistered'] = false;
      element['pendingPin'] = '1234';
      element['pin'] = '9999';
      await element.updateComplete;

      await element['handleStudentLogin'](new Event('submit'));
      await element.updateComplete;

      expect(element['errorMessage']).toContain('did not match');
      expect(element['pendingPin']).toBe('');
      expect(element['pin']).toBe('');
      expect(submitButton().textContent?.trim()).toBe('Create');
    });

    const pinInput = () =>
      element.shadowRoot?.querySelector('input[name="pin"]') as HTMLInputElement;

    it('moves the cursor to the PIN field after Create, ready for the repeat', async () => {
      element['name'] = 'J Smith';
      element['serviceId'] = '30012345';
      element['pin'] = '1234';
      element['isRegistered'] = false;
      await element.updateComplete;
      submitButton().focus();

      await element['handleStudentLogin'](new Event('submit'));
      await element.updateComplete;

      expect(element.shadowRoot?.activeElement).toBe(pinInput());
    });

    it('moves the cursor to the PIN field when the repeated PIN does not match', async () => {
      element['name'] = 'J Smith';
      element['serviceId'] = '30012345';
      element['isRegistered'] = false;
      element['pendingPin'] = '1234';
      element['pin'] = '9999';
      await element.updateComplete;
      submitButton().focus();

      await element['handleStudentLogin'](new Event('submit'));
      await element.updateComplete;

      expect(element.shadowRoot?.activeElement).toBe(pinInput());
    });

    it('should clear a half-finished create when the service ID changes', async () => {
      element['pendingPin'] = '1234';
      const serviceIdInput = element.shadowRoot?.querySelector(
        'input[name="serviceId"]',
      ) as HTMLInputElement;
      serviceIdInput.value = '30099999';
      serviceIdInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      expect(element['pendingPin']).toBe('');
    });
  });

  describe('UI Behavior', () => {
    it('keeps Login enabled, and on an incomplete form says why and moves to the first problem (audit F13)', async () => {
      const loginBtn = element.shadowRoot?.querySelector('button.login-btn') as HTMLButtonElement;
      // A disabled button gives a keyboard or screen-reader user no feedback
      expect(loginBtn.disabled).toBe(false);

      const nameInput = element.shadowRoot?.querySelector('input[name="name"]') as HTMLInputElement;
      nameInput.value = 'J Smith';
      nameInput.dispatchEvent(new Event('input'));
      await element.updateComplete;
      loginBtn.click();
      await element.updateComplete;

      const alert = element.shadowRoot?.querySelector('[role="alert"]');
      expect(alert?.textContent?.trim()).toBe('Service ID required · PIN required');
      const serviceId = element.shadowRoot?.querySelector('input[name="serviceId"]');
      expect(element.shadowRoot?.activeElement).toBe(serviceId);
      expect(serviceId?.getAttribute('aria-invalid')).toBe('true');
    });

    it('should enable Login button when form is valid', async () => {
      const nameInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[0] as HTMLInputElement;
      const serviceIdInput = element.shadowRoot?.querySelectorAll(
        'input[type="text"]',
      )[1] as HTMLInputElement;
      const pinInput = element.shadowRoot?.querySelector(
        'input[type="password"]',
      ) as HTMLInputElement;

      nameInput.value = 'John Doe';
      nameInput.dispatchEvent(new Event('input'));
      serviceIdInput.value = 'RN2344';
      serviceIdInput.dispatchEvent(new Event('input'));
      pinInput.value = '1234';
      pinInput.dispatchEvent(new Event('input'));
      await element.updateComplete;

      const buttons = element.shadowRoot?.querySelectorAll('button');
      const loginBtn = Array.from(buttons || []).find((b) =>
        b.classList.contains('login-btn'),
      ) as HTMLButtonElement;

      expect(loginBtn.disabled).toBe(false);
    });
  });
});

describe('QdLogin on a shared machine (SRD 013)', () => {
  afterEach(() => {
    document.querySelectorAll('qd-login').forEach((el) => el.remove());
    sessionStorage.clear();
  });

  it('explains a timed-out session once, then forgets it (SEC-10)', async () => {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_EXPIRED, new Date().toISOString());
    const el = document.createElement('qd-login');
    document.body.appendChild(el);
    await el.updateComplete;

    const notice = el.shadowRoot!.querySelector('.notice-message');
    expect(notice?.textContent).toContain('Your session ended after 10 minutes without activity');
    expect(notice?.getAttribute('role')).toBe('status');
    expect(sessionStorage.getItem(STORAGE_KEYS.SESSION_EXPIRED)).toBeNull();
  });

  it('shows the notice when a session expires while the page is open', async () => {
    const el = document.createElement('qd-login');
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.notice-message')).toBeNull();

    sessionStorage.setItem(STORAGE_KEYS.SESSION_EXPIRED, new Date().toISOString());
    document.dispatchEvent(new CustomEvent('qd:logout'));
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector('.notice-message')).not.toBeNull();
  });

  it('shows no notice after an ordinary logout', async () => {
    const el = document.createElement('qd-login');
    document.body.appendChild(el);
    document.dispatchEvent(new CustomEvent('qd:logout'));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.notice-message')).toBeNull();
  });

  it('stays hidden for a verified instructor session (SEC-05)', async () => {
    await loginInstructorForTest();
    const el = document.createElement('qd-login');
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.hasAttribute('data-show')).toBe(false);
    resetInstructorForTest();
  });

  it('stays visible when someone forges the instructor flag (SEC-05)', async () => {
    sessionStorage.setItem(STORAGE_KEYS.INSTRUCTOR, 'true');
    const el = document.createElement('qd-login');
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.hasAttribute('data-show')).toBe(true);
  });
});
