# Documentation Index

Which documents to trust, and for what. Updated 2026-09-05.

## Start here

| Document | Use it for |
|---|---|
| [system/](./system/index.md) | The published system documentation package: one section each for maintainers, quiz authors and security reviewers. Built by `npm run docs:site` and served at `main/docs/` on the Pages site. Its page list is `system/site.json` |
| [MAINTAINERS.md](./MAINTAINERS.md) | Setting up, building, testing, releasing; repo map; known issues |
| [PROJECT_STATE.md](./PROJECT_STATE.md) | The September 2026 audit: what was found, what was fixed, what remains |
| [FEATURE_IDEAS.md](./FEATURE_IDEAS.md) | Unscheduled feature ideas (November 2026 brainstorm), with value, cost and a recommended order |
| [../CLAUDE.md](../CLAUDE.md) | Working conventions, constitution, definition of done (written for AI agents, accurate for people) |

## Current reference

| Document | Scope |
|---|---|
| [../Technical_Design.md](../Technical_Design.md) | Architecture as built (re-baselined September 2026) |
| [../ARCHITECTURE_FLOWS.md](../ARCHITECTURE_FLOWS.md) | Login, quiz and instructor flows step by step |
| [../System_Requirements.md](../System_Requirements.md) | Original functional requirements and authoring rules (November 2025 baseline; later features are in `specs/`) |
| [../Contracts.md](../Contracts.md) | Summary of the frozen types in `src/types/contracts.ts` |
| [SECURITY.md](./SECURITY.md) | What the project does for security and where it stops |
| [RELEASE.md](./RELEASE.md) | Tag-driven release process |
| [COMPONENT_SPEC.md](./COMPONENT_SPEC.md) | Component behaviour spec from November 2025. Partly stale: predates the `qd-instructor` split and the PIN/help components. Prefer the source and stories. |
| [../specs/](../specs/) | One folder per feature (000–012): spec, plan, tasks, research. The implementation record. |

## Historical (kept for context, not maintained)

Everything under [history/](./history/) describes the codebase as it was in November 2025.
File paths and line numbers in these documents no longer match `src/`.

| Document | What it was |
|---|---|
| history/POST_PHASE_7_REVIEW.md | Retrospective after the original eight-phase delivery |
| history/CODE_REVIEW_REFACTORING_HOTSPOTS.md | Hot-spot review that seeded spec 012 (now complete) |
| history/CODE_REDUCTION_PROPOSAL.md | Proposal executed as spec 005 |
| history/INSTRUCTOR_PASSWORD_IMPLEMENTATION.md | Design notes for the instructor password (superseded by SECURITY.md) |
| history/SECURITY_*.md (five files) | Generic security guidance and plans, merged into SECURITY.md |
