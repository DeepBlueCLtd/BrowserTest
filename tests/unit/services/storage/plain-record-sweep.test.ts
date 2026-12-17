/**
 * Unit Tests: obfuscatePlainRecords
 *
 * Plain student records left by an earlier build are rewritten obfuscated,
 * each with its own release's key; obfuscated values are left alone.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { obfuscatePlainRecords } from '../../../../src/services/storage/plain-record-sweep.js';
import { openDatabase, STORE_STUDENTS } from '../../../../src/services/storage/idb-connection.js';
import { encode, decode, deriveKey } from '../../../../src/services/storage/obfuscation.js';

const DB = 'test-plain-record-sweep';

function put(db: IDBDatabase, key: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STUDENTS, 'readwrite');
    tx.objectStore(STORE_STUDENTS).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('put failed'));
  });
}

function get(db: IDBDatabase, key: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE_STUDENTS).objectStore(STORE_STUDENTS).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('get failed'));
  });
}

describe('obfuscatePlainRecords', () => {
  let db: IDBDatabase;

  beforeEach(async () => {
    db = await openDatabase(DB);
  });

  afterEach(async () => {
    db.close();
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(DB);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  });

  it('rewrites a plain record with its own release key', async () => {
    const record = { release: 'Rel A', serviceId: '1', name: 'Ann', pages: {} };
    await put(db, 'qd/Rel A/u1', record);

    expect(await obfuscatePlainRecords(db)).toBe(1);

    const raw = await get(db, 'qd/Rel A/u1');
    expect(raw).toBe(encode(record, deriveKey('Rel A')));
    expect(decode(raw as `OBF:${string}`, deriveKey('Rel A'))).toEqual(record);
  });

  it('falls back to the release in the storage key', async () => {
    const record = { serviceId: '2', name: 'Bob' };
    await put(db, 'qd/Rel B/u2', record);

    await obfuscatePlainRecords(db);

    expect(await get(db, 'qd/Rel B/u2')).toBe(encode(record, deriveKey('Rel B')));
  });

  it('leaves obfuscated values and unidentifiable records untouched', async () => {
    const obf = encode({ name: 'Cat' }, deriveKey('Rel C'));
    await put(db, 'qd/Rel C/u3', obf);
    await put(db, 'stray-key', { name: 'No release' });

    expect(await obfuscatePlainRecords(db)).toBe(0);
    expect(await get(db, 'qd/Rel C/u3')).toBe(obf);
    expect(await get(db, 'stray-key')).toEqual({ name: 'No release' });
  });
});
