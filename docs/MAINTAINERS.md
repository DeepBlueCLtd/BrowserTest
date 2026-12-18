# Maintainer Guide

For whoever picks this project up. It assumes you know TypeScript and have read the
one-paragraph overview in [../README.md](../README.md). Everything here was verified against
the code on 2026-09-05; if a statement and the code disagree, the code wins and this file
needs a fix.

## 1. Setup

```bash
node -v      # >= 18 (CI uses 22)
npm ci
npm run build             # dist/sonar-quiz.iife.js and its source map
npm test                  # unit + integration (~30 s)
```

Then run `npm run build:dita` and open `dita-demo/index.html` from `file://`, or
`python3 -m http.server` and browse to it. `dita-demo/` is the one published sample (a real
Oxygen publish); its copy of the bundle is git-ignored, so the build step puts it there.

## 2. Repository map

| Path | What lives there | Notes |
|---|---|---|
| `src/index.ts` | Auto-init, and the console helpers on `window.SonarQuiz` | Exports only `setDebugMode`, `VERSION` and `BUILD_ID`; nothing integrates through it |
| `src/init/` | `bootstrap.ts` (startup sequence), `component-injector.ts`, `event-coordinator.ts`, `session-coordinator.ts` (10-min expiry), `global-styles.ts` | Read `bootstrap.ts` first |
| `src/enhancers/` | Table upgrades (`quiz-table.ts`, `analysis-table.ts`), persistence tails, instructor overlays, `home-badges.ts` | `quiz-table-columns.ts` is where answers are stripped from the DOM |
| `src/components/` | 22 Lit elements, all `qd-*` | `qd-instructor/` holds the instructor toolbar and its sub-panels |
| `src/services/` | Parsers, state calculation, scores, session, `storage-service.ts` | `auth/` = instructor password + student PIN + rate limiter |
| `src/services/storage/` | IndexedDB adapter, connection/schema (`DB_VERSION = 5`), codec (answer encoding) | Key format `qd/{release}/u{serviceId}` |
| `src/config/` | Hidden-span config reader, feature flags, help text | `dom-config-reader.ts` is the config contract |
| `src/types/contracts.ts` | Frozen types, event names, storage keys | Do not change without a schema bump |
| `tests/unit`, `tests/integration`, `tests/e2e` | Vitest, Vitest (separate config), Playwright | E2E drives `dita-demo/` pages over `file://` |
| `stories/` | Storybook stories; also the Playwright web server | A story importing a deleted module breaks the Storybook build and PR previews |
| `dita/` | Oxygen template + XSL that injects the config spans | `customHeader.xsl` is the real config source in production |
| `dita-demo/` | Committed DITA output used by E2E and PR previews | The Oxygen scenario publishes straight into it; commit the result |
| `scripts/` | Bundle size check, test-gap check, E2E gap report | All wired into CI or `npm run` |
| `specs/` | Feature folders 000–012 | The implementation history; 003/004 have a `STATUS.md` explaining their missing plan/tasks |
| `docs/history/` | Archived documents | Not maintained; paths inside are stale |

## 3. Where the truth lives

- **Config contract:** `src/config/dom-config-reader.ts` and `dita/template/xslt/inc/customHeader.xsl`. Four spans: `#qd-db-name` (required), `#qd-status-container`, `#qd-title-selector`, `#qd-instructor-hash`.
- **Events:** `Technical_Design.md` §19 lists every `qd:*` event and who emits it. All bus events go on `document`.
- **Data model:** `src/types/contracts.ts`; stores and versions in `src/services/storage/idb-connection.ts`.
- **Security behaviour:** `docs/SECURITY.md`.
- **Working conventions and definition of done:** `CLAUDE.md`.

## 4. Build, test, release

| Task | Command | Gate |
|---|---|---|
| Type-check | `npm run typecheck` | CI |
| Lint / format | `npm run lint`, `npm run format:check` | CI |
| Unit + coverage | `npm run test:coverage:unit` | CI enforces thresholds in `vitest.config.ts` |
| Integration + coverage | `npm run test:coverage:integration` | CI enforces thresholds in `vitest.integration.config.ts` |
| Untested-file ratchet | `npm run test:gaps -- --max-gaps N` | CI (`N` set in `ci.yml`) |
| Bundle size | `npm run build && npm run size-check` | CI, 100 KB gzip on the IIFE (raised from 40 KB by SRD 013) |
| Accessibility | `tests/e2e/accessibility.spec.ts` (axe-core, WCAG 2.1 A/AA) | CI, part of E2E |
| Oxygen template zip | `npm run package:template` | CI artifact on every PR; attached to each release. Content authors cannot run npm, so this zip (project file, sample, template with the committed script, `dita/AUTHORS.md` as its README) is how they publish (`dita/README.md`) |
| Demo output without Oxygen | `npm run protect-dita-demo` | Manual: applies the template's answer encoding, question total and search removal to `dita-demo/` (`dita/README.md`) |
| Published output | `npm run check:answer-leak -- dita-demo`, `npm run check:stale-pages -- dita-demo` | CI: plaintext answers, and pages left over from an earlier publish |
| E2E | `npm run test:e2e` | CI |
| Storybook build | `npm run build-storybook` | CI, on every push and PR |
| Walkthrough slides | `npm run build:dita && npm run walkthrough:capture` | Manual: re-captures the screenshots in `docs/walkthrough/img/`. Pages and PR previews publish `docs/walkthrough/` at `/main/walkthrough/` and `/previews/pr-<n>/walkthrough/` |
| System documentation | `npm run docs:site` | CI: assembles the site in `_site/` (demo, walkthrough, `docs/`) and fails on a broken or unreachable docs page. Pages are Markdown listed in `docs/system/site.json`; existing documents are published in place, not copied. Served at `/main/docs/` and `/previews/pr-<n>/docs/` |
| Release | Tag `vX.Y.Z` on `main` | `release.yml` builds and publishes; see `docs/RELEASE.md`. Last release: `v0.2.0`, 2025-11-29. Bump `package.json` first — `VERSION` in the bundle is injected from it. |

**Raising the ratchets.** The coverage thresholds and `--max-gaps` value are set to the measured
level. When you add tests, raise them in the same PR so the improvement is locked in.

**E2E locally.** Playwright starts Storybook as its web server. In some sandboxes the spawn
fails with `spawn none ENOENT`; start Storybook yourself with
`npx storybook dev -p 6006 --ci --no-open` and Playwright will reuse it.
`npm run build:dita` builds the one bundle that releases, the Oxygen template and the E2E suite
all use. The template's copy is committed; CI (`npm run check:template-script`) fails when it
differs from a fresh build, so commit it with any `src/` change.

**Version stamp.** `VERSION` in the bundle comes from `package.json` at build time. Bump
`package.json`, commit, tag; do not edit `src/index.ts`.

## 5. Things that will surprise you

- **`window.SonarQuiz` is not an API.** The script initialises itself on `DOMContentLoaded`. The global holds only `setDebugMode`, `VERSION` and `BUILD_ID`, for the DevTools console.
- **Answers are removed from the DOM at load**, not just hidden. Instructor reveal restores them from in-memory metadata. If a parser change moves the Detail column, fix `quiz-table-columns.ts` in the same change.
- **Obfuscation is not encryption.** Encoded answers (`qd1:` in the page, `qs1:` in storage) use keys that ship with the page or the script. Say "obfuscation" in any user-facing text.
- **Erase All Data** clears IndexedDB (both stores) and all `qd/*` and `qd:*` session keys. It asks for the typed phrase *and* the instructor password (SRD 013 SEC-03). It does not prompt to save a backup first.
- **Every change to a stored record goes through `updateStudentRecord`** (`StorageAdapter.updateStudent`): one read-modify-write transaction. Loading, changing and saving in separate steps loses answers when two saves are in flight (`tests/integration/concurrent-saves.test.ts`).
- **Backups are files, not a store.** Save backup writes the release's decoded records, PIN verifiers included, to a JSON file (`src/services/backup-file.ts`, format `browsertest-backup` version 1). Restore checks the format and release, asks for the instructor password, and writes a record only if the file's `updated` is newer than the browser's (`planRestore`), via `StorageService.restoreStudentRecord`, which keeps the record's own time. Change the file layout only with a version bump.
- **Instructor mode is verified on every page load.** `qd/instructor` holds the password the instructor typed, and `restoreInstructorSession()` re-checks it against `#qd-instructor-hash` during bootstrap. Writing `'true'` there by hand no longer works. Tests use `tests/helpers/instructor.ts`.
- **Two instructor unlock paths** (login-modal and toolbar) share one verifier. Both read `#qd-instructor-hash`, which may be the 12-hex short form or the full 64-hex digest.
- **Sessions expire after 10 minutes idle** (shared machine). Expiry sets `qd:session-expired`, fires a `qd:session-expired` event, and the login form explains what happened.
- **`needsMigration()` compares with `PIN_SCHEMA_VERSION` (2), not `SCHEMA_VERSION`.** Comparing with the current schema would send every PIN-bearing record back through PIN setup after a bump, letting the next person choose someone else's PIN.
- **Coverage is per suite.** Unit and integration produce separate reports; there is no merged figure.
- **`analyze:e2e-gaps` only scans `tests/e2e/workflows/`** and uses a hard-coded feature list. Treat its "100% covered" as a floor.
- **Instructor password lockout.** Two wrong passwords are free; the third starts a 2/4/8/16/30 s backoff, reset by a correct password. Tests that retry immediately after a deliberate failure must account for this.
- **`qd-confirm-dialog` renders its message with `unsafeHTML`.** Escape anything user-supplied with `escapeHtml()` before passing it in.
- **The bundle ceiling is 100 KB gzip** (raised from 40 KB by SRD 013). It exists to catch an accidentally bundled dependency, not to ration features.

## 6. Known issues and deferred work

Tracked in `docs/PROJECT_STATE.md` §8. At the time of writing the open items are: **no visual
regression testing** (Chromatic was dropped in September 2026; CI proves stories compile but
nothing compares rendered output — Playwright screenshot assertions would be the replacement);
no runtime validation banner for authoring errors; no `qd:storage-error` event; no cross-tab sync; backups depend on the instructor saving the file (the unused `backups` store was dropped in DB v5); no formal WCAG audit (an automated axe-core check of the demo pages runs in E2E since SRD 013, `tests/e2e/accessibility.spec.ts`).

## 7. Adding a feature

1. Create `specs/0NN-name/` with `spec.md`, `plan.md`, `tasks.md` (the Spec Kit skills in `.claude/` generate these).
2. Tests first (`CLAUDE.md` → TDD workflow). Put unit tests at `tests/unit/<same path as src>/<name>.test.ts` so the gap check finds them.
3. Keep the IIFE under budget; run `npm run size-check` before pushing.
4. If you add or rename a `qd:*` event, update `Technical_Design.md` §19 and `src/types/contracts.ts` together.
5. If you add a component, add a story; CI builds Storybook.
6. Run the full definition-of-done list in `CLAUDE.md` before opening a PR.
