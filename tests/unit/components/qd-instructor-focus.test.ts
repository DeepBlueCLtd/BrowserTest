/**
 * Unit tests for qd-instructor focus after an instructor logs in (issue #124)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../../src/components/qd-instructor/qd-instructor.js';
import type { QdInstructor } from '../../../src/components/qd-instructor/qd-instructor.js';
import { loginInstructorForTest, resetInstructorForTest } from '../../helpers/instructor.js';

describe('qd-instructor - focus after login (issue #124)', () => {
  let element: QdInstructor;
  let container: HTMLDivElement;

  const settle = () => new Promise((resolve) => setTimeout(resolve, 10));
  const focusedPanel = () =>
    element.shadowRoot?.activeElement?.classList.contains('instructor-panel');
  const login = () =>
    document.dispatchEvent(new CustomEvent('qd:login', { detail: { role: 'instructor' } }));

  beforeEach(async () => {
    sessionStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    element = document.createElement('qd-instructor');
    container.appendChild(element);
    await element.updateComplete;
    await loginInstructorForTest();
  });

  afterEach(() => {
    container.remove();
    sessionStorage.clear();
    resetInstructorForTest();
  });

  it('takes focus when the login dialog that held it has gone', async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    login();
    await settle();
    expect(focusedPanel()).toBe(true);
  });

  it('leaves focus alone when a control on the page already has it', async () => {
    const other = document.createElement('button');
    container.appendChild(other);
    other.focus();
    login();
    await settle();
    expect(document.activeElement).toBe(other);
  });

  it('does not take focus once removed from the page', async () => {
    (document.activeElement as HTMLElement | null)?.blur();
    login();
    element.remove();
    await settle();
    expect(focusedPanel()).toBeFalsy();
  });
});
