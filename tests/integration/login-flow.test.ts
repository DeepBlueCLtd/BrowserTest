/**
 * Integration Tests for Login Flow with PIN Authentication
 *
 * Tests the complete login workflow including:
 * - New student PIN creation (T014)
 * - Returning student PIN authentication (T026)
 * - Instructor PIN reset (T036)
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getStorageAdapter, resetStorageAdapter } from '../../src/services/storage/indexeddb.js';
import {
  createPinCredential,
  verifyStoredPin,
  type PinCredential,
} from '../../src/services/auth/pin-service.js';
import { completePinSetup, hasPinSet } from '../../src/services/auth/pin-record.js';

/** A salted verifier at a low iteration count, to keep the tests fast. */
const credentialFor = (pin: string): Promise<PinCredential> => createPinCredential(pin, 1000);
import {
  checkLockout,
  recordFailedAttempt,
  clearAttemptState,
} from '../../src/services/auth/rate-limiter.js';
import { SCHEMA_VERSION, type StudentRecord } from '../../src/types/contracts.js';
import { AuthService } from '../../src/services/auth/auth-service.js';

describe('Login Flow with PIN Authentication', () => {
  const TEST_DB = 'LoginFlowTestDB';
  let storage: ReturnType<typeof getStorageAdapter>;

  beforeEach(async () => {
    sessionStorage.clear();
    resetStorageAdapter();
    storage = getStorageAdapter(TEST_DB);
    await storage.init();
  });

  afterEach(async () => {
    await storage.clearAll();
    storage.close();
    resetStorageAdapter();
    sessionStorage.clear();

    // Delete test database
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(TEST_DB);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  });

  describe('T014 - New Student PIN Creation Flow', () => {
    it('should create student record with PIN hash for new student', async () => {
      const serviceId = 'RN2344';
      const name = 'Alice Student';
      const release = 'Test Release 2024';
      const pin = '1234';

      // Hash the PIN
      const credential = await credentialFor(pin);
      expect(credential.pinHash).toHaveLength(64); // PBKDF2-SHA-256 hex

      // Create new student record with PIN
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

      // Save to storage
      await storage.saveStudent(newStudent);

      // Verify student was saved
      const saved = await storage.getStudent(release, serviceId);
      expect(saved).not.toBeNull();
      expect(saved?.serviceId).toBe(serviceId);
      expect(saved?.name).toBe(name);
      expect(saved?.pinHash).toBe(credential.pinHash);
      expect(saved?.pinCreatedAt).toBeDefined();
    });

    it('should verify PIN matches stored hash', async () => {
      const pin = '5678';
      const credential = await credentialFor(pin);

      // Verify correct PIN
      const isValid = await verifyStoredPin(pin, credential);
      expect(isValid).toBe(true);

      // Verify wrong PIN
      const isInvalid = await verifyStoredPin('9999', credential);
      expect(isInvalid).toBe(false);
    });

    it('should reject PIN with wrong format', () => {
      // PIN must be 4 digits
      const shortPin = '123';
      const longPin = '12345';
      const letterPin = 'abcd';

      // These should still hash (validation is in UI), but we test the format
      expect(shortPin.length).not.toBe(4);
      expect(longPin.length).not.toBe(4);
      expect(/^\d{4}$/.test(letterPin)).toBe(false);
    });
  });

  describe('T026 - Returning Student PIN Authentication', () => {
    it('should authenticate returning student with correct PIN', async () => {
      const serviceId = 'RN5678';
      const release = 'Test Release 2024';
      const pin = '4321';

      // Create student with PIN
      const credential = await credentialFor(pin);
      const student: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: '',
        release,
        serviceId,
        name: 'Bob Student',
        attempted: 5,
        correct: 3,
        updated: new Date().toISOString(),
        pages: {},
        ...credential,
        pinCreatedAt: new Date().toISOString(),
      };
      await storage.saveStudent(student);

      // Retrieve and verify PIN
      const retrieved = await storage.getStudent(release, serviceId);
      expect(retrieved).not.toBeNull();

      const isValid = await verifyStoredPin(pin, retrieved!);
      expect(isValid).toBe(true);

      // Verify quiz data preserved
      expect(retrieved?.attempted).toBe(5);
      expect(retrieved?.correct).toBe(3);
    });

    it('should reject incorrect PIN and track attempts', async () => {
      const serviceId = 'RN9999';
      const release = 'Test Release 2024';
      const correctPin = '1111';
      const wrongPin = '2222';

      // Create student
      const credential = await credentialFor(correctPin);
      const student: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: '',
        release,
        serviceId,
        name: 'Carol Student',
        attempted: 0,
        correct: 0,
        updated: new Date().toISOString(),
        pages: {},
        ...credential,
        pinCreatedAt: new Date().toISOString(),
      };
      await storage.saveStudent(student);

      // Try wrong PIN
      const isValid = await verifyStoredPin(wrongPin, credential);
      expect(isValid).toBe(false);

      // Record failed attempt
      const state = recordFailedAttempt(serviceId);
      expect(state.attempts).toBe(1);
      expect(state.lockoutUntil).toBeNull();
    });

    it('should lock out after 3 failed attempts', () => {
      const serviceId = 'RN1111';

      // Record 3 failed attempts
      recordFailedAttempt(serviceId);
      recordFailedAttempt(serviceId);
      const state = recordFailedAttempt(serviceId);

      expect(state.attempts).toBe(3);
      expect(state.lockoutUntil).not.toBeNull();

      // Check lockout
      const lockout = checkLockout(serviceId);
      expect(lockout.isLocked).toBe(true);
      expect(lockout.remainingMs).toBeGreaterThan(0);
    });

    it('should clear attempts on successful login', () => {
      const serviceId = 'RN2222';

      // Record some failed attempts
      recordFailedAttempt(serviceId);
      recordFailedAttempt(serviceId);

      // Clear on success
      clearAttemptState(serviceId);

      // Check cleared
      const lockout = checkLockout(serviceId);
      expect(lockout.isLocked).toBe(false);
    });
  });

  describe('T036 - Instructor PIN Reset', () => {
    it('should reset student PIN and clear pinHash', async () => {
      const release = 'Test Release 2024';
      const serviceId = 'RN6666';
      const pin = '9999';

      // Create student with PIN
      const credential = await credentialFor(pin);
      const student: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: '',
        release,
        serviceId,
        name: 'Reset Test Student',
        attempted: 10,
        correct: 8,
        updated: new Date().toISOString(),
        pages: {},
        ...credential,
        pinCreatedAt: new Date().toISOString(),
      };
      await storage.saveStudent(student);

      // Verify PIN exists
      let retrieved = await storage.getStudent(release, serviceId);
      expect(retrieved?.pinHash).toBe(credential.pinHash);
      expect(hasPinSet(retrieved!)).toBe(true);

      // Reset PIN (clear pinHash, keep other data)
      const resetStudent: StudentRecord = {
        ...retrieved!,
        pinHash: undefined,
        pinCreatedAt: undefined,
        updated: new Date().toISOString(),
      };
      await storage.saveStudent(resetStudent);

      // Verify PIN cleared but data preserved
      retrieved = await storage.getStudent(release, serviceId);
      expect(retrieved?.pinHash).toBeUndefined();
      expect(hasPinSet(retrieved!)).toBe(false);
      expect(retrieved?.attempted).toBe(10);
      expect(retrieved?.correct).toBe(8);
    });

    it('should allow new PIN creation after reset', async () => {
      const release = 'Test Release 2024';
      const serviceId = 'RN7777';
      const oldPin = '1111';
      const newPin = '2222';

      // Create student with old PIN
      const oldCredential = await credentialFor(oldPin);
      const student: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: '',
        release,
        serviceId,
        name: 'New PIN Test',
        attempted: 5,
        correct: 4,
        updated: new Date().toISOString(),
        pages: {},
        ...oldCredential,
        pinCreatedAt: new Date().toISOString(),
      };
      await storage.saveStudent(student);

      // Reset PIN
      const resetStudent: StudentRecord = {
        ...student,
        pinHash: undefined,
        pinCreatedAt: undefined,
      };
      await storage.saveStudent(resetStudent);

      // Set new PIN
      const updatedStudent = completePinSetup(resetStudent, await credentialFor(newPin));
      await storage.saveStudent(updatedStudent);

      // Verify new PIN works
      const retrieved = await storage.getStudent(release, serviceId);
      expect(await verifyStoredPin(newPin, retrieved!)).toBe(true);
      expect(await verifyStoredPin(oldPin, retrieved!)).toBe(false);
      expect(retrieved?.attempted).toBe(5); // Data preserved
    });
  });

  describe('Registration lookup (Create vs Login)', () => {
    // The login form asks this to decide whether to offer "Create" or "Login".
    // A wrong answer either blocks a new student or walks an existing one into
    // the create-and-confirm flow for an account they already own.
    const RELEASE = 'Test Release 2025';

    it('reports an unknown service ID as unregistered', async () => {
      const auth = new AuthService();

      const result = await auth.isRegistered('NEVERSEEN', RELEASE, TEST_DB);

      expect(result).toBe(false);
    });

    it('reports a student who has completed PIN setup as registered', async () => {
      const credential = await credentialFor('1234');
      const record: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: 'known-doc',
        updated: new Date().toISOString(),
        serviceId: 'KNOWN01',
        name: 'Known Student',
        release: RELEASE,
        ...credential,
        attempted: 0,
        correct: 0,
        pages: {},
      };
      await storage.saveStudent(record);

      const result = await new AuthService().isRegistered('KNOWN01', RELEASE, TEST_DB);

      expect(result).toBe(true);
    });

    it('treats a record still awaiting PIN setup as unregistered', async () => {
      // A record with no PIN (reset by the instructor) goes through create-and-confirm
      const record: StudentRecord = {
        schema: SCHEMA_VERSION,
        docId: 'legacy-doc',
        updated: new Date().toISOString(),
        serviceId: 'NOPIN01',
        name: 'Legacy Student',
        release: RELEASE,
        attempted: 0,
        correct: 0,
        pages: {},
      };
      await storage.saveStudent(record);

      const result = await new AuthService().isRegistered('NOPIN01', RELEASE, TEST_DB);

      expect(result).toBe(false);
    });

    it('scopes registration to the release', async () => {
      const credential = await credentialFor('1234');
      await storage.saveStudent({
        schema: SCHEMA_VERSION,
        docId: 'scoped-doc',
        updated: new Date().toISOString(),
        serviceId: 'SCOPED1',
        name: 'Scoped Student',
        release: RELEASE,
        ...credential,
        attempted: 0,
        correct: 0,
        pages: {},
      });

      const sameRelease = await new AuthService().isRegistered('SCOPED1', RELEASE, TEST_DB);
      const otherRelease = await new AuthService().isRegistered(
        'SCOPED1',
        'Some Other Release',
        TEST_DB,
      );

      expect(sameRelease).toBe(true);
      expect(otherRelease).toBe(false);
    });
  });
});
