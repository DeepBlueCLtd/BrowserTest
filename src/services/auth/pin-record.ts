/**
 * The PIN fields of a student record: whether a PIN is set, setting one, and
 * the instructor's reset.
 */

import type { StudentRecord } from '../../types/contracts.js';
import { SCHEMA_VERSION } from '../../types/contracts.js';
import type { PinCredential } from './pin-service.js';

/**
 * Whether a student has a PIN set. A record without one (after an
 * instructor's reset) goes through PIN setup at the next login.
 *
 * @param record - Student record to check
 * @returns true if the record holds a PIN verifier
 */
export function hasPinSet(record: StudentRecord): boolean {
  return Boolean(record.pinHash && record.pinHash.length > 0);
}

/**
 * Store a new PIN verifier on a student record.
 *
 * @param record - Student record
 * @param credential - Salted verifier for the chosen PIN
 * @returns Updated record with the PIN set
 */
export function completePinSetup(record: StudentRecord, credential: PinCredential): StudentRecord {
  return {
    ...record,
    schema: SCHEMA_VERSION,
    ...credential,
    pinCreatedAt: new Date().toISOString(),
  };
}

/**
 * Clear a student's PIN (instructor action), so they choose a new one at the
 * next login.
 *
 * @param record - Student record
 * @returns Updated record with the PIN cleared
 */
export function resetPin(record: StudentRecord): StudentRecord {
  const { pinSalt: _salt, pinIterations: _iterations, pinKdf: _kdf, ...rest } = record;
  return {
    ...rest,
    pinHash: '',
    pinResetAt: new Date().toISOString(),
  };
}
