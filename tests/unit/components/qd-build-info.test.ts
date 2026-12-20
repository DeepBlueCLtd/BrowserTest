/**
 * Component tests for <qd-build-info>: a real button described by its
 * tooltip, which Escape hides (audit F9; WCAG 1.4.13).
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '../../../src/components/qd-build-info.js';
import type { QdBuildInfo } from '../../../src/components/qd-build-info.js';

describe('qd-build-info', () => {
  let el: QdBuildInfo;

  beforeEach(async () => {
    el = document.createElement('qd-build-info');
    document.body.appendChild(el);
    await el.updateComplete;
  });

  afterEach(() => el.remove());

  const button = () => el.shadowRoot!.querySelector('button')!;
  const tooltip = () => el.shadowRoot!.querySelector('.tooltip')!;

  it('is a native button described by the build details', () => {
    expect(button().getAttribute('aria-label')).toBe('Build information');
    const tip = el.shadowRoot!.getElementById(button().getAttribute('aria-describedby')!);
    expect(tip?.textContent).toContain('Version');
  });

  it('hides the tooltip on Escape until focus leaves', async () => {
    button().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await el.updateComplete;
    expect(tooltip().classList.contains('dismissed')).toBe(true);

    button().dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    await el.updateComplete;
    expect(tooltip().classList.contains('dismissed')).toBe(true);

    button().dispatchEvent(new Event('blur'));
    await el.updateComplete;
    expect(tooltip().classList.contains('dismissed')).toBe(false);
  });
});
