/**
 * Unit tests for PIN Service
 *
 * Tests PIN hashing, verification, and validation.
 */

import { describe, it, expect } from 'vitest';
import {
  validatePinFormat,
  validatePinConfirmation,
  createPinCredential,
  derivePinHash,
  verifyStoredPin,
} from '../../../../src/services/auth/pin-service.js';
import { PIN_CONSTANTS } from '../../../../src/types/contracts.js';

describe('PIN Service', () => {
  describe('validatePinFormat', () => {
    it('should accept valid 4-digit PIN', () => {
      const result = validatePinFormat('1234');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should accept PIN with leading zeros', () => {
      const result = validatePinFormat('0001');
      expect(result.valid).toBe(true);
    });

    it('should accept all zeros', () => {
      const result = validatePinFormat('0000');
      expect(result.valid).toBe(true);
    });

    it('should reject empty PIN', () => {
      const result = validatePinFormat('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject PIN shorter than 4 digits', () => {
      const result = validatePinFormat('123');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('4 digits');
    });

    it('should reject PIN longer than 4 digits', () => {
      const result = validatePinFormat('12345');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('4 digits');
    });

    it('should reject PIN with letters', () => {
      const result = validatePinFormat('12ab');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('only digits');
    });

    it('should reject PIN with special characters', () => {
      const result = validatePinFormat('12!@');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('only digits');
    });

    it('should reject PIN with spaces', () => {
      const result = validatePinFormat('1 34');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('only digits');
    });
  });

  describe('validatePinConfirmation', () => {
    it('should return valid for matching PINs', () => {
      const result = validatePinConfirmation('1234', '1234');
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should return invalid for mismatched PINs', () => {
      const result = validatePinConfirmation('1234', '4321');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('do not match');
    });

    it('should be case-sensitive (though PINs are digits only)', () => {
      // Just ensuring exact match
      const result = validatePinConfirmation('1234', '1234');
      expect(result.valid).toBe(true);
    });
  });
});

describe('Salted PIN verifiers (SRD 013 SEC-06)', () => {
  // A low iteration count keeps these tests fast; production uses PIN_CONSTANTS.KDF_ITERATIONS
  const FAST = 1000;

  it('createPinCredential uses PBKDF2 with a random salt per call', async () => {
    const a = await createPinCredential('1234', FAST);
    const b = await createPinCredential('1234', FAST);
    expect(a.pinKdf).toBe('pbkdf2-sha256');
    expect(a.pinIterations).toBe(FAST);
    expect(a.pinSalt).toMatch(/^[0-9a-f]{32}$/);
    expect(a.pinHash).toMatch(/^[0-9a-f]{64}$/);
    // Same PIN, different salt, different verifier: no shared lookup table
    expect(a.pinSalt).not.toBe(b.pinSalt);
    expect(a.pinHash).not.toBe(b.pinHash);
  });

  it('defaults to the policy iteration count', async () => {
    const cred = await createPinCredential('1234');
    expect(cred.pinIterations).toBe(PIN_CONSTANTS.KDF_ITERATIONS);
    expect(PIN_CONSTANTS.KDF_ITERATIONS).toBeGreaterThanOrEqual(600_000);
  });

  it('derivePinHash is deterministic for the same PIN, salt and iterations', async () => {
    const salt = '00112233445566778899aabbccddeeff';
    expect(await derivePinHash('4321', salt, FAST)).toBe(await derivePinHash('4321', salt, FAST));
    expect(await derivePinHash('4321', salt, FAST)).not.toBe(
      await derivePinHash('4322', salt, FAST),
    );
  });

  it('verifyStoredPin accepts the right PIN and rejects a wrong one for salted records', async () => {
    const cred = await createPinCredential('2468', FAST);
    expect(await verifyStoredPin('2468', cred)).toBe(true);
    expect(await verifyStoredPin('2469', cred)).toBe(false);
  });

  it('verifyStoredPin rejects a record with no PIN', async () => {
    expect(await verifyStoredPin('1234', { pinHash: '' })).toBe(false);
    expect(await verifyStoredPin('1234', {})).toBe(false);
  });

  it('verifyStoredPin rejects a record without a salted verifier', async () => {
    const { pinSalt: _salt, ...unsalted } = await createPinCredential('1234', FAST);
    expect(await verifyStoredPin('1234', unsalted)).toBe(false);
  });
});
