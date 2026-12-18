/**
 * Vitest global setup file
 * Runs before all tests
 */

// Mock IndexedDB for testing
import 'fake-indexeddb/auto';

// Setup Web Crypto API for jsdom environment
import { Crypto } from '@peculiar/webcrypto';
Object.defineProperty(globalThis, 'crypto', {
  value: new Crypto(),
  writable: true,
  enumerable: true,
  configurable: true,
});

// Setup DOM testing utilities
import { afterEach } from 'vitest';

// Mock URL.createObjectURL and URL.revokeObjectURL for jsdom
if (typeof URL.createObjectURL === 'undefined') {
  URL.createObjectURL = () => 'blob:mock-url';
}
if (typeof URL.revokeObjectURL === 'undefined') {
  URL.revokeObjectURL = () => {};
}

// jsdom has HTMLDialogElement but not showModal() or close(). Model what the
// components rely on: the open attribute, and a close event on closing.
if (typeof HTMLDialogElement.prototype.showModal !== 'function') {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// Auto-cleanup after each test
afterEach(() => {
  // Clear storage after each test
  if (typeof localStorage !== 'undefined') {
    localStorage.clear();
  }
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.clear();
  }
});

// Global test utilities can be added here
