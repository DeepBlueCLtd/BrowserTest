/**
 * Obfuscate student records left in plain form by an earlier build.
 *
 * Builds before SRD 013 SEC-08 (including the v0.2.0 release) and plain
 * development builds wrote `students` values as plain objects, which DevTools
 * shows in full: name, every answer and whether it was right. An obfuscating
 * build otherwise only meets such a record when that same student logs in
 * again, and the instructor scan skips it, so it would stay readable for good.
 *
 * Run once when an obfuscating build opens the database. Each record is keyed
 * by its own release (from the record, else from its storage key), so records
 * of other publications sharing the database stay decodable by their own pages.
 */

import { STORE_STUDENTS } from './idb-connection.js';
import { parseStorageKey } from './adapter-utils.js';
import { encode, deriveKey, isObfuscated } from './obfuscation.js';

/**
 * The release a plain record belongs to.
 *
 * @param value - Stored value
 * @param key - Its storage key
 * @returns The release, or null when neither the record nor the key names one
 */
function releaseOf(value: object, key: IDBValidKey): string | null {
  const fromRecord = (value as { release?: unknown }).release;
  if (typeof fromRecord === 'string' && fromRecord !== '') {
    return fromRecord;
  }
  return typeof key === 'string' ? (parseStorageKey(key)?.release ?? null) : null;
}

/**
 * Rewrite every plain `students` value in obfuscated form, in one transaction.
 *
 * @param db - Open database
 * @returns How many records were rewritten
 */
export function obfuscatePlainRecords(db: IDBDatabase): Promise<number> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_STUDENTS, 'readwrite');
    const request = tx.objectStore(STORE_STUDENTS).openCursor();
    let rewritten = 0;

    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) {
        return;
      }
      const value: unknown = cursor.value;
      if (value !== null && typeof value === 'object' && !isObfuscated(value)) {
        const release = releaseOf(value, cursor.key);
        if (release !== null) {
          cursor.update(encode(value, deriveKey(release)));
          rewritten++;
        }
      }
      cursor.continue();
    };

    tx.oncomplete = () => resolve(rewritten);
    tx.onerror = () => reject(tx.error ?? new Error('Failed to obfuscate plain records'));
    tx.onabort = () => reject(tx.error ?? new Error('Obfuscating plain records was aborted'));
  });
}
