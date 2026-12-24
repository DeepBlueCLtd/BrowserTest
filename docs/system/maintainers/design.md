# Architecture and design

How BrowserTest is built, and why. Checked against `src/` and the template on 23 December 2026. It replaces three
older documents (Technical design, Architecture flows and Data contracts), now in
[`docs/history/`](../../history/). Where this page and the code disagree, the code is right.

## Shape of the system

One script, `sonar-quiz.iife.js`, is loaded by every page of an Oxygen WebHelp publication. It
finds the tables authors marked, upgrades them in place, and adds the login and instructor panels.
There is no server, network call or dynamic import, so it runs from `file://`.

```mermaid
flowchart TD
    accTitle: Layers of the system
    accDescr: The published page is read by the start-up code, which runs the table enhancers and adds the panels. Both use the services, which read and write IndexedDB and sessionStorage.
    page["Published page<br/>quiz and analysis tables, hidden settings"]
    init["Start-up, src/init/"]
    enh["Table enhancers, src/enhancers/"]
    comp["Panels and dialogs, src/components/"]
    serv["Services, src/services/"]
    idb[("IndexedDB<br/>student records")]
    ss[("sessionStorage<br/>session and progress cache")]
    page --> init
    init --> enh
    init --> comp
    enh --> serv
    comp --> serv
    serv --> idb
    serv --> ss
```

| Layer | Holds |
|---|---|
| `src/init/` | `bootstrap.ts` (start-up order), `component-injector.ts`, `event-coordinator.ts`, `session-coordinator.ts` (idle timeout), `global-styles.ts` |
| `src/enhancers/` | Upgrades of `table.qd-quiz` and `table.qd-analysis`, saving, instructor overlays, page badges |
| `src/components/` | 23 Lit elements, all named `qd-*`. Every dialog is built on `qd-modal`, a native `<dialog>` |
| `src/services/` | Parsing, answer encoding, page state, scores, session, sign-in (`auth/`) and storage (`storage/`) |
| `src/config/` | Reading the hidden settings, the help text, and the walkthrough's notes |

A second script, `course-map/layout.js` in the template, arranges the page. See
[The layout script](#the-layout-script).

## Start-up

`src/index.ts` runs on `DOMContentLoaded`, reads the settings and calls `bootstrap()`, which works
in this order:

1. Add the global styles for upgraded tables.
2. Open IndexedDB. A missing `#qd-db-name` stops everything here, with an error in the console.
3. Check any stored instructor password again, before anything asks "is this an instructor?".
4. Start the event and session coordinators.
5. Add `qd-login`, `qd-status` and `qd-instructor` to the panel host, and `qd-walkthrough` to the top
   of the page if there is a panel host. Each shows or hides itself.
6. Upgrade the tables **without** controls: read the answers into memory, decode them, and remove
   them from the page.
7. Label the page links with progress badges.
8. If a student is already logged in, upgrade the tables again with controls. If an instructor is,
   put the answers back.

### Settings

The template writes each setting into every page as a hidden `<span>`
(`dita/template/xslt/inc/customHeader.xsl`), read by `src/config/dom-config-reader.ts`.

| Span | Meaning |
|---|---|
| `#qd-db-name` | IndexedDB name. Required |
| `#qd-status-container` | Selector for the panel host. Default `.wh_top_menu_and_indexterms_link`. If it matches nothing, no panel appears. The layout script points it at its own panel area, which it leaves out of pages outside the assessment. The idle logout still runs there |
| `#qd-title-selector` | Selector for the publication title. Default `.wh_publication_title .title` |
| `#qd-instructor-hash` | SHA-256 of the instructor password, 12 or 64 hex characters. Without it there is no instructor access |
| `#qd-answer-key` | Key for the published answers, 13 different capital letters |
| `#qd-question-total` | Quiz questions in the publication, counted at publish time. May be empty |
| `#qd-course` | The course's pages, with their question, analysis field and gram counts. Written by `courseList.xsl` and read by the layout script only |

The **publication title is the release**: it is part of every storage key. It always comes from the
page, never from a form.

### What the page must contain

| Mark | Meaning |
|---|---|
| `table.qd-quiz` | A quiz: three columns, Question, Answer, Detail. Options are an `<ol>` in Detail, and the answer is the option's number, from 1. For a numeric question Detail holds the tolerance |
| `table.qd-analysis` | A worksheet. Cells with class `interactive` can be edited |
| `a.quizPageBtn` | A page link that shows its progress: Not started, In progress or Complete |

"One quiz table and one analysis table per page" is an authoring rule, not something the script
enforces. Authoring errors go to the console; there is no message on the page. The publish stops
on answers it cannot encode, which catches most of them earlier.

### The layout script

`dita/template/course-map/layout.js` runs before the quiz script. It moves what Oxygen published into
the course list (on the assessment's own pages only), the steps and the instructor's class table, and leaves login, marking and saving to
the quiz script. If it does not load, the page is an ordinary Oxygen page and the quiz still works.

It is tied to the quiz script in five places, none of them checked by TypeScript:

- It listens for `qd:` events and reads the progress cache in sessionStorage.
- It reads student records from IndexedDB itself, for the class table. It never writes them.
- It decodes stored answers (`qs1:`) with its own copy of the key in
  `src/services/storage/`. Change one and you must change the other.
- It adds styles to the panels from outside their Shadow DOM, so a renamed class or element in
  `src/components/` can break the look without failing a unit test.
- The walkthrough's notes (`src/config/walkthrough-content.ts`) point at parts it makes, by `.lx-` class.
  Rename one and the note loses its outline.

The [template notes](../../../dita/template/README.md) list its files.

## Logging in

```mermaid
sequenceDiagram
    accTitle: Student login
    accDescr: The login panel asks the sign-in service to check the PIN. On success a session is created, the progress cache is rebuilt from IndexedDB, and the tables on the page get their controls.
    actor S as Student
    participant L as qd-login
    participant A as Sign-in service
    participant D as IndexedDB
    participant C as Event coordinator
    participant T as Tables
    S->>L: Name, service ID, PIN
    L->>A: loginStudent
    A->>D: Read the record
    alt New ID, or PIN was reset
        A->>D: Store the new PIN verifier
    else Known ID
        A->>A: Check PIN, lock after 3 failures
    end
    A-->>L: Accepted
    L->>L: Start the session
    L->>C: qd:login
    C->>D: Load record, rebuild the cache
    C->>T: Add answer controls
```

- A new student types the PIN twice before anything is stored.
- **Instructor login** checks the password against `#qd-instructor-hash`, creates a session with the
  service ID `INSTRUCTOR`, and emits `qd:login` with `role: 'instructor'`. The tables then get their
  answers back from memory.
- `qd:login` is emitted **twice** at each login: once by `SessionService` and once by the panel, and
  only the panel's carries `role`. A listener must cope with both.
- On later pages there is no login: start-up finds the session and carries on.

### Session and timeout

```mermaid
stateDiagram-v2
    accTitle: Session life
    accDescr: A session starts at login. Activity keeps it alive. After nine idle minutes a warning appears, and after ten the session ends.
    [*] --> LoggedOut
    LoggedOut --> Active: login
    Active --> Active: activity
    Active --> Warning: 9 minutes idle
    Warning --> Active: activity, or Stay logged in
    Warning --> LoggedOut: 10 minutes idle
    Active --> LoggedOut: logout
```

Clicks, keys, scrolling, mouse movement and focus moves count as activity. When a session times
out, `qd:session-expired` is left in sessionStorage so that the login form can say why.

## Walkthrough

`qd-walkthrough` shows the introduction, in two phases ([spec 014](../../../specs/014-intro-walkthrough/spec.md)).
Its notes are in `src/config/walkthrough-content.ts`.

- **Before login** nobody is known, so the result waits in `qd/walkthrough` in sessionStorage. At
  login it is written to that student's record. The second part's result is held there too until it is
  saved, so leaving the page at once does not lose it.
- **After login** it is offered if the record has no result for that phase, once `qd:cache-rebuild`
  says the record exists.
- Results are `completed`, `skipped` or `closed`. A later one replaces an earlier one, but never a
  `completed`.

## Saving an answer

```mermaid
sequenceDiagram
    accTitle: Saving a quiz answer
    accDescr: The table enhancer validates the answer in memory, writes it to IndexedDB in one transaction, refreshes the progress cache, marks the cell and then announces the change with events.
    actor S as Student
    participant Q as Quiz table
    participant V as Storage service
    participant D as IndexedDB
    participant P as Panel and badges
    S->>Q: Chooses or types an answer
    Q->>Q: Wait 200 ms, check against the answer in memory
    Q->>V: Change this record
    V->>D: Read, change and write in one transaction
    D-->>V: Saved record
    V-->>Q: Saved record
    Q->>Q: Refresh the progress cache
    Q->>Q: Show Correct or Incorrect
    Q->>P: qd:answer-saved, qd:state-changed
```

- An answer is **committed**, and counts as a try, when a mouse picks an option, when Enter is
  pressed, or when the control is left. Typing a number saves it without counting a try or showing a
  verdict.
- Each question keeps the latest answer, the number of tries, and whether the first try was right.
- Analysis cells follow the same path, with a 500 ms wait and only `qd:analysis-saved` at the end.
- **Every change goes through `updateStudentRecord`.** Loading, changing and saving in separate steps
  loses answers when two saves overlap, in one tab or two.

### Page state

`calculatePageState` in `src/services/state-calculator.ts`:

| State | Colour | When |
|---|---|---|
| `unstarted` | Red | No question answered and no analysis cell filled |
| `complete` | Green | Every question right, and every analysis cell filled |
| `incomplete` | Amber | Anything between |

## Stored data

The types are in [`src/types/contracts.ts`](../../../src/types/contracts.ts), which is frozen:
change it only with a version bump and a changelog line in its header. The
[data inventory](../security/data-inventory.md) lists every item stored, in what form, and how it is
removed.

- **IndexedDB** has one store, `students` (`DB_VERSION` 6), with no indexes. The key is
  `qd/{release}/u{serviceId}`. An upgrade drops anything earlier versions created. If the database
  cannot be opened within 5 seconds, or lacks its store, it is **deleted and created again**.
- **A record** holds the student's name, totals, PIN verifier and walkthrough results, and one entry per page. A page
  entry holds the answers, the page state and any analysis cells.
- **A page is known by its file name**, without folder or extension (`gram-1`). Two pages with the
  same file name in different folders share one entry, so quiz pages need unique file names.
- **An analysis cell** is keyed by its position and a hash of its published content
  (`R2C4#f:1a2b3c4d`). Moving a cell in the source orphans what students typed there.
- **sessionStorage** holds the session and a progress cache, both per tab. The cache is rebuilt from
  IndexedDB at login and after every save.
- Open tabs do not tell one another about changes.

## Events

Everything is a `CustomEvent` in the `qd:` namespace, listened for on `document`. Panels dispatch on
themselves and the event bubbles up; services and enhancers dispatch on `document`.

| Event | Sent when | Acted on by |
|---|---|---|
| `qd:login` | A student or instructor logs in (twice, see above) | Coordinators, tables, all panels |
| `qd:logout` | Logout or timeout | Tables, all panels, badges |
| `qd:answer-saved` | A quiz answer is stored | `EventCoordinator` |
| `qd:state-changed` | A page's state may have changed | Status panel, badges |
| `qd:cache-rebuild` | The cache is ready after a login | Status panel, badges, walkthrough |
| `qd:analysis-saved` | An analysis cell is stored | Nothing yet |
| `qd:instructor-show-answers`, `qd:instructor-hide-answers` | The instructor uses the tick box | Quiz and analysis tables |
| `qd:instructor-unlock`, `qd:instructor-lock` | Instructor mode starts or ends from the toolbar | Logging only |
| `qd:data-cleared` | Erase All Data has finished | Instructor panel, `EventCoordinator` |
| `qd:walkthrough-start` | A help popup's **Show the walkthrough** is pressed | Walkthrough |
| `qd:data-restored` | A backup was restored | Instructor panel |
| `qd:session-expired` | The idle timeout ends a session | Nothing; the login form reads the stored flag |
| `qd:cache-update`, `qd:cache-clear`, `qd:badge-update` | Follow the events above | Nothing. They could be removed |

Some events stay between a component and its parent: `qd:pin-created`, `qd:pin-verified`,
`qd:pin-reset`, `qd:lockout-expired`, `qd:stay-logged-in`, `qd:help-open`, `qd:modal-close`,
`qd:confirm`, `qd:cancel` and `qd:password-submit`. `qd:storage-error` is declared in the contracts
but never sent: a failed save is only logged.

## Look

Pages are always dark, to match GramFrame. Panels draw in Shadow DOM, so page styles cannot reach
them. Every colour and the font come from a `--qd-*` custom property, which can.
`dita/template/browsertest-theme.css` lists them all; a unit test fails on a colour written directly
in `src/`. Browsers do not pass the font to buttons and fields, so a component that draws one includes
`controlFont` (`src/components/control-font.ts`) or says `font: inherit` itself; the same test checks that.

In the page (`dita/template/course-map/models/`), the solid accent colour is for the next thing to
press: **Login**, **Next**, **Carry on**. The current page and step are marked more quietly, with a
tint, an edge or accent text. The question is the largest text on a student's page.

## Why it is built this way

| Choice | Reason |
|---|---|
| Custom events between parts | A new part can listen without changing the sender, and every event shows in developer tools |
| sessionStorage as the cache | It can be read without waiting, and ends with the tab |
| CSS classes to mark tables | Authors can set them in Oxygen, and the page still reads without JavaScript |
| Shadow DOM for panels | No style leaks into or out of the WebHelp page |
| One script, built as an IIFE | It loads from `file://` with one plain `<script>` tag |

The [decision log](decisions.md) has the rest, with who decided and when.

## Limits set by the design

- The script must stay under 100 KB compressed (`npm run size-check`).
- Browsers: Chrome or Edge 96 and later. Not Firefox: it gives every `file://` page its own storage, so
  the script shows a message there and takes no login (`src/utils/browser-support.ts`).
- Debug logging is off. `SonarQuiz.setDebugMode(true)` in the console turns it on. `window.SonarQuiz`
  has only that, `VERSION` and `BUILD_ID`. It is not an API.
