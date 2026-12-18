# Assurance evidence

The tests and checks behind the [reviewer summary](index.md)'s claims, how to repeat them, and
what nothing tests. Checked against `.github/workflows/` and `tests/` on 18 December 2026.

## What runs on every pull request

`ci.yml` runs these on every push and pull request, and a failure shows on the pull request.

| Check | What it proves | Command |
|---|---|---|
| Type check, lint, format | The code compiles under strict TypeScript and meets the style rules | `npm run typecheck`, `npm run lint`, `npm run format:check` |
| Unit and integration tests, with coverage thresholds | Behaviour of each module, including every security control below. Coverage may not fall below the recorded level | `npm run test:coverage:unit`, `npm run test:coverage:integration` |
| Untested-file ratchet | The number of source files with no test may not grow | `npm run test:gaps` |
| Bundle size | The script stays under 100 KB gzip, which catches a dependency bundled by accident | `npm run size-check` |
| Committed template script | The script authors publish with is byte-for-byte what the reviewed source builds | `npm run check:template-script` |
| End-to-end tests, plain and obfuscated storage | Student and instructor journeys in a real browser against the demo publication, opened from `file://` | `npm run test:e2e`, `npm run test:e2e:encrypted` |
| Accessibility | No critical or serious WCAG 2.1 A/AA findings from axe-core on the quiz, numeric, analysis and index pages | Part of the end-to-end run |
| Documentation | Every link in this package resolves, and every page is reachable | `npm run docs:check` |

## Evidence for each claim

### Offline and no network

- The source contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or dynamic
  `import()`. To repeat: `grep -rnE "fetch\(|XMLHttpRequest|WebSocket|sendBeacon|import\(" src`
  returns nothing.
- The only runtime library is Lit 3, bundled into the script (`package.json` `dependencies`).
- The demo publication references no external URL in any `script`, `link`, `img` or `iframe`.
- The end-to-end tests run every journey from `file://`.
- **Gap:** no automated test asserts that no request is made. The grep above is a manual check.
  A Playwright test that fails on any network request would close this.

### Answers are hidden

- Unit tests in `tests/unit/enhancers/` cover removing the answer and detail columns from the page.
- `tests/integration/instructor-answer-reveal.test.ts` covers putting them back for the
  instructor only.
- Decoding is covered by `tests/unit/services/answer-encoding.test.ts` and
  `tests/integration/encoded-answers.test.ts`, and stored-answer encoding by
  `tests/unit/services/storage/stored-answer-encoding.test.ts`.
- The XSLT that encodes answers at publish time was tested by hand with an XSLT processor. CI
  checks only that the template is wired to it (`tests/unit/scripts/oxygen-template.test.ts`).
- `npm run check:answer-leak -- <output>` fails on any plaintext answer in a published folder.
  It is a developer check, run by hand on a publish. It is not in CI, because CI cannot run
  Oxygen. The December 2026 Oxygen publish confirmed the encoding and the missing search box.

### Instructor role cannot be forged

- `tests/unit/services/auth/instructor-session.test.ts` and `tests/unit/init/bootstrap.test.ts`
  start from a reproduction of the October 2026 escalation (writing the old flag into
  sessionStorage) and check it no longer grants instructor mode.
- `tests/unit/instructor-auth.test.ts` covers the hash comparison and rate limiting.
- `tests/unit/components/qd-instructor/qd-instructor-manage.test.ts` and
  `tests/unit/components/qd-pin-reset-dialog.test.ts` cover the password being asked for again.
- `tests/e2e/workflows/shared-machine.spec.ts` covers the shared-machine journeys end to end.

### PINs

- `tests/unit/services/auth/pin-service.test.ts` covers PBKDF2 derivation, legacy verification
  and the upgrade on login.
- `tests/unit/services/auth/rate-limiter.test.ts` covers lockout.
- `tests/e2e/workflows/pin-authentication.spec.ts` covers the journeys. Four of its cases run only
  in the obfuscated-storage E2E job.

### Sessions and erase

- `tests/e2e/workflows/session-timeout.spec.ts` covers the 10-minute timeout and its notice.
- `tests/e2e/workflows/cohort-management.spec.ts` covers Erase All Data.

### Stored data

- `tests/unit/services/storage/obfuscation.test.ts`,
  `tests/unit/services/storage/obfuscation-migration.test.ts` and
  `tests/integration/storage/encrypted-storage.test.ts` cover obfuscation and migration.
- `tests/e2e/encrypted-storage.spec.ts` runs only in the obfuscated-storage E2E job.

### Output escaping

- `tests/unit/utils/dom-helpers.test.ts` covers `escapeHtml`, and
  `tests/unit/components/qd-instructor/qd-instructor-export.test.ts` covers CSV formula escaping.

## What nothing tests

| Area | Gap |
|---|---|
| A real Oxygen publish | CI cannot run Oxygen (it needs a licence). CI checks the template's wiring, and a person checks the output by publishing by hand. The first December 2026 publish found the question total missing (fixed in PR #110), which no automated test caught |
| Network silence | Checked by inspection only (above) |
| Rendering | No visual regression tests since September 2026 |
| Accessibility beyond axe-core | No manual WCAG audit, no screen-reader testing |
| Cross-tab behaviour | Two open tabs do not see each other's changes until reload; not tested |
| Penetration testing | None. The [controls page](../../SECURITY.md) is a code review, not a test of an attacker |

## Repeating the checks

With Node 18 or later and a clone of the repository:

```bash
npm ci
npm run typecheck && npm run lint && npm run format:check
npm test                       # unit and integration
npm run build && npm run size-check
npm run check:template-script
npm run test:e2e               # needs Playwright's Chromium
```

The [maintainer guide](../../MAINTAINERS.md#4-build-test-release) lists every check, and the
coverage thresholds are in `vitest.config.ts` and `vitest.integration.config.ts`.
