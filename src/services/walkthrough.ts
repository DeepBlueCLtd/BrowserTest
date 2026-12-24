/**
 * Results of the introductory walkthrough (spec 014): what is stored on the
 * student's record, and how the instructor's scores and CSV describe it.
 */

import type { StudentRecord, WalkthroughMark, WalkthroughPhase } from '../types/contracts.js';

/** Both phases, in order, as the instructor sees them named. */
export const WALKTHROUGH_PHASES: readonly (readonly [WalkthroughPhase, string])[] = [
  ['login', 'Before login'],
  ['course', 'After login'],
];

/**
 * Store a result on a student's record. The latest replaces an earlier one,
 * except that a completed walkthrough stays completed.
 */
export function recordWalkthrough(
  record: StudentRecord,
  phase: WalkthroughPhase,
  mark: WalkthroughMark,
): StudentRecord {
  if (record.walkthrough?.[phase]?.outcome === 'completed') {
    return record;
  }
  return { ...record, walkthrough: { ...record.walkthrough, [phase]: mark } };
}

/** A result in words, e.g. "Closed at 2 of 4". A dash means no choice was made. */
export function walkthroughText(mark: WalkthroughMark | undefined): string {
  switch (mark?.outcome) {
    case 'completed':
      return 'Completed';
    case 'skipped':
      return 'Skipped';
    case 'closed':
      return `Closed at ${mark.step} of ${mark.steps}`;
    default:
      return '–';
  }
}
