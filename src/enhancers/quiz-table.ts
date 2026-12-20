/**
 * Quiz Table Enhancer
 *
 * Implements single-phase progressive enhancement for quiz tables.
 * Replaces the old two-phase (prepare/activate) pattern with a simpler
 * conditional approach based on interactive flag.
 *
 * Features:
 * - Non-interactive mode: Hide answer column for security
 * - Interactive mode: Inject input controls, validation, auto-save
 * - Uses WeakMap for metadata (not DOM attributes)
 * - Debounced auto-save to prevent excessive writes
 * - Event emission for state changes
 */

import type { ParsedQuizTable, PageId, SessionData, SessionCache } from '../types/contracts.js';
import { parseQuizTable } from '../services/quiz-parser.js';
import { readAnswerKey, tableNeedsMissingKey } from '../services/answer-encoding.js';
import { registerPageQuestions } from '../services/session-cache.js';
import { Debouncer } from '../utils/debouncer.js';
import { addClass, removeClass } from '../utils/dom-helpers.js';
import { getJSON, setJSON, INSTRUCTOR_SHOW_ANSWERS_KEY } from '../utils/storage-helpers.js';
import { STORAGE_KEYS } from '../types/contracts.js';
import { isInstructor } from '../utils/session-state.js';
import { info, error as logError } from '../utils/logger.js';
import {
  removeColgroup,
  hideAnswerColumn,
  showAnswerColumn,
  hideDetailColumn,
  setStudentAnswerHeader,
  setLoginNotice,
} from './quiz-table-columns.js';
import { createQuestionInput } from './quiz-input-factory.js';
import {
  handleAnswerInput,
  applyValidationStyling,
  clearValidationFeedback,
  showInputError,
  clearInputError,
} from './quiz-answer-persistence.js';
import { ensureId } from '../utils/a11y.js';
import {
  isNumericAnswer,
  hasNonNumericCharacters,
  NUMERIC_INPUT_ERROR,
} from '../utils/validation-helpers.js';
import {
  showStudentAnswersForTable,
  hideStudentAnswersForTable,
} from './quiz-instructor-overlay.js';

/**
 * Enhancement options
 */
export interface EnhanceQuizTableOptions {
  /** Whether to enable interactive controls */
  interactive: boolean;
  /** Current page ID (required for interactive mode) */
  pageId?: PageId;
}

/**
 * Quiz table metadata (stored in WeakMap)
 */
export interface QuizTableMetadata {
  /** Parsed quiz data */
  parsed: ParsedQuizTable;
  /** Enhancement mode */
  interactive: boolean;
  /** Page ID (if interactive) */
  pageId?: PageId;
  /** Row input elements (if interactive) - can be text inputs or select dropdowns */
  inputs?: (HTMLInputElement | HTMLSelectElement)[];
  /** Debouncer for auto-save */
  debouncer?: Debouncer;
  /** Cleanup function for instructor event listeners */
  cleanupInstructorListeners?: () => void;
}

// WeakMap to store table metadata without polluting DOM
const tableMetadata = new WeakMap<HTMLTableElement, QuizTableMetadata>();

/**
 * Enhance a quiz table with single-phase enhancement.
 *
 * Non-interactive mode hides the answer/detail columns; interactive mode
 * (requires `pageId`) injects input controls, validation, and auto-save.
 *
 * @param table - The quiz table element
 * @param options - Enhancement options
 * @returns true if enhancement succeeded, false if errors occurred
 */
export function enhanceQuizTable(
  table: HTMLTableElement,
  options: EnhanceQuizTableOptions,
): boolean {
  // Check if already enhanced
  const existing = tableMetadata.get(table);
  let parsed: ParsedQuizTable;

  if (existing) {
    // If upgrading from non-interactive to interactive, proceed
    if (!existing.interactive && options.interactive) {
      info('Upgrading quiz table from non-interactive to interactive mode');
      // Reuse existing parsed data (answers already extracted before clearing DOM)
      parsed = existing.parsed;
    } else {
      // Already enhanced in same or higher mode, skip
      info('Quiz table already enhanced, skipping');
      return true;
    }
  } else {
    // Encoded answers with no usable key: leave the table as published rather
    // than show garbled answers (SRD 013 ANS-09)
    const answerKey = readAnswerKey();
    if (tableNeedsMissingKey(table, answerKey)) {
      logError(
        'Quiz table has encoded answers but #qd-answer-key is missing or invalid; table not enhanced',
      );
      return false;
    }

    // Parse the table (first enhancement)
    parsed = parseQuizTable(table, answerKey);

    // Check for parsing errors
    if (parsed.errors && parsed.errors.length > 0) {
      logError('Quiz table has validation errors:', parsed.errors);
      // Still continue enhancement to show errors visually
    }
  }

  // Store metadata in WeakMap
  const metadata: QuizTableMetadata = {
    parsed,
    interactive: options.interactive,
    pageId: options.pageId,
  };

  if (options.interactive) {
    // Validate pageId is provided for interactive mode
    if (!options.pageId) {
      logError('Interactive mode requires pageId option');
      return false;
    }

    info(`Preparing interactive enhancement for pageId: ${options.pageId}`);

    // Initialize debouncer for auto-save
    metadata.debouncer = new Debouncer();
    metadata.inputs = [];
  }

  tableMetadata.set(table, metadata);

  // Apply enhancement based on mode
  if (options.interactive) {
    const result = enhanceInteractive(table, metadata);
    if (result) {
      info(`Interactive enhancement succeeded for table with ${parsed.questions.length} questions`);
    } else {
      logError('Interactive enhancement failed');
    }
    return result;
  } else {
    return enhanceNonInteractive(table);
  }
}

/**
 * Enhance table in non-interactive mode
 * - Hide answer column (security: don't show correct answers before login)
 * - Hide detail column (security: don't show MCQ options or tolerances before login)
 *
 * @param table - Quiz table element
 * @returns true if successful
 */
function enhanceNonInteractive(table: HTMLTableElement): boolean {
  // Remove colgroup (auto-size), then hide answer + detail columns for security
  removeColgroup(table);
  hideAnswerColumn(table);
  hideDetailColumn(table);

  // Tell a logged-out student why there is nothing to answer yet (UX-05);
  // the instructor reveal and the interactive upgrade remove it again
  setLoginNotice(table, true);

  addClass(table, 'qd-quiz-non-interactive');
  info('Quiz table enhanced in non-interactive mode');

  return true;
}

/**
 * Enhance table in interactive mode
 * - Inject input controls for each question
 * - Setup validation and auto-save
 * - Load existing answers from storage
 *
 * @param table - Quiz table element
 * @param metadata - Table metadata
 * @returns true if successful
 */
function enhanceInteractive(table: HTMLTableElement, metadata: QuizTableMetadata): boolean {
  const { parsed, pageId, debouncer } = metadata;

  if (!pageId || !debouncer) {
    logError('Interactive mode requires pageId and debouncer');
    return false;
  }

  // Show answer column (remove qd-hidden class from non-interactive mode)
  showAnswerColumn(table);

  // The column now holds the student's input, whatever the author called it
  setStudentAnswerHeader(table);
  setLoginNotice(table, false);

  // Hide detail column in interactive mode
  // - MCQ options are now in the select dropdown
  // - Numeric tolerance is applied automatically
  hideDetailColumn(table);

  // Get session data
  const session = getJSON<SessionData>(STORAGE_KEYS.SESSION);
  if (!session) {
    logError('No active session found');
    return false;
  }

  // Get session cache
  let cache = getJSON<SessionCache>(STORAGE_KEYS.CACHE);
  if (!cache) {
    info('No cache found, creating empty cache');
    cache = {
      totals: { total: 0, answered: 0, correct: 0 },
      pages: {},
    };
  } else {
    info(
      `Cache loaded: ${cache.totals.total} total questions, ${Object.keys(cache.pages).length} pages`,
    );
  }

  // Register page questions (updates total count in cache)
  const totalQuestions = parsed.questions.length;
  cache = registerPageQuestions(cache, pageId, totalQuestions);
  setJSON(STORAGE_KEYS.CACHE, cache);

  const pageCache = cache?.pages[pageId];
  const existingAnswers = pageCache?.answers || [];
  info(
    `Page ${pageId}: ${existingAnswers.length} existing answers, state: ${pageCache?.state || 'none'}`,
  );

  // Get all tbody rows
  const tbody = table.querySelector('tbody');
  if (!tbody) {
    logError('Quiz table has no tbody element');
    return false;
  }

  const rows = Array.from(tbody.querySelectorAll('tr'));
  const inputs: (HTMLInputElement | HTMLSelectElement)[] = [];

  // Inject controls for each question
  parsed.questions.forEach((question, index) => {
    const row = rows[index];
    if (!row) return;

    const cells = Array.from(row.querySelectorAll('td'));
    if (cells.length !== 3) return;

    const questionCell = cells[0];
    const answerCell = cells[1];

    if (!questionCell || !answerCell) return;

    // Get existing answer for this question
    const existingAnswer = existingAnswers[index];
    if (existingAnswer && existingAnswer.answer) {
      info(
        `Q${index + 1}: Pre-filling with "${existingAnswer.answer}" (${existingAnswer.success ? 'correct' : 'incorrect'})`,
      );
    }

    // Create input control based on question type
    const input = createQuestionInput(question, existingAnswer);
    inputs.push(input);

    // Name the control after its question for screen readers (A11Y-01)
    input.setAttribute('aria-labelledby', ensureId(questionCell, 'qd-question'));

    // Clear answer cell styling from any previous user session
    removeClass(answerCell, 'qd-answer-correct', 'qd-answer-incorrect');

    // Clear answer cell and inject input
    answerCell.textContent = '';
    answerCell.appendChild(input);

    // Apply validation styling if answer exists
    if (existingAnswer) {
      applyValidationStyling(answerCell, existingAnswer.success);
    }

    if (input instanceof HTMLSelectElement) {
      wireChoiceCommit(
        input,
        input.value,
        (value) => {
          handleAnswerInput(table, metadata, index, value, true);
        },
        () => clearValidationFeedback(answerCell),
      );
      return;
    }

    // Numeric: only numbers are saved or counted (UX-03). Characters no
    // number can contain are flagged at once; an incomplete number such as
    // "-" is flagged when the field loses focus.
    input.inputMode = 'decimal';
    input.addEventListener('input', () => {
      const value = input.value.trim();
      if (hasNonNumericCharacters(value)) {
        showInputError(answerCell, input, NUMERIC_INPUT_ERROR);
        return;
      }
      clearInputError(answerCell, input);
      if (value === '' || isNumericAnswer(value)) {
        handleAnswerInput(table, metadata, index, input.value);
      }
    });
    input.addEventListener('blur', () => {
      const value = input.value.trim();
      if (value !== '' && !isNumericAnswer(value)) {
        showInputError(answerCell, input, NUMERIC_INPUT_ERROR);
      }
    });
    // Leaving a changed field commits the number as an attempt (SCO-01).
    // Typing saves along the way without counting each keystroke.
    input.addEventListener('change', () => {
      const value = input.value.trim();
      if (isNumericAnswer(value)) {
        handleAnswerInput(table, metadata, index, input.value, true);
      }
    });
  });

  // Store input references
  metadata.inputs = inputs;

  // Setup instructor answer display listeners
  const showAnswersHandler = () => {
    void showStudentAnswersForTable(table, metadata);
  };
  const hideAnswersHandler = () => {
    hideStudentAnswersForTable(table);
  };

  document.addEventListener('qd:instructor-show-answers', showAnswersHandler);
  document.addEventListener('qd:instructor-hide-answers', hideAnswersHandler);

  // Check if instructor mode with toggle already enabled
  const instructorActive = isInstructor();
  const showAnswers = sessionStorage.getItem(INSTRUCTOR_SHOW_ANSWERS_KEY) === 'true';
  if (instructorActive && showAnswers) {
    void showStudentAnswersForTable(table, metadata);
  }

  // Reset UI state - used on both logout and login (new user)
  const resetUIState = () => {
    // Clear student-specific feedback: colour, marks and input errors
    table.querySelectorAll('tbody tr').forEach((row) => {
      const cell = row.querySelectorAll('td')[1];
      if (!cell) return;
      clearValidationFeedback(cell);
      const control = cell.querySelector<HTMLElement>('select, input');
      if (control) clearInputError(cell, control);
    });

    // Reset input values to default state
    if (metadata.inputs) {
      for (const input of metadata.inputs) {
        if (input instanceof HTMLSelectElement) {
          // Reset select to first option ("Select an answer...")
          input.selectedIndex = 0;
        } else if (input instanceof HTMLInputElement) {
          // Clear text input
          input.value = '';
        }
      }
    }

    // Clear any displayed student answers
    hideStudentAnswersForTable(table);
  };

  // Add logout listener to clear student-specific UI state (FR-001, FR-002)
  const logoutHandler = () => {
    resetUIState();
    // Nobody is logged in now, so prompt again (UX-05)
    setLoginNotice(table, true);
    info('Cleared student UI state from quiz table on logout');
  };

  // Add login listener to reset UI for new user (handles migration retry case)
  const loginHandler = () => {
    resetUIState();
    setLoginNotice(table, false);
    info('Reset quiz table UI on login');
  };

  document.addEventListener('qd:logout', logoutHandler);
  document.addEventListener('qd:login', loginHandler);

  // Store cleanup function in metadata
  metadata.cleanupInstructorListeners = () => {
    document.removeEventListener('qd:instructor-show-answers', showAnswersHandler);
    document.removeEventListener('qd:instructor-hide-answers', hideAnswersHandler);
    document.removeEventListener('qd:logout', logoutHandler);
    document.removeEventListener('qd:login', loginHandler);
  };

  addClass(table, 'qd-quiz-interactive');
  info(`Quiz table enhanced in interactive mode for page ${pageId}`);

  return true;
}
/**
 * Get quiz table metadata
 *
 * @param table - Quiz table element
 * @returns Metadata if table has been enhanced, undefined otherwise
 */
export function getQuizTableMetadata(table: HTMLTableElement): QuizTableMetadata | undefined {
  return tableMetadata.get(table);
}

/**
 * Check if table is enhanced
 *
 * @param table - Quiz table element
 * @returns true if table has been enhanced
 */
export function isQuizTableEnhanced(table: HTMLTableElement): boolean {
  return tableMetadata.has(table);
}

/**
 * Reset quiz table to non-interactive mode
 * Called on logout to allow re-enhancement on next login
 *
 * @param table - Quiz table element
 */
export function resetQuizTableToNonInteractive(table: HTMLTableElement): void {
  const metadata = tableMetadata.get(table);
  if (!metadata) return;

  // Update metadata to mark as non-interactive
  metadata.interactive = false;
  metadata.pageId = undefined;
  metadata.inputs = undefined;

  // Cleanup event listeners if they exist
  metadata.cleanupInstructorListeners?.();
  metadata.cleanupInstructorListeners = undefined;

  // Hide answer and detail columns
  hideAnswerColumn(table);
  hideDetailColumn(table);

  // Remove interactive class
  removeClass(table, 'qd-quiz-interactive');

  // Nobody is logged in now. The table's own logout listener, which would
  // show the prompt, was removed above before it could run (UX-05)
  setLoginNotice(table, true);

  info('Quiz table reset to non-interactive mode');
}

/** Keys that never change a closed drop-down's value. */
const NON_CHOOSING_KEYS = new Set(['Enter', 'Tab', 'Escape', 'Shift', 'Control', 'Alt', 'Meta']);

/**
 * Decide when a drop-down choice counts as an attempt (audit F1).
 *
 * A choice picked from the open list commits at once. In Chrome and Edge on
 * Windows and Linux, though, the arrow keys (and typed letters) change a
 * closed drop-down's value and fire `change` at every step, so a keyboard or
 * screen-reader student passes through options on the way to the one they
 * want. Those steps are held, without feedback, and the choice commits when
 * the student presses Enter or leaves the question, as a numeric answer
 * commits when its field is left. Leaving with the committed choice unchanged
 * counts nothing.
 *
 * @param select - The question's drop-down
 * @param committed - The answer already stored for the question, if any
 * @param commit - Commits a choice as an attempt
 * @param onHeld - Called when a keyboard step is held (clears stale feedback)
 */
export function wireChoiceCommit(
  select: HTMLSelectElement,
  committed: string,
  commit: (value: string) => void,
  onHeld: () => void,
): void {
  let lastCommitted = committed;
  let keyStep = false;
  let held = false;

  const commitIfChanged = (): void => {
    held = false;
    if (select.value === lastCommitted || select.value === '') return;
    lastCommitted = select.value;
    commit(select.value);
  };

  select.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      if (held) commitIfChanged();
      return;
    }
    if (NON_CHOOSING_KEYS.has(event.key)) return;
    // The change event this key causes, if any, fires during the key press
    keyStep = true;
    setTimeout(() => {
      keyStep = false;
    }, 0);
  });

  select.addEventListener('change', () => {
    if (keyStep) {
      held = true;
      onHeld();
      return;
    }
    commitIfChanged();
  });

  select.addEventListener('blur', () => {
    if (held) commitIfChanged();
  });
}
