/**
 * Analysis cell persistence.
 *
 * Handles cell edit → debounce → IndexedDB save → cache update → event for
 * analysis tables. Extracted from `analysis-table.ts`; the record-mutation
 * logic now lives in `storage-service.updateRecordWithAnalysis`.
 */

import type { SessionData, CellKey } from '../types/contracts.js';
import { STORAGE_KEYS } from '../types/contracts.js';
import type { AnalysisTableMetadata } from './analysis-table.js';
import { getStorageService } from '../services/storage-service.js';
import { getJSON } from '../utils/storage-helpers.js';
import { getTextContent } from '../utils/dom-helpers.js';
import { persistAndNotify } from './persist-and-notify.js';
import { info, error as logError } from '../utils/logger.js';

/**
 * Handle a cell edit (debounced save).
 *
 * @param metadata - Table metadata
 * @param cell - Edited cell element
 * @param cellKey - Cell key
 */
export function handleCellEdit(
  metadata: AnalysisTableMetadata,
  cell: HTMLTableCellElement,
  cellKey: CellKey,
): void {
  const { debouncer, pageId } = metadata;

  if (!debouncer || !pageId) {
    return;
  }

  const content = getTextContent(cell);
  const label = cellLabel(cell);

  // Debounce the save (500ms - longer than quiz for thoughtful editing)
  debouncer.debounce(
    `save-cell-${cellKey}`,
    () => {
      void saveCellData(metadata, cellKey, content, label);
    },
    500,
  );
}

/**
 * Row label of an analysis cell, from the element that names it for screen
 * readers (set by analysis-table.ts), without a trailing colon. Stored with
 * the entry so exports can say which row it belongs to (SRD 013 ANA-03).
 *
 * @param cell - Editable analysis cell
 * @returns The label, or undefined when the row has none
 */
export function cellLabel(cell: HTMLTableCellElement): string | undefined {
  const labelId = cell.getAttribute('aria-labelledby');
  const text = labelId ? document.getElementById(labelId)?.textContent : undefined;
  const label = text?.replace(/\s+/g, ' ').trim().replace(/:$/, '').trim();
  return label || undefined;
}

/**
 * Save cell data to storage (sessionStorage cache + IndexedDB).
 *
 * @param metadata - Table metadata
 * @param cellKey - Cell key
 * @param content - Cell content
 */
export async function saveCellData(
  metadata: AnalysisTableMetadata,
  cellKey: CellKey,
  content: string,
  label?: string,
): Promise<void> {
  const { pageId, parsed } = metadata;

  if (!pageId) {
    return;
  }

  // Get session
  const session = getJSON<SessionData>(STORAGE_KEYS.SESSION);
  if (!session) {
    logError('No active session found');
    return;
  }

  // Apply the cell edit to the stored record, then refresh and notify
  const storageService = getStorageService();
  await persistAndNotify(
    session,
    (record) =>
      storageService.updateRecordWithAnalysis(record, pageId, parsed.tableId, cellKey, content, {
        totalCells: parsed.editableCells.length,
        label,
      }),
    {
      events: () => [
        {
          name: 'qd:analysis-saved',
          detail: { pageId, tableId: parsed.tableId, cellKey, content },
        },
      ],
    },
  );

  info(`Analysis cell saved for ${cellKey} on page ${pageId}`);
}
