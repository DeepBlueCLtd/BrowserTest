# CONTRACTS.md

> **Archived December 2026.** Superseded by
> [Architecture and design](../system/maintainers/design.md). Several statements below were already
> wrong by then; do not rely on them.

## 1. Core Types

```ts
export type ReleaseId  = string;  // e.g. "02-2025"
export type ServiceId  = string;  // e.g. "RN2344"
export type PageId     = string;  // e.g. "gram-1"
export type TableId    = string;  // 16-char hash from structure (e.g. "8e2b4a1c9f3d7b6e")
export type CellKey    = string;  // e.g. "R2C4#f:abc123" (8-char content hash)
```

---

## 2. Enumerations

```ts
export type State = 'unstarted' | 'incomplete' | 'complete';
export type QuestionKind = 'mcq' | 'numeric';
```

---

## 3. Answer Encoding

Use structured objects instead of compact strings for clarity and versioning.

```ts
export interface AnswerRecord {
  answer: string;      // "a" or "12.2"
  success: boolean;    // true = correct
}
```

Example:

```json
{
  "answers": [
    { "answer": "a", "success": true },
    { "answer": "12.2", "success": false }
  ],
  "firstAttempted": "2025-11-11T10:00:00Z",
  "lastAttempted": "2025-11-11T10:03:00Z",
  "state": "incomplete"
}
```

---

## 4. Data Structures

```ts
export interface PageRecord {
  answers: AnswerRecord[];
  firstAttempted?: string;  // ISO
  lastAttempted?: string;   // ISO
  state?: State;            // cached R/A/G
  analysis?: {
    tableId: TableId;
    cells: Record<CellKey, string>;
    firstEdited?: string;
    lastEdited?: string;
  };
}

export interface UserReleaseRecord {
  schema: number;            // version, start = 3
  docId: string;             // document ID or title
  release: ReleaseId;
  serviceId: ServiceId;
  name: string;
  attempted: number;         // derived
  correct: number;           // derived
  updated: string;           // ISO
  pages: Record<PageId, PageRecord>;
}

export interface Session {
  release: ReleaseId;
  serviceId: ServiceId;
  name: string;
  started: string;           // ISO
  expires: number;           // epoch ms
}

export interface SessionCache {
  totals: { answered: number; correct: number };
  pages: Record<PageId, {
    state: State;
    answered: number;
    correct: number;
    last?: string;
  }>;
}
```

---

## 5. Storage Interface

```ts
export interface StorageAdapter {
  init(): Promise<void>;
  getStudent(release: ReleaseId, serviceId: ServiceId): Promise<StudentRecord | null>;
  saveStudent(record: StudentRecord): Promise<void>;
  updateStudent(
    release: ReleaseId,
    serviceId: ServiceId,
    mutate: (current: StudentRecord | null) => StudentRecord,
  ): Promise<StudentRecord>;
  getStudentsByRelease(release: ReleaseId): Promise<StudentRecord[]>;
  clearAll(): Promise<void>;
}
```

- `src/services/storage/indexeddb.ts` implements it over IndexedDB.
- Every change to an existing record goes through `updateStudent`: one readwrite transaction
  that reads, changes and writes the record. IndexedDB runs overlapping readwrite transactions
  one at a time, across tabs too, so two saves in flight cannot overwrite each other.
  `saveStudent` writes a whole record as given and is only for creating one or restoring a
  backup.

---

## 6. Events

All are `CustomEvent<T>` with `bubbles: true`, `composed: true`.

| Event | Payload |
|--------|----------|
| `qd:login` | `{ name: string; serviceId: ServiceId; release: ReleaseId }` |
| `qd:logout` | `{}` |
| `qd:answer-saved` | `{ pageId: PageId; answers: AnswerRecord[]; state: State }` |
| `qd:status-changed` | `{ pageId: PageId; state: State }` |
| `qd:analysis-cell-change` | `{ cell: CellKey; value: string }` |
| `qd:unlock` | `{ enabled: true }` |
| `qd:lock` | `{ enabled: false }` |
| `qd:show-all-responses` | `{ pageId: PageId; enabled: boolean }` |
| `qd:erase` | `{}` |
| `qd:error` | `{ code: string; message: string }` |

---

## 7. Constants and Keys

```ts
export const LOCAL_PREFIX      = 'qd/';
export const SESSION_KEY       = 'qd/session';
export const STATE_KEY         = 'qd/state';
export const SCHEMA_VER        = 3;
export const SESSION_TIMEOUT_MS = 10 * 60 * 1000;  // 10 minutes (SRD 013 SEC-09)
```

---

## 8. Validation Rules

- Zero or one quiz table (`table.qd-quiz`) per page.
- Zero or one analysis table (`table.qd-analysis`) per page.
- A page may contain both a quiz table and an analysis table.
- MCQ lists use `<ol>` and are **1-indexed**.
- Numeric tolerance: single number (float), blank = zero.
- Editable analysis cells = `<td>` without inline `background-color`.
- `#qd-status` element required per quiz page.
- Violations trigger visible author error banner at runtime.
