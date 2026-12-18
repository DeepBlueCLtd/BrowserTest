/**
 * Shared persist-and-notify step for the enhancers.
 *
 * The quiz and analysis persistence paths share the same tail: apply the
 * change to the student record in IndexedDB (warn on failure), rebuild the
 * session cache, persist it to sessionStorage, apply any DOM update, then emit
 * events. This helper centralizes that sequence.
 *
 * The change is a function of the stored record, applied inside one
 * read-modify-write transaction (`StorageService.updateStudentRecord`), so two
 * saves in flight cannot overwrite each other.
 */

import type { SessionData, StudentRecord, QuizEvents } from '../types/contracts.js';
import { STORAGE_KEYS } from '../types/contracts.js';
import { getStorageService } from '../services/storage-service.js';
import { setJSON } from '../utils/storage-helpers.js';
import { emitCustomEvent } from '../utils/event-helpers.js';
import { warn } from '../utils/logger.js';

/** A custom event to emit after the record is persisted. */
export interface NotifyEvent {
  name: keyof QuizEvents;
  detail: unknown;
}

/** Options controlling the DOM update and events for {@link persistAndNotify}. */
export interface PersistAndNotifyOptions {
  /** Optional DOM update run after the save, before events fire (also when the save fails). */
  onSavedDom?: () => void;
  /** Events to emit (in order) once the record is saved, built from the saved record. */
  events: (saved: StudentRecord) => NotifyEvent[];
}

/**
 * Apply a change to the stored student record, refresh the session cache,
 * update the DOM, and emit events.
 *
 * @param session - The logged-in student's session
 * @param mutate - Synchronous change to the stored record
 * @param options - DOM update and events to fire
 * @returns The saved record, or null when the save failed
 */
export async function persistAndNotify(
  session: SessionData,
  mutate: (record: StudentRecord) => StudentRecord,
  options: PersistAndNotifyOptions,
): Promise<StudentRecord | null> {
  const storageService = getStorageService();

  let saved: StudentRecord;
  try {
    saved = await storageService.updateStudentRecord(session, mutate);
  } catch (err) {
    warn('Failed to save student record to IndexedDB', err);
    options.onSavedDom?.();
    return null;
  }

  // Rebuild cache from the saved record and persist to sessionStorage
  setJSON(STORAGE_KEYS.CACHE, storageService.buildCache(saved));

  // Apply any DOM update, then emit events
  options.onSavedDom?.();
  const emit = emitCustomEvent as (name: keyof QuizEvents, detail: unknown) => void;
  for (const event of options.events(saved)) {
    emit(event.name, event.detail);
  }
  return saved;
}
