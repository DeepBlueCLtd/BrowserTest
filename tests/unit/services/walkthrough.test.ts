/** Walkthrough results: what is kept, and how it reads (spec 014). */
import { describe, it, expect } from 'vitest';
import { recordWalkthrough, walkthroughText } from '../../../src/services/walkthrough.js';
import type { StudentRecord, WalkthroughMark } from '../../../src/types/contracts.js';

const mark = (outcome: WalkthroughMark['outcome'], step = 1): WalkthroughMark => ({
  outcome,
  step,
  steps: 4,
  at: '2026-12-24T12:00:00.000Z',
});
const record = (walkthrough?: StudentRecord['walkthrough']): StudentRecord => ({
  schema: 3,
  docId: 'R1',
  release: 'R1',
  serviceId: '30012345',
  name: 'Jo',
  attempted: 0,
  correct: 0,
  updated: '',
  pages: {},
  ...(walkthrough ? { walkthrough } : {}),
});

describe('recordWalkthrough', () => {
  it('adds a phase and keeps the other', () => {
    const saved = recordWalkthrough(
      record({ login: mark('skipped') }),
      'course',
      mark('closed', 2),
    );
    expect(saved.walkthrough).toEqual({ login: mark('skipped'), course: mark('closed', 2) });
  });

  it('replaces an earlier skip or close', () => {
    const saved = recordWalkthrough(
      record({ course: mark('skipped') }),
      'course',
      mark('completed', 4),
    );
    expect(saved.walkthrough?.course?.outcome).toBe('completed');
  });

  it('never loses a completed result (FR-07)', () => {
    const before = record({ course: mark('completed', 4) });
    expect(recordWalkthrough(before, 'course', mark('closed', 2)).walkthrough?.course).toEqual(
      mark('completed', 4),
    );
  });
});

describe('walkthroughText', () => {
  it('names each result, with the note a student closed it at', () => {
    expect(walkthroughText(mark('completed', 4))).toBe('Completed');
    expect(walkthroughText(mark('skipped'))).toBe('Skipped');
    expect(walkthroughText(mark('closed', 2))).toBe('Closed at 2 of 4');
    expect(walkthroughText(undefined)).toBe('–');
  });
});
