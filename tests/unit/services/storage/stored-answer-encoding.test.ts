/**
 * Unit Tests: stored answer encoding
 */

import { describe, it, expect } from 'vitest';
import {
  encodeStoredAnswer,
  decodeStoredAnswer,
  encodeRecordAnswers,
  decodeRecordAnswers,
  STORED_ANSWER_PREFIX,
} from '../../../../src/services/storage/stored-answer-encoding.js';
import type { StudentRecord } from '../../../../src/types/contracts.js';

describe('stored answer encoding', () => {
  it.each(['1', '4', '21', '-3.5', '+0.25', '1234567890'])('round-trips %s', (answer) => {
    const stored = encodeStoredAnswer(answer);
    expect(stored.startsWith(STORED_ANSWER_PREFIX)).toBe(true);
    expect(stored.slice(STORED_ANSWER_PREFIX.length)).not.toContain(answer);
    expect(decodeStoredAnswer(stored)).toBe(answer);
  });

  it('leaves empty, already encoded and non-numeric values as they are', () => {
    expect(encodeStoredAnswer('')).toBe('');
    expect(encodeStoredAnswer('abc')).toBe('abc');
    const once = encodeStoredAnswer('7');
    expect(encodeStoredAnswer(once)).toBe(once);
  });

  it('reads plain answers from records written before the encoding', () => {
    expect(decodeStoredAnswer('3')).toBe('3');
  });

  it('encodes every answer in a record without touching the rest', () => {
    const record = {
      schema: 3,
      release: 'R',
      serviceId: '1',
      name: 'Ann',
      attempted: 2,
      correct: 1,
      pages: {
        p1: {
          state: 'incomplete',
          answers: [
            { answer: '1', success: true, timestamp: 't1', attempts: 2, firstSuccess: false },
            { answer: '', success: false, timestamp: 't2' },
          ],
        },
        p2: { state: 'unstarted', answers: [] },
      },
    } as unknown as StudentRecord;

    const stored = encodeRecordAnswers(record);
    expect(stored.pages.p1?.answers[0]?.answer).not.toBe('1');
    expect(stored.pages.p1?.answers[0]?.success).toBe(true);
    expect(stored.pages.p1?.answers[0]?.attempts).toBe(2);
    expect(stored.name).toBe('Ann');
    expect(record.pages.p1?.answers[0]?.answer).toBe('1');
    expect(decodeRecordAnswers(stored)).toEqual(record);
  });
});
