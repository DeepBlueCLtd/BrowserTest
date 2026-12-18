/**
 * Unit tests for the PIN fields of a student record.
 */

import { describe, it, expect } from 'vitest';
import { hasPinSet, completePinSetup, resetPin } from '../../../../src/services/auth/pin-record.js';
import type { StudentRecord } from '../../../../src/types/contracts.js';
import { SCHEMA_VERSION } from '../../../../src/types/contracts.js';
import type { PinCredential } from '../../../../src/services/auth/pin-service.js';

const CREDENTIAL: PinCredential = {
  pinHash: 'derivedHashHex',
  pinSalt: '00112233445566778899aabbccddeeff',
  pinIterations: 600000,
  pinKdf: 'pbkdf2-sha256',
};

describe('PIN record', () => {
  const createStudentWithoutPin = (): StudentRecord => ({
    schema: SCHEMA_VERSION,
    docId: 'doc1',
    release: 'Autumn 2025',
    serviceId: 'RN1234',
    name: 'John Doe',
    attempted: 5,
    correct: 3,
    updated: '2025-01-01T00:00:00Z',
    pages: {
      page1: {
        answers: [],
        state: 'incomplete',
      },
    },
  });

  const createStudentWithPin = (): StudentRecord => ({
    ...createStudentWithoutPin(),
    schema: SCHEMA_VERSION,
    pinHash: 'abc123hash',
    pinCreatedAt: '2025-01-01T00:00:00Z',
  });

  describe('hasPinSet', () => {
    it('should return false when pinHash is undefined', () => {
      const student = createStudentWithoutPin();
      expect(hasPinSet(student)).toBe(false);
    });

    it('should return false when pinHash is empty string', () => {
      const student = { ...createStudentWithoutPin(), pinHash: '' };
      expect(hasPinSet(student)).toBe(false);
    });

    it('should return true when pinHash has value', () => {
      const student = createStudentWithPin();
      expect(hasPinSet(student)).toBe(true);
    });
  });

  describe('completePinSetup', () => {
    it('should store the salted credential', () => {
      const student = createStudentWithoutPin();
      const result = completePinSetup(student, CREDENTIAL);
      expect(result.pinHash).toBe(CREDENTIAL.pinHash);
      expect(result.pinSalt).toBe(CREDENTIAL.pinSalt);
      expect(result.pinIterations).toBe(CREDENTIAL.pinIterations);
      expect(result.pinKdf).toBe('pbkdf2-sha256');
    });

    it('should set pinCreatedAt to current timestamp', () => {
      const student = createStudentWithoutPin();
      const before = new Date().toISOString();
      const result = completePinSetup(student, CREDENTIAL);
      const after = new Date().toISOString();

      expect(result.pinCreatedAt).toBeDefined();
      expect(result.pinCreatedAt! >= before).toBe(true);
      expect(result.pinCreatedAt! <= after).toBe(true);
    });

    it('should update schema to current version', () => {
      const student = createStudentWithoutPin();
      const result = completePinSetup(student, CREDENTIAL);
      expect(result.schema).toBe(SCHEMA_VERSION);
    });

    it('should preserve existing data', () => {
      const student = createStudentWithoutPin();
      const result = completePinSetup(student, CREDENTIAL);

      expect(result.serviceId).toBe(student.serviceId);
      expect(result.attempted).toBe(student.attempted);
      expect(result.pages).toEqual(student.pages);
    });
  });

  describe('resetPin', () => {
    it('should remove salted credential fields', () => {
      const student = { ...createStudentWithPin(), ...CREDENTIAL };
      const result = resetPin(student);
      expect(result.pinHash).toBe('');
      expect(result.pinSalt).toBeUndefined();
      expect(result.pinIterations).toBeUndefined();
      expect(result.pinKdf).toBeUndefined();
    });

    it('should clear pinHash', () => {
      const student = createStudentWithPin();
      const result = resetPin(student);
      expect(result.pinHash).toBe('');
    });

    it('should set pinResetAt timestamp', () => {
      const student = createStudentWithPin();
      const before = new Date().toISOString();
      const result = resetPin(student);
      const after = new Date().toISOString();

      expect(result.pinResetAt).toBeDefined();
      expect(result.pinResetAt! >= before).toBe(true);
      expect(result.pinResetAt! <= after).toBe(true);
    });

    it('should preserve other student data', () => {
      const student = createStudentWithPin();
      const result = resetPin(student);

      expect(result.serviceId).toBe(student.serviceId);
      expect(result.name).toBe(student.name);
      expect(result.attempted).toBe(student.attempted);
      expect(result.pages).toEqual(student.pages);
      expect(result.pinCreatedAt).toBe(student.pinCreatedAt);
    });
  });
});
