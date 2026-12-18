/**
 * Event helper utilities
 *
 * Provides type-safe custom event emission and handling, with consistent
 * configuration for bubbling and composition. Saves ~8 lines per event emission.
 */

import type { QuizEvents } from '../types/contracts.js';

/**
 * Emit a custom event on the document
 *
 * Events bubble by default and are composed (cross shadow DOM boundaries).
 *
 * @param name - Event name (should use 'qd:' namespace)
 * @param detail - Event detail data
 * @param options - Optional event configuration
 *
 * @example
 * ```typescript
 * // Emit login event
 * emitCustomEvent('qd:login', {
 *   serviceId: 'RN2344',
 *   name: 'John Doe',
 *   loginTime: new Date().toISOString(),
 * });
 * ```
 */
export function emitCustomEvent<K extends keyof QuizEvents>(
  name: K,
  detail: QuizEvents[K]['detail'],
  options?: {
    bubbles?: boolean;
    composed?: boolean;
    cancelable?: boolean;
  },
): boolean {
  const event = new CustomEvent(name, {
    detail,
    bubbles: options?.bubbles ?? true,
    composed: options?.composed ?? true,
    cancelable: options?.cancelable ?? false,
  });

  return document.dispatchEvent(event);
}

/**
 * Dispatch event on a specific element
 *
 * @param element - Element to dispatch event on
 * @param name - Event name
 * @param detail - Event detail
 * @param options - Optional event configuration
 *
 * @example
 * ```typescript
 * const button = document.querySelector('button');
 * if (button) {
 *   dispatchEventOn(button, 'qd:custom', { data: 'test' });
 * }
 * ```
 */
export function dispatchEventOn<T>(
  element: Element,
  name: string,
  detail: T,
  options?: {
    bubbles?: boolean;
    composed?: boolean;
    cancelable?: boolean;
  },
): boolean {
  const event = new CustomEvent(name, {
    detail,
    bubbles: options?.bubbles ?? true,
    composed: options?.composed ?? true,
    cancelable: options?.cancelable ?? false,
  });

  return element.dispatchEvent(event);
}
