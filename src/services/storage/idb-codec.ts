/**
 * How a student record is stored: as the record itself, with each `answer`
 * encoded (`stored-answer-encoding.ts`). One format in every build.
 */

import type { StudentRecord } from '../../types/contracts.js';
import { StorageError } from './adapter-utils.js';
import { encodeRecordAnswers, decodeRecordAnswers } from './stored-answer-encoding.js';

/**
 * Encode a record for storage.
 *
 * @param record - Student record to encode
 * @returns The value to persist
 */
export function encodeForStore(record: StudentRecord): StudentRecord {
  return encodeRecordAnswers(record);
}

/**
 * Decode a stored value.
 *
 * @param rawValue - Value from IndexedDB
 * @param storageKey - Storage key for error reporting
 * @returns The decoded student record
 * @throws StorageError if the value is not a stored record
 */
export function decodeStoredValue(rawValue: unknown, storageKey: string): StudentRecord {
  if (!isRecord(rawValue)) {
    throw new StorageError(`Unreadable student record at ${storageKey}`, 'getStudent');
  }
  return decodeRecordAnswers(rawValue);
}

/**
 * Decode a value found during a full-store scan, or null to skip it.
 *
 * @param rawValue - Cursor value
 * @returns The decoded record, or null if it is not a stored record
 */
export function decodeCursorValue(rawValue: unknown): StudentRecord | null {
  return isRecord(rawValue) ? decodeRecordAnswers(rawValue) : null;
}

function isRecord(value: unknown): value is StudentRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
