/**
 * DOM helper utilities
 *
 * Provides type-safe DOM query and manipulation helpers, eliminating
 * repetitive querySelector patterns. Saves ~80 lines of duplicated code.
 *
 * All functions use textContent instead of innerHTML to prevent XSS vulnerabilities.
 */

/**
 * Get all rows from a table body
 *
 * @param table - Table element
 * @returns Array of table row elements
 *
 * @example
 * ```typescript
 * const table = document.querySelector('table.qd-quiz');
 * if (table instanceof HTMLTableElement) {
 *   const rows = getTableRows(table);
 *   console.log(`Table has ${rows.length} rows`);
 * }
 * ```
 */
export function getTableRows(table: HTMLTableElement): HTMLTableRowElement[] {
  const tbody = table.querySelector('tbody');
  if (!tbody) {
    return [];
  }
  return Array.from(tbody.querySelectorAll('tr'));
}

/**
 * Get all cells from a table row
 *
 * @param row - Table row element
 * @returns Array of table cell elements
 *
 * @example
 * ```typescript
 * const row = table.querySelector('tr');
 * if (row instanceof HTMLTableRowElement) {
 *   const cells = getRowCells(row);
 *   console.log(`Row has ${cells.length} cells`);
 * }
 * ```
 */
export function getRowCells(row: HTMLTableRowElement): HTMLTableCellElement[] {
  return Array.from(row.cells);
}

/**
 * Get trimmed text content from an element
 *
 * Returns empty string if element is null or has no text content.
 *
 * @param element - Element to get text from
 * @returns Trimmed text content
 *
 * @example
 * ```typescript
 * const cell = row.cells[0];
 * const text = getTextContent(cell);
 * console.log('Cell text:', text);
 * ```
 */
export function getTextContent(element: Element | null): string {
  if (!element) {
    return '';
  }
  return element.textContent?.trim() || '';
}

/**
 * Create an element with optional text and class name (XSS-safe)
 *
 * Uses textContent instead of innerHTML for XSS protection.
 *
 * @param tag - HTML tag name
 * @param text - Optional text content
 * @param className - Optional class name
 * @returns Created element
 *
 * @example
 * ```typescript
 * const div = createElement('div', 'Hello, World!', 'greeting');
 * document.body.appendChild(div);
 * ```
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
  className?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);

  if (text !== undefined) {
    element.textContent = text;
  }

  if (className !== undefined) {
    element.className = className;
  }

  return element;
}

/**
 * Add one or more classes to an element
 *
 * @param element - Element to modify
 * @param classNames - Class names to add
 */
export function addClass(element: Element, ...classNames: string[]): void {
  element.classList.add(...classNames);
}

/**
 * Remove one or more classes from an element
 *
 * @param element - Element to modify
 * @param classNames - Class names to remove
 */
export function removeClass(element: Element, ...classNames: string[]): void {
  element.classList.remove(...classNames);
}

/**
 * Escape a string for safe interpolation into an HTML fragment.
 *
 * Use this whenever user-supplied text (student names, service IDs) is
 * placed into markup that is later rendered with `unsafeHTML` or `innerHTML`.
 *
 * @param value - Raw text
 * @returns Text with `& < > " '` replaced by HTML entities
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
