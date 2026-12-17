/**
 * Encoding of the `answer` value in stored student records.
 *
 * DevTools → Application → IndexedDB shows every stored record. A plain
 * `answer` there lets a trainee on a shared machine read other trainees'
 * answers beside their `success` flags, and so harvest correct answers. Each
 * stored answer is therefore written as `qs1:` plus a letter substitution of
 * its characters, the same scheme the publish uses for the answer key
 * (`answer-encoding.ts`, SRD 013 WP3).
 *
 * The key is fixed in the bundle rather than read from `#qd-answer-key`. The
 * page key can change when a publication is republished, and a substitution
 * decoded with the wrong key gives other digits rather than an error, so
 * stored answers would turn silently wrong in the instructor views and export.
 *
 * Obfuscation only: the key is in the bundle. Names, scores and `success`
 * stay readable by design; they reveal who got a question right, not the
 * answer.
 */

import { ANSWER_ALPHABET } from '../answer-encoding.js';
import type { StudentRecord } from '../../types/contracts.js';

/** Prefix of an encoded stored answer (version 1). */
export const STORED_ANSWER_PREFIX = 'qs1:';

/** Substitution key: 13 different letters, mapped in order to ANSWER_ALPHABET. */
const STORED_ANSWER_KEY = 'QJXWDKRMVZHTB';

/**
 * Encode one answer. Values that are empty, already encoded, or hold a
 * character outside the answer alphabet (a typo that cannot be a correct
 * answer) are returned unchanged.
 *
 * @param value - Answer as the student gave it
 * @returns The stored form
 */
export function encodeStoredAnswer(value: string): string {
  if (value === '' || value.startsWith(STORED_ANSWER_PREFIX)) {
    return value;
  }
  let encoded = '';
  for (const ch of value) {
    const index = ANSWER_ALPHABET.indexOf(ch);
    if (index < 0) {
      return value;
    }
    encoded += STORED_ANSWER_KEY[index];
  }
  return STORED_ANSWER_PREFIX + encoded;
}

/**
 * Decode one stored answer. Plain values (records written before the
 * encoding) are returned unchanged.
 *
 * @param value - Stored answer
 * @returns The answer as the student gave it
 */
export function decodeStoredAnswer(value: string): string {
  if (!value.startsWith(STORED_ANSWER_PREFIX)) {
    return value;
  }
  let plain = '';
  for (const ch of value.slice(STORED_ANSWER_PREFIX.length)) {
    const index = STORED_ANSWER_KEY.indexOf(ch);
    if (index < 0) {
      return value;
    }
    plain += ANSWER_ALPHABET[index];
  }
  return plain;
}

/**
 * Copy a record with every quiz answer mapped through `fn`.
 *
 * @param record - Student record
 * @param fn - Encoder or decoder
 * @returns The mapped copy (the input is not modified)
 */
function mapAnswers(record: StudentRecord, fn: (value: string) => string): StudentRecord {
  const pages: StudentRecord['pages'] = {};
  for (const [pageId, page] of Object.entries(record.pages ?? {})) {
    pages[pageId] = Array.isArray(page.answers)
      ? {
          ...page,
          answers: page.answers.map((a) =>
            typeof a.answer === 'string' ? { ...a, answer: fn(a.answer) } : a,
          ),
        }
      : page;
  }
  return { ...record, pages };
}

/**
 * Encode every quiz answer in a record, for storage.
 *
 * @param record - Student record as the app uses it
 * @returns The record to store
 */
export function encodeRecordAnswers(record: StudentRecord): StudentRecord {
  return mapAnswers(record, encodeStoredAnswer);
}

/**
 * Decode every quiz answer in a stored record.
 *
 * @param record - Stored student record
 * @returns The record as the app uses it
 */
export function decodeRecordAnswers(record: StudentRecord): StudentRecord {
  return mapAnswers(record, decodeStoredAnswer);
}
