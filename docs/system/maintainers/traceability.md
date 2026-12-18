# Requirements traceability

Every requirements document in the repository, what it delivered, and where it stands. Checked
against `specs/` and the merge history on 18 December 2026.

## How to read the specs

- The original requirements are [`System_Requirements.md`](../../../System_Requirements.md)
  (November 2025). Later features changed some of them. Where they disagree, the later spec and
  the code win.
- Each feature since then has a folder under [`specs/`](../../../specs/). Specs 000–012 follow
  the Spec Kit layout (`spec.md`, `plan.md`, `tasks.md`, research and contracts). Spec 013 is a
  single requirements document, `srd.md`, with its own traceability table (§9) and the
  deviations made while building it (§10).
- **Every `spec.md` still says "Status: Draft"**, including the ones that shipped. That header
  was never updated. Use the table below, not the header.
- There is no spec 002.

## Status by document

| Spec | Title | What it delivered | Merged | Status |
|---|---|---|---|---|
| [SRD](../../../System_Requirements.md) | Original requirements | Login, quiz and analysis tables, R/A/G status, home badges, instructor scores and erase, authoring rules | Nov 2025 | Baseline. Partly superseded, see below |
| [000](../../../specs/000-sonar-quiz-system/spec.md) | Sonar Quiz System | The first build of the whole system, in eight delivery phases | Nov 2025 | Done |
| [001](../../../specs/001-security-refactor/spec.md) | Security remediation | Configurable instructor password hash instead of a hard-coded password, XSS fixes, code clean-up | Nov 2025 | Done. Later hardened by SRD 013 |
| [003](../../../specs/003-instructor-mode-improvements/spec.md) | Instructor mode improvements | Answer timestamps, CSV metadata, the "show current answers" toggle, analysis entries for instructors | PRs #62, #72 | Done, built without `plan.md` (see its `STATUS.md`) |
| [004](../../../specs/004-student-pin-auth/spec.md) | Student PIN authentication | 4-digit PIN per service ID, lockout, instructor PIN reset | PR #75 | Done, built without `plan.md`. PIN storage replaced by SRD 013 SEC-06 |
| [005](../../../specs/005-code-reduction/spec.md) | Code reduction | Removed dead and duplicated code | PR #77 | Done |
| [006](../../../specs/006-test-coverage-gaps/spec.md) | Test coverage gaps | Coverage reports, the untested-file ratchet, the E2E gap report | PR #80 | Done |
| [007](../../../specs/007-lit-component-refactor/spec.md) | Lit component refactor | Split the instructor UI into testable Lit components | PR #81 | Done |
| [008](../../../specs/008-user-guidance-popups/spec.md) | User guidance popups | Help popups on login, status and instructor panels | PR #84 | Done |
| [009](../../../specs/009-encrypt-stored-data/spec.md) | Stored-data obfuscation | `OBF:` encoding of student records, with a migration dialog. Called "encrypt" in its title, but it is obfuscation | PR #86 | Done. On in release builds since SRD 013 SEC-08 |
| [010](../../../specs/010-css-answer-hiding/spec.md) | CSS answer hiding | Hides answer columns before JavaScript runs | PR #87 | Done |
| [011](../../../specs/011-release-automation/spec.md) | Release automation | Tag-driven GitHub releases | PR #89 | Done. Only one release so far (v0.2.0, Nov 2025) |
| [012](../../../specs/012-code-review/spec.md) | Architectural hot-spots | Split oversized modules, removed duplicated security logic | PR #92 | Done |
| [013](../../../specs/013-classroom-hardening/srd.md) | Classroom hardening | Shared-machine security (SEC), usability and accessibility (UX, A11Y), answer encoding and no search (ANS), analysis in exports (ANA), attempts and stable scores (SCO) | PRs #99–#103 | Done, with one open gap below |

Work since SRD 013 (December 2026: the Oxygen 2026 template, no-npm publishing, stored-answer
encoding) was done as pull requests without a spec. Its decisions are in the
[decision log](decisions.md).

## Superseded parts of the original requirements

| `System_Requirements.md` says | Now | Changed by |
|---|---|---|
| Erase All Data is confirmed by typing `DELETE ALL` | The phrase is `DELETE ALL DATA`, and the instructor password must be typed again | SRD 013 SEC-03 |
| Instructor unlock by password | Checked again on every page load, and asked for again before Reset PIN | SRD 013 SEC-01, SEC-03 |
| Student logs in with service ID and name | Plus a 4-digit PIN | Spec 004 |
| Scores show answered and correct | Plus attempts and right first time; the total "of N" when known | SRD 013 SCO-01 to SCO-04 |
| Analysis tables are saved | They also count towards page status and appear in the CSV | SRD 013 ANA-01 to ANA-05 |

## Open gaps against the requirements

| Requirement | Gap |
|---|---|
| SRD 013 SCO-05: the publication's question total in `#qd-question-total` | Came out empty in the first Oxygen 2026 publish (December 2026). A template fix that reads Oxygen's job file is in progress (PR #110) and awaits a republish to confirm it. Until then, authors can set the `qd-question-total` parameter by hand. Without a total the status panel shows no "of N", and the R/A/G dot cannot turn green. |
| Constitution III: visual regression in exit gates | None since Chromatic was dropped (September 2026). |
| Accessibility: WCAG 2.1 AA | An automated axe-core check runs in E2E. No manual audit has been done. |
| `backups` object store | Created, but nothing writes to it. |

The full list of known issues is in the [maintainer guide](../../MAINTAINERS.md#6-known-issues-and-deferred-work).

For the September 2026 audit of the code against these documents, see
[`docs/PROJECT_STATE.md`](../../PROJECT_STATE.md).
