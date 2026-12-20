/**
 * Unit tests for wireChoiceCommit: when a drop-down choice counts as an
 * attempt (audit F1).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { wireChoiceCommit } from '../../../src/enhancers/quiz-table.js';

function makeSelect(): HTMLSelectElement {
  const select = document.createElement('select');
  select.innerHTML =
    '<option value="">Select…</option><option value="1">A</option><option value="2">B</option>';
  document.body.appendChild(select);
  return select;
}

function key(select: HTMLSelectElement, name: string): void {
  select.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
}

function change(select: HTMLSelectElement, value: string): void {
  select.value = value;
  select.dispatchEvent(new Event('change'));
}

describe('wireChoiceCommit', () => {
  let select: HTMLSelectElement;
  let commit: ReturnType<typeof vi.fn<(value: string) => void>>;
  let held: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    select = makeSelect();
    commit = vi.fn<(value: string) => void>();
    held = vi.fn<() => void>();
    wireChoiceCommit(select, '', commit, held);
  });

  afterEach(() => select.remove());

  it('commits a pointer choice at once', () => {
    change(select, '2');
    expect(commit).toHaveBeenCalledWith('2');
    expect(held).not.toHaveBeenCalled();
  });

  it('holds keyboard steps and commits the last one on blur', () => {
    key(select, 'ArrowDown');
    change(select, '1');
    key(select, 'ArrowDown');
    change(select, '2');
    expect(commit).not.toHaveBeenCalled();
    expect(held).toHaveBeenCalledTimes(2);
    select.dispatchEvent(new Event('blur'));
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith('2');
  });

  it('commits a held step on Enter, once', () => {
    key(select, 'ArrowDown');
    change(select, '1');
    key(select, 'Enter');
    select.dispatchEvent(new Event('blur'));
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('treats a change after a key that never chooses (Tab, Shift) as a pointer choice', () => {
    key(select, 'Shift');
    change(select, '1');
    expect(commit).toHaveBeenCalledWith('1');
  });

  it('commits nothing when the student returns to the committed choice', () => {
    change(select, '1');
    key(select, 'ArrowDown');
    change(select, '2');
    key(select, 'ArrowUp');
    change(select, '1');
    select.dispatchEvent(new Event('blur'));
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('commits nothing on blur when nothing was held, or for the empty option', () => {
    select.dispatchEvent(new Event('blur'));
    key(select, 'ArrowUp');
    change(select, '');
    select.dispatchEvent(new Event('blur'));
    expect(commit).not.toHaveBeenCalled();
  });

  it('ends the key step after the key press, so a later pointer choice commits', async () => {
    key(select, 'ArrowDown');
    await new Promise((r) => setTimeout(r, 0));
    change(select, '2');
    expect(commit).toHaveBeenCalledWith('2');
  });
});
