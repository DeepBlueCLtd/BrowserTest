# Maintainer overview

For whoever changes the quiz software or the publishing template. It assumes you know TypeScript.

## What the system is, in one paragraph

A single script, `sonar-quiz.iife.js`, is loaded by every page of an Oxygen WebHelp publication.
On `DOMContentLoaded` it reads its configuration from hidden `<span>` elements the publishing
template writes into each page. It then finds tables with the classes `qd-quiz` and
`qd-analysis`, removes the answers from the page, and turns the tables into quiz controls and
editable worksheets. It adds Lit 3 web components for login, progress and the instructor's tools.
Everything is stored in the browser's IndexedDB and sessionStorage. There is no server and no
network, and the pages are opened from `file://`.

## Read in this order

1. [Maintainer guide](../../MAINTAINERS.md): setup, the repository map, where the truth lives,
   and what will surprise you.
2. [Technical design](../../../Technical_Design.md): the architecture as built, re-baselined in
   September 2026.
3. [Architecture flows](../../../ARCHITECTURE_FLOWS.md): login, quiz save and instructor flows,
   step by step.
4. [Data contracts](../../../Contracts.md): the frozen types, events and storage keys.
5. [Publishing template](../../../dita/README.md): how the Oxygen template and the committed quiz
   script are produced, and why authors need no npm.
6. [Release process](../../RELEASE.md): tag-driven releases.
7. [Decision log](decisions.md): the choices that shaped the system, and why. Read it before
   reversing one.
8. [Requirements traceability](traceability.md): each requirements document, what it delivered,
   and where it stands.

[`CLAUDE.md`](../../../CLAUDE.md) is a one-screen map of the system, the commands and the
definition of done. It was written for AI agents, but it is accurate for people too. The
constitution is [`.specify/memory/constitution.md`](../../../.specify/memory/constitution.md);
answer security (Constitution VIII) is stated in `CLAUDE.md` and `docs/SECURITY.md`.

## Ground rules that are easy to break

- **Commit the template script with any `src/` change.** `dita/template/resources/sonar-quiz.iife.js`
  is committed so authors can publish without npm. CI fails if it differs from a fresh
  `npm run build:dita`.
- **Do not change `src/types/contracts.ts` without a schema bump and a migration plan.** Stored
  records outlive the code that wrote them.
- **Say "obfuscation", never "encryption".** Nothing in this system is encrypted. See the
  [security controls](../../SECURITY.md).
- **Keep it offline.** No network calls, CDNs or dynamic imports. The IIFE must load from
  `file://`.
- **Keep these pages true.** If you change behaviour that a page here describes, change the page
  in the same pull request. The docs build checks links, not facts.

## What this section does not cover

- `docs/history/System_Requirements.md` is the original November 2025 requirements baseline, and
  `docs/history/COMPONENT_SPEC.md` the original component spec. Both are partly out of date and are not
  published here. The [traceability page](traceability.md) says which later documents superseded
  them.
- `docs/PROJECT_STATE.md` is the September 2026 consolidation audit. It is a record, not a
  reference, and is linked from the traceability page.
- Archived documents under `docs/history/` are not maintained.
