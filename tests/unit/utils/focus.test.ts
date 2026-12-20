/**
 * Unit tests for isFocusLost (issue #124)
 */

import { describe, it, expect, afterEach } from 'vitest';
import { isFocusLost } from '../../../src/utils/focus.js';

describe('isFocusLost', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is true when nothing but the body has focus', () => {
    (document.activeElement as HTMLElement | null)?.blur();
    expect(isFocusLost()).toBe(true);
  });

  it('is true when focus is still on the login form host', () => {
    const login = document.createElement('qd-login');
    login.tabIndex = -1;
    document.body.appendChild(login);
    login.focus();
    expect(isFocusLost()).toBe(true);
  });

  it('is false when a control on the page has focus', () => {
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    expect(isFocusLost()).toBe(false);
  });
});
