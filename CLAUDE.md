# CLAUDE.md

Guidance for Claude Code (claude.ai/code) in this repository. Keep it short: it is a map, not
the documentation. Details live in `docs/system/` (published), `docs/MAINTAINERS.md`
and the code.

## What this is

BrowserTest (internally "Sonar Quiz System") is an offline quiz and analysis layer that
progressively enhances Oxygen WebHelp (DITA) output. It runs entirely from `file://` on
air-gapped training machines and may be used for real testing, run under supervision.
One script, `sonar-quiz.iife.js`, is loaded by the Oxygen template; authors have Oxygen only
(no npm) and receive the template as a zip.

All delivery phases and specs 001–014 are done. The project is in maintenance; new work starts
as a spec under `specs/` (Spec Kit skills in `.claude/`).

## Architecture in one screen

```
DITA page → enhancers (src/enhancers/) detect tables → services (src/services/) → storage
                ↓                                                ↓
        Lit 3 components in Shadow DOM (src/components/)   IndexedDB + sessionStorage
```

- **Enhancers** upgrade `table.qd-quiz` (answers read, decoded, held in memory, removed from the
  DOM, then controls rendered) and `table.qd-analysis` (`td.interactive` cells become
  editable). Links with class `quizPageBtn` get R/A/G badges.
- **Components**: `<qd-login>` (student login: name, service ID, 4-digit PIN; Instructor
  button), then `<qd-status>` (progress, R/A/G dot) or `<qd-instructor>` (show answers, scores, CSV export,
  backup file save/restore, reset PINs, erase all). Every dialog is built on `<qd-modal>`, a
  native `<dialog>` opened with `showModal()`. `<qd-walkthrough>` (spec 014) is a card, not a dialog: it
  introduces login, then the course, and its result is stored on the student's record.
- **Storage**: IndexedDB database named by `#qd-db-name`, one store `students` (DB version 6,
  `src/services/storage/idb-connection.ts`), key `qd/{release}/u{serviceId}`. Every record
  change is one read-modify-write transaction (`StorageAdapter.updateStudent`). Stored answers
  are encoded `qs1:`. sessionStorage holds the session and R/A/G cache; 10-minute idle timeout.
- **Release ID** always comes from the DOM: the element matched by `#qd-title-selector`
  (default `.wh_publication_title .title`), never from a form field.
- **Events** use the `qd:` namespace (`qd:login`, `qd:logout`, `qd:answer-saved`,
  `qd:state-changed`, `qd:instructor-unlock`, `qd:data-cleared`); see `src/types/contracts.ts`.
- **Layout**: `dita/template/course-map/` (`head.js`, `layout.js`, `models/*.css`) arranges every page:
  course list and login on the left (assessment pages only; others get a top bar), one step at a time, class table for instructors, always dark. It draws from
  the `#qd-course` span written by `xslt/inc/courseList.xsl`. `npm run build:dita` copies it into
  `dita-demo/`; a test fails if the two differ.
- **Look**: every colour and the font are `--qd-*` custom properties; the full list, commented,
  is `dita/template/browsertest-theme.css`. A unit test fails on a bare colour in `src/`.

### Configuration (hidden spans written by the template, `customHeader.xsl`)

| Span | Meaning |
|---|---|
| `#qd-db-name` | IndexedDB name. **Required**: missing or empty throws |
| `#qd-status-container` | Selector for the status panel host (default `.wh_top_menu_and_indexterms_link`) |
| `#qd-title-selector` | Selector for the release title (default `.wh_publication_title .title`) |
| `#qd-instructor-hash` | SHA-256 of the instructor password, 12 or 64 hex characters |
| `#qd-answer-key` | Key for answers encoded at publish time (`qd1:`, 13 capital letters) |
| `#qd-course` | The course's pages with their question, analysis field and gram counts (`courseList.xsl`) |
| `#qd-question-total` | Question total counted at publish time (`quizQuestionTotal.xsl`); may be empty |

### Answer security (Constitution VIII, and `docs/SECURITY.md`)

Answers are encoded at publish time (`dita/template/xslt/inc/quizAnswerEncoding.xsl`, `qd1:`)
and decoded at runtime (`src/services/answer-encoding.ts`), then removed from the DOM before
controls render. This is obfuscation, not encryption: the key is in the page. The user has
accepted that risk (decision log, December 2026). Full-text search is removed from the template
because its snippets showed answers. Validate against in-memory answers only.

## Constraints (constitution: `.specify/memory/constitution.md`)

- Offline from `file://`: no network, CDN, telemetry or dynamic imports.
- Progressive enhancement: pages still read without JavaScript; no change to authoring.
- TDD: tests first, see them fail, then implement. Never skip or disable a test to get green.
- Bundle ≤ 100 KB min+gzip (`npm run size-check`); Shadow DOM, no global CSS beyond the
  table badges in `src/init/global-styles.ts`.
- Zero configuration: one `<script defer>` tag, auto-init on DOMContentLoaded.
- `src/types/contracts.ts` is frozen: change it only with a version bump and a changelog line
  in its header. The system is not yet in use, so no migration of old stored data is needed.
- Authoring rules: a quiz table has exactly 3 columns (Question | Answer | Detail), MCQ options
  as an `<ol>` (first option = 1), numeric tolerance in the third column; at most one quiz table
  and one analysis table per page.
- Browsers: Chrome/Edge ≥ 96. Firefox gets a message instead of a login: it shares no storage
  between `file://` pages (`src/utils/browser-support.ts`). WCAG 2.1 AA (axe-core runs in E2E).

The constitution's phase gates and Chromatic visual regression are historical: all phases are
complete, and Chromatic was dropped in September 2026 (decision log).

## Commands

```bash
npm run dev               # Vite dev server
npm run typecheck         # tsc --noEmit
npm run lint              # ESLint
npm run format:check      # Prettier (src and tests)
npm run test:unit         # Vitest, jsdom
npm run test:integration  # Vitest, DOM upgrade and storage integration
npm run test:coverage:all # Both, with the coverage ratchet in vitest*.config.ts
npm run build             # dist/sonar-quiz.iife.js
npm run build:dita        # build + copy into dita/template and dita-demo
npm run test:e2e          # Playwright against dita-demo/ over file:// (run build:dita first)
npm run test:e2e:firefox  # The "use Chrome or Edge" message, in Firefox
npm run size-check
npm run check:template-script                 # committed template script = fresh build (CI)
npm run check:answer-leak -- dita-demo        # CI
npm run check:stale-pages -- dita-demo        # CI
npm run docs:site                             # build and link-check docs/system (CI)
```

In a Claude Code cloud container the installed Chromium may not match Playwright's: set
`PW_CHROMIUM_PATH` to a Chromium binary (see `docs/MAINTAINERS.md`).

## Definition of done

All must pass with zero errors before a commit: `typecheck`, `lint`, `test:unit`,
`test:integration`, `format:check`, `build`. Then:

- Any change under `src/` (or anything else that changes the bundle bytes): run
  `npm run build:dita` and commit `dita/template/resources/sonar-quiz.iife.js`. CI's
  `check:template-script` fails otherwise. The build id is a hash of the bundle itself.
- Update the docs page that describes any behaviour you change, in the same pull request
  (`docs/system/maintainers/keeping-current.md` maps changes to pages), and add a row to
  `docs/system/maintainers/decisions.md` for a decision.
- Fill in `.github/pull_request_template.md`. Include screenshots if the change is visible in the GUI,
  or if a picture would help the reviewer verify it.
- All event handlers are arrow functions or bound; no `any` without an eslint-disable comment.

## Demo, publishing and Pages

- `dita-demo/` is the only published sample: a real Oxygen publish of `dita/dita/` with the
  scenario in `dita/dita/browsertest-quiz.xpr`, which writes straight into `dita-demo/`. No npm
  step after a publish; CI checks it. Do not add hand-built mock pages. Demo instructor
  password: `pwd`. The derived copy built in CI is
  `sample-class/` (the demo with an invented class: `scripts/build-sample-class.mjs`).
- GitHub Pages (`gh-pages` branch): `pages.yml` deploys `main/` (demo, walkthrough, docs);
  `pr-preview.yml` publishes `previews/pr-N/`, kept after the PR closes and listed at
  `previews/` (`scripts/preview-index.js`). Never wipe the branch. Both workflows share the
  `gh-pages-deploy` concurrency group. The site is capped at 1 GB: prune old previews by hand.
- Releases: tag `vX.Y.Z` on `main`; `release.yml` builds the author zip. Bump
  `package.json` and rebuild the template script first (`docs/RELEASE.md`). Do not tag until the user says so.
- GramFrame is vendored unmodified at `dita/template/resources/gramframe.bundle.js`; refresh it
  by copying the bundle from a GramFrame release zip.

## Status updates

Send a ping at key milestones (or at least every 30 minutes) without asking:

```bash
scripts/notify.sh "short status message"
```

It is allowed in `.claude/settings.json`. Brief status only: the topic is public, so no code,
file contents, secrets, answer keys or personal data.

## Debugging

Debug logging is off by default. In DevTools: `SonarQuiz.setDebugMode(true)`
(`src/utils/logger.ts`). `window.SonarQuiz` exports only `setDebugMode`, `VERSION` and
`BUILD_ID`.

## Where the truth lives

- `docs/system/`: published docs for decision makers, instructors, authors, security reviewers and
  maintainers (`docs/system/site.json`; pages marked `offline` also go in the author zip)
- `docs/MAINTAINERS.md`: setup, repo map, checks, known issues
- `docs/system/maintainers/design.md`: architecture, stored data and events
- `docs/SECURITY.md`: what the security controls do, and their limits
- `specs/`: feature history; `docs/history/`: archived documents, including the original
  requirements (`System_Requirements.md`) and component spec
