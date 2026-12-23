# Documentation Index

Which documents to trust, and for what. Updated 2026-12-23.

## Start here

| Document | Use it for |
|---|---|
| [system/](./system/index.md) | The published system documentation package: one section each for decision makers, instructors, quiz authors, security reviewers and maintainers. Built by `npm run docs:site` and served at `main/docs/` on the Pages site. Its page list is `system/site.json` |
| [MAINTAINERS.md](./MAINTAINERS.md) | Setting up, building, testing, releasing; repo map; known issues |
| [PROJECT_STATE.md](./PROJECT_STATE.md) | The September 2026 audit: what was found, what was fixed, what remains |
| [FEATURE_IDEAS.md](./FEATURE_IDEAS.md) | Unscheduled feature ideas (November 2026 brainstorm), with value, cost and a recommended order |
| [../CLAUDE.md](../CLAUDE.md) | Working conventions, constitution, definition of done (written for AI agents, accurate for people) |

## Current reference

| Document | Scope |
|---|---|
| [system/maintainers/design.md](./system/maintainers/design.md) | Architecture as built: start-up, login and saving step by step, stored data, events |
| [history/System_Requirements.md](./history/System_Requirements.md) | Original functional requirements and authoring rules (November 2025 baseline; later features are in `specs/`) |
| [SECURITY.md](./SECURITY.md) | What the project does for security and where it stops |
| [RELEASE.md](./RELEASE.md) | Tag-driven release process |
| [../specs/](../specs/) | One folder per feature (000–013): spec, plan, tasks, research. The implementation record. |

## Historical (kept for context, not maintained)

Everything under [history/](./history/) describes the codebase as it was in November 2025.
File paths and line numbers in these documents no longer match `src/`.

| Document | What it was |
|---|---|
| history/Technical_Design.md, ARCHITECTURE_FLOWS.md, Contracts.md | The earlier design documents, replaced in December 2026 by system/maintainers/design.md |
| history/POST_PHASE_7_REVIEW.md | Retrospective after the original eight-phase delivery |
| history/CODE_REVIEW_REFACTORING_HOTSPOTS.md | Hot-spot review that seeded spec 012 (now complete) |
| history/CODE_REDUCTION_PROPOSAL.md | Proposal executed as spec 005 |
| history/INSTRUCTOR_PASSWORD_IMPLEMENTATION.md | Design notes for the instructor password (superseded by SECURITY.md) |
| history/SECURITY_*.md (five files) | Generic security guidance and plans, merged into SECURITY.md |
