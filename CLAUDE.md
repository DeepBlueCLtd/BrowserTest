# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BrowserTest (internally "Sonar Quiz System") is an offline-first interactive quiz and analysis platform that progressively enhances DITA-published HTML training materials. The system operates entirely from `file://` URLs with no network dependencies, targeting air-gapped training environments.

**Current Phase**: All eight delivery phases and specs 001–012 are complete (June 2026). The project was dormant until the September 2026 consolidation; see `docs/PROJECT_STATE.md` for the audit and `docs/MAINTAINERS.md` for the maintainer guide.

## Core Architecture

### Progressive Enhancement Pattern
The system enhances existing DITA HTML without modification through DOM upgrades:
- Detect tables with specific classes (`qd-quiz`, `qd-analysis`)
- Upgrade in-place with interactive controls
- Inject Lit 3 custom elements for UI overlays (`<qd-login>`, `<qd-status>`, `<qd-instructor>`)
- Graceful degradation if JavaScript disabled

### Data Flow
```
User Input → DOM Handler → Service Layer → Storage Adapter
                ↓                              ↓
          Visual Update             IndexedDB/SessionStorage
```

**Storage Strategy**:
- **IndexedDB**: Primary persistence with composite keys `qd/{release}/u{serviceId}`
  - Database name: `BrowserTest` (defined in `src/services/storage/indexeddb.ts`)
  - Object stores: `students`, `auditLog` (DB version 5, see `src/services/storage/idb-connection.ts`; `students` has no indexes, reads scan it)
- **sessionStorage**: Active session + R/A/G cache (expires after 10 min idle; SRD 013)
- **No network**: All data remains local, no telemetry/CDN/remote config

### Component Layers
1. **DOM Enhancement** (`src/enhancers/`): Detect and upgrade DITA tables
2. **Service Layer** (`src/services/`): Business logic, state management, event coordination
3. **Component Layer** (`src/components/`): Lit 3 Web Components with Shadow DOM
4. **Storage Layer** (`src/services/storage/`): IndexedDB adapter with atomic transactions

### Component Architecture

#### **Login Component** (`<qd-login>`)
Compact login interface with modal for instructor access:
- **Default View**: Student login form (serviceId + name fields, Login + Instructor buttons)
- **Instructor Modal**: Password entry popup (opens on "Instructor" button click)
- **Release ID Extraction**: **CRITICAL** - Release ID comes from `.wh_publication_title .title` element in the document DOM, NOT from any form input
  - DOM selector: `document.querySelector('.wh_publication_title .title')`
  - Example HTML structure required:
    ```html
    <div class="wh_publication_title">
      <span class="title">TRV Connectors Autumn 2025</span>
    </div>
    ```
  - If missing, login will fail with error: "Release not found (missing .wh_publication_title .title element)"
- **Behavior**:
  - Student login: Validates, creates session, shows student status panel
  - Instructor login: Opens modal, validates password (SHA-256 + rate limiting), shows instructor status panel
- Integrates with SessionService and instructor password verification
- Emits `qd:login` event on successful authentication

#### **Status Panels** (Conditional Rendering)
After successful login, ONE of these panels is displayed:

**Student Status Panel** (`<qd-student-status>`):
- Quiz progress display: "12 of 40 answered · 9 correct" ("of 40" only when `#qd-question-total` is stamped), with an R/A/G dot that turns green only when the known total is all correct (SRD 013 SCO-02/03)
- Logout button
- Updates in real-time via session cache

**Instructor Status Panel** (`<qd-instructor-status>`):
Consolidated control center with:
- **Toggle**: Show/hide student answers on current page
  - For quiz tables: Inserts `<div>` after each question's input control
  - Shows list of students (name + last 4 digits of serviceId)
  - Each student entry shows: answer + shortened timestamp
  - Red/green color coding for incorrect/correct answers
  - For analysis tables: Shows student entries in comparison format
- **Button**: "View All Scores" → Opens `<qd-scores-modal>`
- **Button**: "Export to CSV" → Downloads detailed answer data
- **Buttons**: "Save backup" / "Restore backup" → Saves the release's student records to a JSON file on disk, and loads one back (`src/services/backup-file.ts`). Restore asks for the instructor password and only writes records newer in the file than in the browser. This is the only copy that survives clearing browser data
- **Button**: "Erase All Data" → Clears IndexedDB (students, audit log) and all `qd/*` sessionStorage keys (typed confirmation required)
- **Button**: "Logout"

#### **Scores Modal** (`<qd-scores-modal>`)
Modal overlay (Esc to close) showing:
- Student list with Answered ("of N" when the total is known), Correct with "% of answered", and Right first time; per-question badges show "(n tries)" (SRD 013 SCO-04)
- Per-student expandable breakdown showing per-page answers
- Close button

#### **Table Enhancement**
**Quiz Tables** (`qd-quiz` class):
- **SECURITY**: Immediately extract and remove answer column from DOM on load
- Correct answers stored in memory only (defeats inspect-element after load; the published HTML holds them `qd1:`-encoded, see Constitution VIII)
- Render MCQ radio buttons or numeric input fields
- Submit answers, validate against in-memory answers
- Save to IndexedDB via storage adapter
- If instructor mode active: Show student answers after each question

**Analysis Tables** (`qd-analysis` class):
- Make cells with class="interactive" editable (contenteditable)
- Auto-save to IndexedDB with debouncing
- If instructor mode active: Show student entries

#### **Home Page Badges**
- R/A/G badges injected into navigation links (class `quizPageBtn`)
- Real-time updates from session cache
- Listen to `qd:answer-saved` events for immediate refresh

## Status Updates

Send a ping at key milestones (or at least every 30 minutes) without asking:

```bash
scripts/notify.sh "short status message"
```

It is allowed in `.claude/settings.json`, so it runs without a prompt in local and
single-repo cloud sessions. Send brief status lines only: the topic is public, so no code,
file contents, secrets, answer keys or personal data. Don't call `curl` to ntfy directly.

## Development Commands

```bash
# Development
npm run dev              # Start dev server with HMR
npm run storybook       # Component development in isolation

# Testing (TDD mandatory)
npm test                # Run all tests
npm run test:unit       # Vitest unit tests
npm run test:integration # DOM upgrade integration tests
npm run test:e2e        # Playwright E2E tests (auto-starts/stops Storybook)

# Coverage & Gap Analysis
npm run test:coverage   # Unit tests with v8 coverage report
npm run test:coverage:all # Unit + integration coverage (separate reports)
npm run test:gaps       # Structural gap analysis (files without tests)
npm run analyze:e2e-gaps # E2E feature coverage report (docs/test-coverage-report.md)

# Building
npm run build           # Production build (IIFE + ESM)
npm run build:dita      # Build (storage obfuscated) + copy bundle to DITA directories; commit dita/template/resources/sonar-quiz.iife.js (CI: check:template-script)
npm run build:dita:plain # Same, with plain storage (development and plain-mode E2E)
npm run check:answer-leak -- dita-demo # Fail on plaintext answers in the published demo (CI)
npm run check:stale-pages -- dita-demo # Fail on pages left over from an earlier publish (CI)
npm run lint            # TypeScript + ESLint checks
npm run format:check    # Prettier formatting verification

# Size verification
npm run size-check      # Verify bundle ≤100KB min+gzip
```

## GitHub Pages Deployment

### Deployment Method
**Branch-based**: Both workflows push to `gh-pages` branch, GitHub Pages serves from there.

### Production (Main Branch)
Live at: `https://DeepBlueCLtd.github.io/BrowserTest/main/` (the site root is a landing page linking it and the PR preview index)
- Deploys demo files to `main/` folder in `gh-pages` branch, replacing `main/` only; nothing else on the branch is touched
- Auto-deploys on every push to `main`
- Workflow: `.github/workflows/pages.yml`
- Content: DITA demo (`dita-demo/`) + dist/ bundle + walkthrough slides

### PR Preview Deployments
Each PR automatically gets a preview deployment, **kept after the PR closes**:
- **Index**: `https://DeepBlueCLtd.github.io/BrowserTest/previews/` lists every published preview, most recently published first, with its state (open/merged/closed)
- **DITA WebHelp**: `https://DeepBlueCLtd.github.io/BrowserTest/previews/pr-{number}/`
- **Storybook**: `https://DeepBlueCLtd.github.io/BrowserTest/previews/pr-{number}/storybook/`
- **Auto-posted**: PR comment includes live preview links
- **On close**: the preview stays, minus its Storybook (~6 MB, the same framework code in every PR); the index records it as merged or closed
- **Build policy**: Requires successful compilation, ignores test failures
- **Workflow**: `.github/workflows/pr-preview.yml`; the index is written by `scripts/preview-index.js` from `previews/previews.json`
- Content: DITA output + Storybook static build + walkthrough
- Both workflows share the `gh-pages-deploy` concurrency group, so only one writes to `gh-pages` at a time
- Size: an open preview is ~14 MB and a closed one ~8 MB; GitHub Pages sites are capped at 1 GB, so old previews will eventually need pruning by hand (delete `previews/pr-N/` and its entry in `previews.json`)

**Prerequisites**:
- GitHub Pages enabled with "Deploy from a branch" → `gh-pages` branch (Settings → Pages)
- Workflow permissions: "Read and write" (Settings → Actions → General → Workflow permissions)
- `dita-demo/` directory populated (the Oxygen scenario publishes straight into it)

**DITA Demo Sync**:
- `dita-demo/` is version-controlled and deployed by CI
- Publish with the BrowserTest Quiz scenario in `dita/dita/browsertest-quiz.xpr`: it writes straight into `dita-demo/`, no npm step
- Commit updated `dita-demo/` before pushing PR for preview deployment

**Path structure on gh-pages branch**:
```
gh-pages/
├── index.html               # Landing page
├── main/                    # Production demo (main branch)
│   ├── index.html
│   ├── dist/
│   └── walkthrough/
└── previews/
    ├── index.html           # PR preview index, newest first
    ├── previews.json        # Record of every preview published
    ├── pr-123/              # PR #123 preview (kept after close)
    │   ├── index.html       # DITA output (from dita-demo/)
    │   ├── storybook/       # Storybook static build (removed on close)
    │   └── walkthrough/
    └── ...
```

## Demo & Manual Testing

`dita-demo/` is the **only** published copy of the sample publication: a real Oxygen
WebHelp publish of `dita/dita/`. Do not add hand-built mock pages beside it; the
hand-built `demo/` mock pages were removed (Dec 2026): no test, CI job or deploy used them.
It is used by:
- the Playwright E2E specs under `tests/e2e/` (over `file://`)
- `pages.yml` (production at `main/`) and `pr-preview.yml` (PR previews)
- `scripts/capture-walkthrough.mjs` (the `docs/walkthrough/` screenshots)

### Quick Test Workflow
```bash
# 1. Put the current bundle into dita-demo/ (that copy is git-ignored)
npm run build:dita:plain

# 2. Test via file:// protocol (recommended for offline testing)
open dita-demo/index.html

# 3. Or serve via HTTP
python3 -m http.server 8000
# Visit: http://localhost:8000/dita-demo/index.html
```

The demo instructor password is `pwd`. Debug logging is off by default and can be switched on at runtime with `setDebugMode(true)` from `src/utils/logger.ts` (exported on `window.SonarQuiz`).

## Definition of Done

**CRITICAL**: Before marking ANY task as complete, ALL of the following must pass with ZERO errors:

```bash
# 1. TypeScript type checking (MUST pass)
npm run typecheck

# 2. Linter (zero errors required, warnings acceptable with justification)
npm run lint

# 3. Unit tests (all must pass, zero failures)
npm run test:unit

# 4. Integration tests (if applicable to the task)
npm run test:integration

# 5. Format check (code must be properly formatted)
npm run format:check

# 6. Build (final verification before commit)
npm run build
```

**No Exceptions**:
- If ANY check fails, the task is NOT complete
- Fix all errors before committing
- Do not skip tests to achieve project goals (Constitution III)
- All code must be properly typed (no `any` without eslint-disable comment)
- All event handlers must use arrow functions or explicit `.bind()` to avoid unbound method errors

**Post-Implementation Checklist**:
- [ ] All tests passing (green)
- [ ] Linter clean (zero errors)
- [ ] Build successful
- [ ] Bundle size within limits (≤100KB gzipped)
- [ ] Code committed with descriptive message

## Critical Constraints (Constitution)

### I. Offline-First Architecture
- MUST work completely offline from `file://` URLs
- No network dependencies, telemetry, CDN, or remote config
- All features functional on air-gapped systems

### II. Progressive Enhancement
- MUST enhance existing DITA HTML without breaking original functionality
- Zero impact to author workflow
- Graceful degradation without JavaScript

### III. Test-Driven Development
- TDD is MANDATORY: Tests → Review → Red → Green → Refactor
- Exit gates require: unit tests, integration tests, visual regression, E2E
- No skipping tests to achieve project goals

### IV. Phase-Gated Delivery
- 8-phase delivery with explicit exit criteria
- No phase starts until previous gate satisfied
- Each phase delivers independently testable value

### V. Performance Constraints
- Bundle: ≤100KB min+gzip IIFE (raised from 40KB by SRD 013 NFR-01: content runs from local disk; the ceiling remains to catch an accidentally bundled dependency)
- Operations: <200ms save, <2s page load (50 questions)
- Shadow DOM for isolation, no global CSS pollution

### VI. Data Isolation & Privacy
- Composite keys: `qd/{release}/u{serviceId}`
- 10-minute idle session timeout (SRD 013 SEC-09: students share one machine)
- Complete data erasure capability for cohort reset

### VII. Zero Configuration Deployment
- Single `<script defer src="sonar-quiz.iife.js"></script>` tag in DITA template (no attributes required)
- Auto-init on DOMContentLoaded (always runs when script loads)
- Configuration via hidden `<span>` elements injected by DITA/Oxygen transform:
  - `#qd-status-container`: CSS selector for status panel (default: `.wh_top_menu_and_indexterms_link`)
  - `#qd-title-selector`: CSS selector for publication title/Release ID (default: `.wh_publication_title .title`)
  - `#qd-db-name`: IndexedDB database name (**REQUIRED** - no default, throws error if missing/empty)
  - `#qd-instructor-hash`: SHA-256 hash of instructor password, 12 or 64 hex characters (optional)
  - `#qd-answer-key`: key for answers encoded at publish time (13 capital letters; emitted by `customHeader.xsl`)
  - `#qd-question-total`: publication question total, counted during the publish by `quizQuestionTotal.xsl` (empty if the map is unavailable; `qd-question-total` scenario parameter overrides)
- Debug logging controlled by `setDebugMode()` in `src/utils/logger.ts` (off by default; no `data-qd-debug` attribute is read)
- No setup, no manual config, no network dependencies

**Example HTML Structure** (injected by DITA/Oxygen transform):
```html
<body>
  <!-- Configuration spans (hidden, injected by Oxygen XSL transform) -->
  <span id="qd-status-container" style="display:none;">.wh_top_menu_and_indexterms_link</span>
  <span id="qd-title-selector" style="display:none;">.wh_publication_title .title</span>
  <span id="qd-db-name" style="display:none;">BrowserTestDB</span>
  <span id="qd-instructor-hash" style="display:none;">5e884898da28...</span>

  <!-- Page content -->
  <div id="page-content">
    <nav class="wh_top_menu_and_indexterms_link">
      <div class="wh_publication_title">
        <span class="title">TRV Connectors Autumn 2025</span>
      </div>
    </nav>
    <!-- ... rest of content ... -->
  </div>

  <!-- Script tag (no attributes required) -->
  <script defer src="sonar-quiz.iife.js"></script>
</body>
```

### VIII. Answer Security
- **CRITICAL**: Quiz answers MUST be removed from DOM immediately on component load
- Correct answers extracted, stored in memory (JavaScript closure), never exposed in DOM
- Removal from the DOM defeats DevTools "inspect element" after load. It does **not** protect
  the published file: view-source, a text editor or a search index read the HTML as published.
- So answers are **encoded at publish time** (SRD 013 WP3): `dita/template/xslt/inc/quizAnswerEncoding.xsl`
  writes each Answer cell, and each numeric tolerance, as `qd1:` + a keyed letter substitution;
  the runtime decodes with `#qd-answer-key` (`src/services/answer-encoding.ts`). This is
  obfuscation (the key is in the page): it stops answers being read at a glance, nothing more.
- Full-text search is removed from the template, because its result snippets showed answers.
- Implementation order: Parse (decoding if encoded) → Store in memory → Remove from DOM → Render controls
- Validation performed against in-memory answers only

## Frozen Contracts (src/types/contracts.ts)

**DO NOT MODIFY** without version bump and migration strategy.

### Key Types
```typescript
// Identity
type ReleaseId = string;      // "MM-YYYY"
type ServiceId = string;      // e.g. "RN2344"
type PageId = string;         // e.g. "gram-1"
type TableId = string;        // 16-char hash from structure
type CellKey = string;        // "R{row}C{col}#f:{hash}" (8-char content hash)

// States
type CompletionState = 'unstarted' | 'incomplete' | 'complete';
type QuestionKind = 'mcq' | 'numeric';

// Core entities
interface AnswerRecord {
  answer: string;     // User's answer
  success: boolean;   // Correctness
  timestamp: string;  // ISO 8601 (MANDATORY)
  attempts?: number;  // v3: committed answers (MCQ choice, numeric on blur); absent before v3
  firstSuccess?: boolean; // v3: whether the first committed answer was right
}

interface StudentRecord {
  schema: number;
  serviceId: ServiceId;
  name: string;
  release: ReleaseId;
  attempted: number;
  correct: number;
  pages: Record<PageId, PageData>;
}
```

## Author Constraints

Content authors must follow these rules (runtime validation enforces):

### Quiz Tables
- Exactly 3 columns: Question | Answer | Detail
- Class: `qd-quiz`
- MCQ: Use `<ol>` lists (1-indexed, first option = 1)
- Numeric: Tolerance in third column
- **Maximum ONE** quiz table per page

### Analysis Tables
- Class: `qd-analysis`
- Cells WITH class="interactive" = editable (in interactive mode)
- Cells WITHOUT 'interactive' class = read-only (always)
- **Maximum ONE** analysis table per page

### Home Page
- Status panel: Auto-injected as last child of configured navbar container
  - Default: `.wh_top_menu_and_indexterms_link` (Oxygen WebHelp)
  - Configure via hidden `<span id="qd-status-container">selector</span>` element
  - **Not logged in**: Shows login form within status panel
  - **Logged in**: Shows quiz progress (R/A/G state, counts, percentage)
  - **Logout**: Button at bottom-right clears sessionStorage and shows login form
- Navigation links: Add class `quizPageBtn` for R/A/G badges
- Publication title: Must have element matching selector in `<span id="qd-title-selector">` (default: `.wh_publication_title .title`) for Release ID extraction

## Data Model Key Points

### State Calculation
```
unstarted → No answers provided
incomplete → Some answered OR any incorrect
complete → All answered AND all correct
```

### Session Management
- SessionData stored in sessionStorage with serviceId/release duplicated for quick access
- SessionCache rebuilt from IndexedDB on login
- Auto-logout after 10 minutes inactivity, with a notice on the login form

### TableId Generation
Format: 16-character hash derived from table structure
- Based on: `{rows}x{cols}:{className}`
- Example: "8e2b4a1c9f3d7b6e"
- Used to uniquely identify analysis tables

### Cell Keys for Analysis
Format: `R{row}C{col}#f:{hash}`
- Hash: 8-character hash from normalized content (whitespace collapsed)
- Unique identifier for analysis table cells
- Example: "R2C4#f:abc123de"

## Testing Requirements

### TDD Workflow
1. Write test(s) covering new functionality
2. Review tests for correctness
3. Confirm tests FAIL (red)
4. Implement minimal code to pass (green)
5. Refactor while keeping tests green
6. **Before committing**: Run `npm run format:check` and `npm run lint` to verify code quality

### Definition of Done (Pre-Commit Checklist)
Before committing any code changes, ALL of the following MUST pass:

1. ✅ **Type checking passes**: `npm run typecheck` (fast TypeScript type checking)
2. ✅ **Tests pass**: `npm run test:unit` (and `npm run test:integration` if applicable)
3. ✅ **Linting passes**: `npm run lint` (fix with `npm run lint:fix` if needed)
4. ✅ **Formatting passes**: `npm run format:check` (fix with `npm run format` if needed)
5. ✅ **Build succeeds**: `npm run build` (if modifying source files)
6. ✅ **Bundle size**: Under 100KB min+gzip (verify with `npm run size-check` if needed)

**Rationale**: CI will fail if any of these checks fail. Running them locally before committing prevents failed CI builds and reduces feedback cycles.

### Phase Exit Gates
- **Phase 0**: Contracts published, Storybook renders, CI green
- **Phase 1**: Storybook interactions pass, parsing unit tests
- **Phase 2**: Storybook renders all components, cell mapping tests
- **Phase 3**: A11y checks pass, event emission verified
- **Phase 4**: Session switch tests, expiry unit tests
- **Phase 5**: E2E file:// saves/reloads, CSV validation
- **Phase 6**: Perf/a11y green, bundle budget met (40KB at the time; now ≤100KB, SRD 013 NFR-01)

### E2E Testing Configuration
E2E tests run via Playwright against Storybook stories at `http://localhost:6006`.

**Key Configuration** (`playwright.config.ts`):
- **Auto-start/stop**: Playwright automatically starts Storybook before tests and kills it on completion
- **Storybook startup timeout**: 12 seconds (Storybook reliably starts within 10s)
- **Test timeout**: 2 seconds max per test (local SPA, no network delays)
- **Action/navigation timeout**: 2 seconds max (clicks, fills, page.goto)
- **Expect timeout**: 2 seconds max for assertions
- **Reuse existing server**: If Storybook already running locally, tests will use it instead of starting new instance

**Usage**:
```bash
npm run test:e2e        # Just run tests - Storybook auto-managed
npm run test:e2e:headed # Run with visible browser
npm run test:e2e:debug  # Debug mode with Playwright Inspector
```

**No manual Storybook management required** - the test runner handles lifecycle automatically.

## Event System

Custom events use `qd:` namespace:
- `qd:login` - User logged in
- `qd:logout` - User logged out
- `qd:answer-saved` - Answer persisted
- `qd:state-changed` - Page completion state updated
- `qd:instructor-unlock` - Instructor mode activated
- `qd:data-cleared` - All data erased

## Browser Support

**Target**: Chrome/Edge ≥96, Firefox ≥102
**File Protocol**: Must work from `file://` URLs (no dynamic imports in IIFE)
**CSP**: Avoid `eval`, work with default Oxygen output
**Accessibility**: WCAG 2.1 Level AA required

## Debug Mode

Debug logging is off by default. Switch it on at runtime with `setDebugMode(true)`
(`src/utils/logger.ts`, exported on `window.SonarQuiz`), for example from the DevTools
console: `SonarQuiz.setDebugMode(true)`. It adds console logs only; there is no on-page
diagnostic display, and no `data-qd-debug` attribute is read (see Constitution VII).

## Key Documentation

- **docs/system/**: The published documentation package (maintainers, authors, security reviewers); page list in `docs/system/site.json`, built by `npm run docs:site`, served at `main/docs/`. Update the page that describes any behaviour you change
- **docs/PROJECT_STATE.md**: Consolidation audit (2026-09-05): verification results, design drift, doc audit, restart backlog
- **System_Requirements.md**: Functional requirements, data model, authoring rules
- **Technical_Design.md**: Architecture, packaging, integration patterns
- **ARCHITECTURE_FLOWS.md**: Event flows, login processes, DOM patterns, service interactions
- **Contracts.md**: Frozen types and interfaces
- **docs/MAINTAINERS.md**: Maintainer guide — setup, repo map, where the truth lives, known issues
- **docs/SECURITY.md**: What the project actually does for security, and its limits
- **docs/history/**: Archived design reviews and proposals (historical, not current)
- **specs/001-sonar-quiz-system/**: Feature spec, plan, data model, contracts

## Common Patterns

### Release ID Extraction
**CRITICAL**: The `ReleaseId` is ALWAYS extracted from the DOM, never from user input.

```typescript
// CORRECT: Extract from DOM
const titleElement = document.querySelector('.wh_publication_title .title');
const release = titleElement?.textContent?.trim() || '';

// WRONG: There is NO release input field in forms
// const release = form.elements.release.value; // ❌ DOES NOT EXIST
```

**Required DOM Structure** (added by DITA publishing):
```html
<div class="wh_publication_title">
  <span class="title">TRV Connectors Autumn 2025</span>
</div>
```

**Testing/Storybook**: All stories MUST inject this element into the DOM before rendering login components.

### Storage Key Generation
```typescript
function getStorageKey(release: ReleaseId, serviceId: ServiceId): string {
  return `qd/${release}/u${serviceId}`;
}
```

### Answer Validation
- MCQ: Single letter a-z
- Numeric: Valid number string within tolerance
- Both: Non-empty answer required

### Session Timeout
10 minutes from lastActivity timestamp, checked on every user interaction

## Build Output

- **IIFE**: `dist/sonar-quiz.iife.js` (global `window.SonarQuiz`, auto-init)
- **ESM**: `dist/sonar-quiz.esm.js` (for integrators)
- **Size limit**: ≤100KB min+gzip for IIFE
- **Source maps**: Generated for debugging
- **TypeScript definitions**: For ESM consumers

## Active Technologies
- TypeScript 5.x / JavaScript ES2020+ + Lit 3.0 (Web Components), Vite 5.x (build), Vitest (testing) (001-security-refactor)
- IndexedDB (primary), sessionStorage (active session) (001-security-refactor)
- IndexedDB (primary), sessionStorage (rate limiting state) (004-student-pin-auth)
- N/A (no data model changes) (005-code-reduction)
- TypeScript 5.x / Node.js 18+ + @vitest/coverage-v8 (to install), Vitest 2.x, Playwright 1.x (existing) (006-test-coverage-gaps)
- N/A (development tooling - outputs to coverage/ directory and markdown reports) (006-test-coverage-gaps)
- TypeScript 5.x / ES2020+ + Lit 3.x (existing), Vitest 2.x (existing) (007-lit-component-refactor)
- N/A (no data model changes—internal refactor only) (007-lit-component-refactor)
- TypeScript 5.x / ES2020+ with Lit 3.x + Lit 3.0 (Web Components), existing qd-modal base componen (008-user-guidance-popups)
- N/A (no data persistence - content from DITA config only) (008-user-guidance-popups)
- TypeScript 5.x / ES2020+ with Lit 3.0 (Web Components) + Existing IndexedDBStorageAdapter (`src/services/storage/indexeddb.ts`) (009-encrypt-stored-data)
- IndexedDB (primary) - obfuscation at adapter layer; sessionStorage unchanged (009-encrypt-stored-data)
- CSS3 + TypeScript 5.x (for JS integration) + Existing DITA template CSS (`f13ldman.css`), Lit 3.x components (010-css-answer-hiding)
- N/A (CSS-only feature) (010-css-answer-hiding)
- YAML (GitHub Actions workflows), Bash (scripts) + GitHub Actions (actions/checkout, actions/setup-node, softprops/action-gh-release) (011-release-automation)
- N/A (CI/CD infrastructure only) (011-release-automation)
- TypeScript 5.x / ES2020+ + Lit 3.x (Web Components), Vite 5.x (build), Vitest 2.x (unit/integration), Playwright 1.x (E2E) (012-code-review)
- IndexedDB (primary, via `IndexedDBStorageAdapter`), sessionStorage (active session + R/A/G cache) — no schema changes in this feature (012-code-review)

## Recent Changes
- 001-security-refactor: Added TypeScript 5.x / JavaScript ES2020+ + Lit 3.0 (Web Components), Vite 5.x (build), Vitest (testing)
