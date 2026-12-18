/**
 * Storage Service
 *
 * Coordinates between IndexedDB persistence and sessionStorage cache.
 * Provides high-level operations for loading/saving student records.
 */

import type {
  StudentRecord,
  SessionData,
  SessionCache,
  PageData,
  PageId,
  ReleaseId,
  AnswerRecord,
  AnalysisData,
  CellKey,
} from '../types/contracts.js';
import { getStorageAdapter } from './storage/indexeddb.js';
import { buildCacheFromRecord } from './session-cache.js';
import { calculatePageState } from './state-calculator.js';
import { recalculateTotalsFromPages } from '../utils/calculation-helpers.js';
import { setJSON } from '../utils/storage-helpers.js';
import { STORAGE_KEYS } from '../types/contracts.js';
import { info, warn, error as logError } from '../utils/logger.js';

/**
 * Build a fresh, empty student record for a session.
 *
 * Used when no persisted record exists yet (first login) or when IndexedDB
 * cannot be read. Centralizes the record shape so the two creation paths in
 * {@link StorageService.loadStudentRecord} stay identical.
 *
 * @param session - Current session data
 * @returns A new, empty student record
 */
export function createEmptyStudentRecord(session: SessionData): StudentRecord {
  return {
    schema: 1,
    docId: session.release, // Use release as docId
    release: session.release,
    serviceId: session.serviceId,
    name: session.name,
    attempted: 0,
    correct: 0,
    updated: new Date().toISOString(),
    pages: {},
  };
}

/**
 * Carry attempt tracking from the previous answer to a new one
 * (SRD 013 SCO-01, SCO-07).
 *
 * - A commit (an MCQ choice, or a numeric value when its field loses focus)
 *   counts one attempt; the first commit also fixes `firstSuccess`.
 * - A provisional save (a numeric value while typing) keeps the counts, so
 *   typing "1500" slowly is not four attempts.
 * - An answer written before v3 has no counts; its history is unknown, so it
 *   stays without them and displays as "–".
 *
 * @param previous - Stored answer for the question, if any
 * @param next - New answer (answer, success, timestamp)
 * @param commit - Whether this save is a committed answer
 * @returns The answer to store
 */
export function withAttempts(
  previous: AnswerRecord | undefined,
  next: AnswerRecord,
  commit: boolean,
): AnswerRecord {
  const { answer, success, timestamp } = next;
  const previouslyAnswered = previous !== undefined && previous.answer.trim() !== '';

  // Answered before v3: history unknown, so record no counts
  if (previouslyAnswered && previous.attempts === undefined) {
    return { answer, success, timestamp };
  }

  const priorAttempts = previous?.attempts ?? 0;
  if (!commit || answer.trim() === '') {
    return previous?.firstSuccess === undefined
      ? { answer, success, timestamp, attempts: priorAttempts }
      : {
          answer,
          success,
          timestamp,
          attempts: priorAttempts,
          firstSuccess: previous.firstSuccess,
        };
  }

  const attempts = priorAttempts + 1;
  const firstSuccess = attempts === 1 ? success : (previous?.firstSuccess ?? success);
  return { answer, success, timestamp, attempts, firstSuccess };
}

/**
 * Storage Service for managing student records
 */
export class StorageService {
  private adapter;
  private dbName: string;

  /**
   * Create storage service with specified database name
   *
   * @param dbName - IndexedDB database name (REQUIRED - no default)
   */
  constructor(dbName: string) {
    if (!dbName) {
      throw new Error('FATAL: dbName is required for StorageService');
    }
    this.dbName = dbName;
    this.adapter = getStorageAdapter(dbName);
  }

  /**
   * Initialize IndexedDB storage
   */
  async init(): Promise<void> {
    try {
      await this.adapter.init();
      info(`Storage service initialized (IndexedDB "${this.dbName}" ready)`);
    } catch (err) {
      logError('Failed to initialize storage service', err as Error);
      throw err;
    }
  }

  /**
   * Load student record from IndexedDB
   *
   * Creates a new record if none exists.
   *
   * @param session - Current session data
   * @returns Student record
   */
  async loadStudentRecord(session: SessionData): Promise<StudentRecord> {
    try {
      const existing = await this.adapter.getStudent(session.release, session.serviceId);

      if (existing) {
        info(`Loaded student record for ${session.serviceId} from IndexedDB`);
        return existing;
      }

      // Create new student record
      const newRecord = createEmptyStudentRecord(session);

      info(`Created new student record for ${session.serviceId}`);
      return newRecord;
    } catch (err) {
      // If IndexedDB has schema issues, create a new record
      warn(`IndexedDB error, creating new record: ${(err as Error).message}`);
      return createEmptyStudentRecord(session);
    }
  }

  /**
   * Apply a change to the session's student record and save it, as one
   * read-modify-write transaction. Creates the record if the student has none.
   *
   * Use this for every change to a stored record: loading, changing and saving
   * in separate steps lets two saves in flight (two quick answers, an analysis
   * autosave beside a quiz answer, or two tabs) overwrite each other.
   *
   * @param session - Current session data
   * @param mutate - Synchronous change to the current record
   * @returns The record as saved
   */
  async updateStudentRecord(
    session: SessionData,
    mutate: (record: StudentRecord) => StudentRecord,
  ): Promise<StudentRecord> {
    const saved = await this.adapter.updateStudent(
      session.release,
      session.serviceId,
      (current) => {
        const record = mutate(current ?? createEmptyStudentRecord(session));
        record.updated = new Date().toISOString();
        const totals = recalculateTotalsFromPages(record.pages);
        record.attempted = totals.attempted;
        record.correct = totals.correct;
        return record;
      },
    );
    info(`Saved student record for ${session.serviceId} to IndexedDB`);
    return saved;
  }

  /**
   * Write a student record exactly as given, keeping its `updated` time and
   * totals. Used to restore a backup file, where the record's own time is what
   * decides whether it is newer than the browser's copy.
   *
   * @param record - Student record from a backup
   */
  async restoreStudentRecord(record: StudentRecord): Promise<void> {
    try {
      await this.adapter.saveStudent(record);
      info(`Restored student record for ${record.serviceId} from a backup`);
    } catch (err) {
      logError('Failed to restore student record', err as Error);
      throw err;
    }
  }

  /**
   * Update student record with a new answer
   *
   * @param record - Current student record
   * @param pageId - Page where answer was submitted
   * @param questionIndex - Question index (0-based)
   * @param answer - Answer record
   * @param totalQuestions - Total questions on the page
   * @returns Updated student record
   */
  updateRecordWithAnswer(
    record: StudentRecord,
    pageId: PageId,
    questionIndex: number,
    answer: AnswerRecord,
    totalQuestions: number,
    options: { commit?: boolean } = {},
  ): StudentRecord {
    // Get or create page data
    const existingPage = record.pages[pageId];
    const pageData: PageData = existingPage || {
      answers: [],
      state: 'unstarted',
    };

    // Ensure answers array is large enough
    while (pageData.answers.length <= questionIndex) {
      pageData.answers.push({
        answer: '',
        success: false,
        timestamp: new Date().toISOString(),
      });
    }

    // Update answer at index (FR-015: overwrites previous answer for re-submissions)
    // The most recent answer is stored, plus how many answers were committed
    // and whether the first was right (SRD 013 SCO-01)
    pageData.answers[questionIndex] = withAttempts(
      pageData.answers[questionIndex],
      answer,
      options.commit === true,
    );

    // Update timestamps
    const now = new Date().toISOString();
    if (!pageData.firstAttempted) {
      pageData.firstAttempted = now;
    }
    pageData.lastAttempted = now;

    // Recalculate state from the quiz and any analysis entries on the page
    pageData.totalQuestions = totalQuestions;
    pageData.state = calculatePageState(pageData);

    // Update record
    return {
      ...record,
      pages: {
        ...record.pages,
        [pageId]: pageData,
      },
    };
  }

  /**
   * Update a student record with an analysis cell edit.
   *
   * Mirrors {@link updateRecordWithAnswer} for analysis tables: gets/creates the
   * page and its analysis data, writes the cell content, and stamps the
   * first/last-edited timestamps.
   *
   * @param record - Current student record (mutated in place, also returned)
   * @param pageId - Page where the cell was edited
   * @param tableId - Analysis table identifier
   * @param cellKey - Cell key being edited
   * @param content - New cell content
   * @returns The updated student record
   */
  updateRecordWithAnalysis(
    record: StudentRecord,
    pageId: PageId,
    tableId: string,
    cellKey: CellKey,
    content: string,
    details: { totalCells?: number; label?: string } = {},
  ): StudentRecord {
    // Get or create page data
    const pageData: PageData = record.pages[pageId] || {
      answers: [],
      state: 'unstarted',
    };

    // Get or create analysis data
    const analysisData: AnalysisData = pageData.analysis || {
      tableId,
      cells: {},
    };

    // Update cell content, plus what is needed to judge and report it (ANA-03, ANA-04)
    analysisData.cells[cellKey] = content;
    if (details.totalCells !== undefined) {
      analysisData.totalCells = details.totalCells;
    }
    if (details.label) {
      analysisData.labels = { ...analysisData.labels, [cellKey]: details.label };
    }

    // Update timestamps
    const now = new Date().toISOString();
    if (!analysisData.firstEdited) {
      analysisData.firstEdited = now;
    }
    analysisData.lastEdited = now;

    // Store analysis data back in the page and record; analysis text now
    // counts towards the page state, so its badge is not left red
    pageData.analysis = analysisData;
    pageData.state = calculatePageState(pageData);
    record.pages[pageId] = pageData;
    record.updated = now;

    return record;
  }

  /**
   * Build session cache from student record
   *
   * @param record - Student record
   * @returns Session cache
   */
  buildCache(record: StudentRecord): SessionCache {
    return buildCacheFromRecord(record);
  }

  /**
   * Get all students for a release
   *
   * @param release - Release identifier
   * @returns Array of student records
   */
  async getStudentsByRelease(release: ReleaseId): Promise<StudentRecord[]> {
    try {
      return await this.adapter.getStudentsByRelease(release);
    } catch (err) {
      logError('Failed to get students by release', err as Error);
      throw err;
    }
  }

  /**
   * Load (and persist) the student record for a session and refresh the
   * sessionStorage cache. Falls back to an empty cache on any IndexedDB error.
   *
   * Used on login to rebuild the R/A/G cache from IndexedDB.
   *
   * @param session - Current session data
   */
  async refreshCacheOnLogin(session: SessionData): Promise<void> {
    try {
      // Creates the record if new; an update with no change otherwise
      const record = await this.updateStudentRecord(session, (current) => current);
      setJSON(STORAGE_KEYS.CACHE, this.buildCache(record));
      info(`Cache built from IndexedDB for ${session.serviceId}`);
    } catch {
      info('Failed to load from IndexedDB, initializing empty cache');
      setJSON(STORAGE_KEYS.CACHE, {
        totals: { total: 0, answered: 0, correct: 0 },
        pages: {},
      });
    }
  }

  /**
   * Clear all data from IndexedDB
   */
  async clearAll(): Promise<void> {
    try {
      await this.adapter.clearAll();
      info('Cleared all data from IndexedDB');
    } catch (err) {
      logError('Failed to clear all data', err as Error);
      throw err;
    }
  }
}

// ============================================================================
// SINGLETON PATTERN
// ============================================================================

let storageServiceInstance: StorageService | null = null;
let currentServiceDbName: string | null = null;

/**
 * Get singleton storage service instance
 *
 * @param dbName - IndexedDB database name (optional, uses existing instance if available)
 */
export function getStorageService(dbName?: string): StorageService {
  // If instance exists and no dbName specified, return existing
  if (storageServiceInstance && !dbName) {
    return storageServiceInstance;
  }

  // If dbName specified and different, warn but return existing (don't break app)
  if (storageServiceInstance && dbName && currentServiceDbName !== dbName) {
    warn(
      `Storage service already initialized with dbName="${currentServiceDbName}", ignoring new dbName="${dbName}"`,
    );
    return storageServiceInstance;
  }

  // Create new instance if none exists
  if (!storageServiceInstance) {
    if (!dbName) {
      throw new Error('FATAL: dbName is required for first getStorageService() call');
    }
    storageServiceInstance = new StorageService(dbName);
    currentServiceDbName = dbName;
  }

  return storageServiceInstance;
}

/**
 * Reset singleton (for testing)
 */
export function resetStorageService(): void {
  storageServiceInstance = null;
  currentServiceDbName = null;
}
