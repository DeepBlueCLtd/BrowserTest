# Decision log

The choices that shaped BrowserTest, newest first, each with its reason and where it was made.
Before reversing one, read why it was taken. Add a row when the project owner makes a decision
that a later maintainer could otherwise undo by accident.

Sources: owner answers recorded in
[SRD 013](../../../specs/013-classroom-hardening/srd.md) §2.2 and §8, the
[security controls](../../SECURITY.md), the
[September 2026 audit](../../PROJECT_STATE.md), and the merged pull requests named in each row.

## December 2026

| Decision | Why | Where |
|---|---|---|
| Subtle refinements to the look, not a new one: panel buttons and fields use the course's font, the question is larger than the page's name, a solid accent fill is only for the next thing to press, and there is more space around the question. Answer options stay at 18 px. | The current page's solid highlight competed with **Next**, and the page's name with the question. Options at 16 px were offered and turned down: they are harder to read. | Project owner, 24 Dec 2026. `course-map/models/`, [Look](design.md#look) |
| An introductory walkthrough in two phases, before and after login. Each student's result (completed, skipped or closed) is stored and shown to the instructor. | The owner wants to track who used it, and nobody is known before login. The first phase's result is held in the tab and recorded against whoever logs in. | Project owner, 24 Dec 2026. [Spec 014](../../../specs/014-intro-walkthrough/spec.md) |
| The course list and the login panels appear only on the assessment's pages. The home page, 7 Questions and Feedback have a bar across the top. | They are not part of the assessment, so its list and login are clutter there. A logged-in student stays logged in on them, with the idle logout still running. | Project owner, 23 Dec 2026. `inCourse` in `dita/template/course-map/layout.js` |
| The published documentation also serves decision makers (one page) and instructors (their own section). | Stakeholders are sent to the site to judge the trials, and instructors use the system daily but had their guide filed under authors. | Project owner, 22 Dec 2026 |
| The author zip carries the author and classroom guides as web pages. The security and maintainer pages stay out of it. | The site cannot be reached from the air-gapped network. The security pages explain how far each control goes, so they go to reviewers directly. | Project owner, 22 Dec 2026 |
| Diagrams are written as Mermaid in the Markdown and drawn as SVG by the docs build. | Loading Mermaid in the page would add 2.6 MB to every PR preview, on a site capped at 1 GB, and would need JavaScript. | `scripts/build-docs.mjs` |
| Technical design, Architecture flows and Data contracts are replaced by one page. | They overlapped, and had drifted from the code separately. | [Architecture and design](design.md) |
| A multiple-choice answer is committed when the student leaves the drop-down (Tab, click away) or presses Enter, not on every `change`. A mouse pick still commits at once. | In Chrome, arrow keys on a closed `<select>` fire `change` at each step, so keyboard and screen-reader users recorded a wrong attempt for every option they passed, and lost "right first time". | Project owner chose to fix all audit findings, 20 Dec 2026. [Accessibility](accessibility.md) |
| A numeric answer's verdict (and its announcement) waits until the answer is committed; typing only saves. | Announcing "incorrect" on each keystroke was noise for screen-reader users and showed a verdict for a half-typed number. | As above |
| A one-minute warning with **Stay logged in** comes before the 10-minute idle logout. Focus moving counts as activity. | WCAG 2.2.1: users must be warned and able to extend. Screen-reader reading keys don't touch the page, so the old timer logged out students who were reading. | As above |
| The student Login button stays enabled; an invalid submit lists the problems in an alert and focuses the first bad field. | A disabled button gave keyboard and screen-reader users no reason why it did nothing. | As above |
| **Course map, step by step** is the template's one layout: the course on the left, one question at a time for students, the class table and the answer sheet beside the gram for instructors. The earlier layout, the second scenario it was tried from, and the style options are removed. | It was picked from five working layouts, partly for its instructor overview, and a real Oxygen 28.1 publish of it worked first time. One layout means one thing to test and one scenario to choose. The old one is in git before this change. | Project owner, 22 Dec 2026. PRs #130, #131, [template notes](../../../dita/template/README.md#the-layout) |
| Pages are always dark. | GramFrame has no light mode, and a light page round it is hard on the eyes. | Project owner, 22 Dec 2026 |
| The layout is a separate script in the template (`course-map/layout.js`), which arranges the page and leaves login, marking and storage to the quiz script. | The page still works as plain Oxygen output if it fails. The cost: it styles the panels from outside their Shadow DOM, so moving those rules into the components is the next step if the layout changes much. | As above |
| Logging in clears the last student's place on each page and their "Show the whole page" choice; a student starts at their first unanswered question. | Computers are shared: the next student opened a page at the question the last one had reached. Found by the tests added on 23 December 2026. | `course-map/layout.js`, `tests/e2e/course-layout.spec.ts` |
| Chrome and Edge only. In Firefox, a course opened from a folder shows a message and takes no login. | Firefox treats each `file://` page as its own site: a login or answer on one page does not exist on the next. Measured on Firefox 162; Mozilla says it is [deliberate](https://bugzilla.mozilla.org/show_bug.cgi?id=1730419). Earlier documents listed Firefox 102 as supported, but it had never been tried. | Project owner, 23 Dec 2026. `src/utils/browser-support.ts` |
| No screenshot tests, and no test with a large course. | Courses are expected to stay at about six pages. | Project owner, 23 Dec 2026 |
| Trial looks were shown to stakeholders as switchable copies of the demo (December 2026, ended). An invented class of 12 stays, at `main/sample-class/`. | A real publish has no students in it, so the instructor's views would be empty. | PR #120, `scripts/build-sample-class.mjs` |
| **Risk accepted by the project owner:** quiz answers ship obfuscated, with the key in the page (published answers) or the script (stored answers), not protected. | Keeping answers off the student's machine needs a server, which the offline, air-gapped design rules out. Obfuscation stops a student reading answers at a glance; a student with developer tools can decode them. | Project owner, 18 Dec 2026. [Reviewer summary](../security/index.md#accepted-risk-obfuscated-answers) |
| BrowserTest supports real tests, not only practice. No change to retries. Author pages say so plainly; the limits are stated only in the reviewer pages. | The owner uses it for real testing. Unlimited retries help learning, and the first-attempt figure is the fair score. Replaces the earlier "practice, not exams" wording, which the owner rejected the same day. | Project owner, 18 Dec 2026. [Reviewer summary](../security/index.md#intended-use-real-tests), [author overview](../authors/index.md#using-it-for-tests) |
| Backups are files the instructor saves and restores. The unused `backups` store is dropped (DB version 5). | A browser profile can be cleared or lost, and an in-browser store would go with it. The file holds PIN verifiers so a restore lets students log in. | PRs #115, #116, [security controls §7](../../SECURITY.md#7-data-isolation-sessions-erase) |
| System documentation is Markdown in the repository, rendered by CI and published on the Pages site beside the demo. | It is rebuilt on every merge with no manual step. Oxygen needs a licence, so it cannot publish in CI. | This package |
| The public demo keeps the template's default answer key and instructor password, and says so. | The demo exists to show the system, and the defaults are already public in this repository. A warning is honest and needs no extra Oxygen publish. | [Start here](../index.md) |
| Quizzes are published only from the BrowserTest template. They are not added to existing Pub-9 content. | One template to maintain. No CSS differences to carry into another publication. | Issue #36 (closed) |
| Authors publish with Oxygen alone: no npm, no build step. The quiz script is committed in the template, and authors receive the template as a zip. | Authors have Oxygen XML Author or Editor and nothing else. They do not clone the repository. | PR #108, [publishing template](../../../dita/README.md) |
| The build id is a hash of the source, not a build date. | The same source must give the same bytes, so CI can check the committed script against a fresh build. | PR #108 |
| The publishing template is rebuilt on stock Oxygen 2026 (28.1) WebHelp Responsive. | The old template was a 25.x fork that hard-coded files Oxygen 28 moved. A stock base makes the next Oxygen upgrade cheap. Ported from the Fi3ldMan template. | PR #104 |
| Stored quiz answers are encoded (`qs1:`) in every build, with a key fixed in the bundle. Whole-record obfuscation is not made the default. | A trainee could read others' correct answers in plain builds. The page key can change on a republish, and decoding with the wrong key gives wrong digits without an error. Names and right/wrong flags stay readable on purpose. | PR #106, [security controls §6a](../../SECURITY.md#6a-stored-answers) |
| The sessionStorage cache `qd/state` stays readable. | It holds only the logged-in student's own answers and results, which the page already shows them. | [Security controls §6a](../../SECURITY.md#6a-stored-answers) |
| No conversion of old stored records. | The system is not yet in use on the target network, so no real data exists in the old format. | PR #106 |
| One storage format in every build: records as JSON, answers encoded (`qs1:`). The whole-record obfuscation build flag, its migration dialog, the v1 PIN migration and the unsalted PIN upgrade are removed. | The obfuscation key was on every page, so it stopped no one with DevTools open, while it doubled the builds and E2E runs and made the shipped build differ from the tested one. No record in the older forms exists. Names and scores were already meant to be readable. | PR #119, [security controls §6](../../SECURITY.md#6-stored-data) |
| Every change to a stored record is one read-modify-write transaction. | Separate load and save steps let two saves in flight overwrite each other, losing a student's answer. | PR #119 |
| The PIN-reset audit log is dropped (DB version 6). | Nothing ever read it, and Erase All Data cleared it with everything else, so it recorded nothing anyone could use. | PR #119 |
| Storybook is removed. End-to-end tests run against the published demo over `file://`, with the browser's default security. | Only one spec used it, as a web server. Testing the real publish under real browser settings is the closer check. | PR #119 |

## October 2026 (SRD 013, classroom hardening)

| Decision | Why | Where |
|---|---|---|
| Students share the instructor's machine. | That is how the classroom works. One browser holds the whole class, so protecting students and the instructor from one another comes first. | SRD 013 D1 |
| The bundle ceiling is raised from 40 KB to 100 KB gzip. A ceiling stays. | Content runs from local disk, so size does not matter. The ceiling still catches an accidentally bundled dependency. | SRD 013 D2, NFR-01 |
| Full-text search is removed from the template. | Search results showed quiz answers, and testing content does not need search. | SRD 013 D3, ANS-01 |
| Answers are encoded at publish time (`qd1:`), with the key in the page. | Plain answers were readable in view-source and in a text editor. This is obfuscation, not secrecy, and the docs say so. | SRD 013 WP3 |
| The idle timeout is 10 minutes, not 30. | The next student at a shared machine must not inherit a session. | SRD 013 SEC-09 |
| Export CSV does not ask for the password again. Erase All Data and Reset PIN do. | Export is routine and harmless to the data. The two destructive actions are not. | SRD 013 Q3, SEC-03, SEC-04 |
| Release builds obfuscate stored records. Reversed December 2026: see above. | A student opening DevTools should not see names and answers at a glance. | SRD 013 SEC-08 |
| Authors cannot run commands, so nothing in the publish path may need one. | Authors only have Oxygen. | SRD 013 §10 |

## September 2026 (consolidation)

| Decision | Why | Where |
|---|---|---|
| Visual regression testing (Chromatic) is dropped. | It had been silently broken since the June 2026 refactor, with its failures masked in CI. CI still proves the stories compile. Playwright screenshot checks are the suggested replacement, not yet built. | [Audit §6](../../PROJECT_STATE.md) |
| Stored-data protection is called obfuscation everywhere a person reads it. | The key is derived from the publication title, which is on every page. Calling it encryption misleads reviewers. | [Security controls §6](../../SECURITY.md#6-stored-data) |
| Login reveals whether a service ID already has an account. | A first-time user faced a Login button that could never work. Anyone at the keyboard can read the database anyway. | [Security controls, account enumeration](../../SECURITY.md#account-enumeration) |

## November 2025 (original design)

| Decision | Why | Where |
|---|---|---|
| Docs change in the same pull request as the behaviour they describe, with a read-through before each release. A test compares the facts that can be compared. There is no CI rule that code changes must touch docs. | Pages drifted before because updating them was nobody's step. A hard rule would block changes that need no docs, and teach people to work round it. | Asked for by the project owner, 23 Dec 2026. [Keeping the docs current](keeping-current.md) |
| Offline-first: everything runs from `file://` with no network. | The target network is air-gapped. | Constitution I in [`.specify/memory/constitution.md`](../../../.specify/memory/constitution.md) |
| Progressive enhancement of unmodified DITA output. | Authors keep their normal workflow, and pages still read without JavaScript. | Constitution II |
| Lit 3 web components in Shadow DOM. | Small runtime, and no style leaks into or out of the WebHelp page. | [Architecture and design](design.md#why-it-is-built-this-way) |
| IndexedDB for records, sessionStorage for the session and cache. | Both work from `file://` with no setup. sessionStorage ends with the tab. | [Architecture and design](design.md#stored-data) |
| Configuration through hidden `<span>` elements written by the template. | One plain `<script>` tag with no attributes, and settings an author can change per publication. | Constitution VII |
| Identity is claimed, not verified: a service ID plus a 4-digit PIN. | There is no directory to check against offline. The PIN stops casual impersonation. | [Spec 004](../../../specs/004-student-pin-auth/spec.md) |
