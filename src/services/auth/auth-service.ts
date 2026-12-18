/**
 * Student authentication service.
 *
 * The single source of student login logic: lockout check → storage init →
 * student lookup → PIN setup/verify → rate-limiting → new-student creation.
 * {@link AuthService} performs all storage, crypto, and rate-limit calls and
 * returns a discriminated {@link LoginResult}.
 *
 * The component is left to translate the result into session creation, custom
 * events, and UI state — it performs no storage/crypto/rate-limit work itself
 * (contracts/module-boundaries.md → Auth).
 */

import { SCHEMA_VERSION } from '../../types/contracts.js';
import type { StudentRecord } from '../../types/contracts.js';
import { getStorageAdapter } from '../storage/indexeddb.js';
import { hasPinSet, completePinSetup } from './pin-record.js';
import { createPinCredential, verifyStoredPin } from './pin-service.js';
import {
  checkLockout,
  recordFailedAttempt,
  clearAttemptState,
  getRemainingAttempts,
} from './rate-limiter.js';

/**
 * Discriminated result of a student login attempt.
 *
 * - `pin-created` — a new PIN was stored (new student, or a student whose PIN
 *   the instructor reset). The caller should surface the "PIN stored"
 *   confirmation and complete the login.
 * - `pin-verified` — an existing student's PIN matched. The caller completes
 *   the login without a confirmation dialog.
 * - `lockout` — the account is (or just became) locked; `lockoutMs` is the
 *   remaining lockout window in milliseconds.
 * - `bad-pin` — the PIN was wrong but the account is not yet locked;
 *   `remaining` is the number of attempts left.
 * - `error` — login failed for another reason; `message` is user-facing.
 */
export type LoginResult =
  | { kind: 'pin-created'; serviceId: string; name: string; release: string }
  | { kind: 'pin-verified'; serviceId: string; name: string; release: string }
  | { kind: 'lockout'; lockoutMs: number }
  | { kind: 'bad-pin'; remaining: number }
  | { kind: 'error'; message: string };

/**
 * Inputs required to authenticate a student.
 */
export interface StudentLoginInput {
  serviceId: string;
  name: string;
  pin: string;
  release: string;
  dbName: string;
}

/**
 * Service encapsulating all student authentication logic.
 */
export class AuthService {
  /**
   * Authenticate a student.
   *
   * @param input - Credentials and the publication's release and database
   * @returns What happened, for the login form to act on
   */
  async loginStudent(input: StudentLoginInput): Promise<LoginResult> {
    const { serviceId, name, pin, release, dbName } = input;

    const lockout = checkLockout(serviceId);
    if (lockout.isLocked) {
      return { kind: 'lockout', lockoutMs: lockout.remainingMs };
    }

    try {
      const storage = getStorageAdapter(dbName);
      await storage.init();
      const existingStudent = await storage.getStudent(release, serviceId);

      if (existingStudent) {
        // Existing student with no PIN (the instructor reset it): set a new one
        if (!hasPinSet(existingStudent)) {
          const credential = await createPinCredential(pin);
          await storage.updateStudent(release, serviceId, (current) =>
            completePinSetup(current ?? existingStudent, credential),
          );
          return { kind: 'pin-created', serviceId, name, release };
        }

        // Existing student with a PIN — verify it
        if (!(await verifyStoredPin(pin, existingStudent))) {
          const state = recordFailedAttempt(serviceId);
          if (state.lockoutUntil) {
            const lockoutMs = new Date(state.lockoutUntil).getTime() - Date.now();
            return { kind: 'lockout', lockoutMs };
          }
          return { kind: 'bad-pin', remaining: getRemainingAttempts(serviceId) };
        }

        clearAttemptState(serviceId);
        return { kind: 'pin-verified', serviceId, name, release };
      }

      // New student — derive a salted PIN verifier and create the record
      const credential = await createPinCredential(pin);
      const newStudent: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: '',
        release,
        serviceId,
        name,
        attempted: 0,
        correct: 0,
        updated: new Date().toISOString(),
        pages: {},
        ...credential,
        pinCreatedAt: new Date().toISOString(),
      };
      await storage.saveStudent(newStudent);
      return { kind: 'pin-created', serviceId, name, release };
    } catch (err) {
      console.error('Student login error:', err);
      return { kind: 'error', message: 'Login failed. Please try again.' };
    }
  }

  /**
   * Whether a service ID already has an account with a usable PIN.
   *
   * Used by the login form to label its submit button "Login" or "Create", so
   * a first-time user is told they are about to create an account rather than
   * guessing why their credentials are not accepted. Accounts are keyed on
   * `{release, serviceId}`, so the name is not part of this check.
   *
   * Never throws: any storage problem resolves to `null` ("unknown"), leaving
   * the form to fall back to its neutral label rather than blocking the user.
   *
   * @param serviceId - Service ID being entered
   * @param release - Release the account would belong to
   * @param dbName - IndexedDB database name from page config
   * @returns true when a PIN-bearing record exists, false when it does not,
   *   null when the lookup could not be completed
   */
  async isRegistered(serviceId: string, release: string, dbName: string): Promise<boolean | null> {
    try {
      const storage = getStorageAdapter(dbName);
      await storage.init();
      const existing = await storage.getStudent(release, serviceId);
      if (!existing) {
        return false;
      }
      // A record awaiting PIN setup still needs the create-and-confirm flow
      return hasPinSet(existing);
    } catch {
      return null;
    }
  }
}
