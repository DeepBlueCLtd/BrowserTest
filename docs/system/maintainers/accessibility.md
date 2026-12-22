# Accessibility audit and statement

Target: **WCAG 2.1 AA** in Chrome or Edge on the classroom machine. This page records what has
been checked, what was fixed, and what is still open. Update it after every audit.

## Audit of 20 December 2026: real screen reader

How it was done: **Orca 46** (the GNOME screen reader) with headed Chrome, driven by real key
presses, on the published demo; what Orca said was read from its speech log. Also axe-core
(WCAG 2.2 AA and best practice) on every page and every state reached, keyboard-only journeys,
reflow at 320 px, Windows High Contrast (forced colours) and WCAG text spacing. Full report,
transcripts and scripts are kept outside the repository with the project. Orca is not NVDA, so
[Still to check by hand](#still-to-check-by-hand) still applies.

### Found and fixed

| # | WCAG | Finding | Fix |
|---|---|---|---|
| F1 | 3.3.4, 2.1.1 | Arrow keys on a closed MCQ drop-down saved an attempt for every option passed, so keyboard users lost "right first time". | Keyboard steps are held; the answer commits on Enter or on leaving the control. Mouse picks commit at once. |
| F2 | 1.3.1, 4.1.2 | Every analysis cell was named after the bearing value. | Each cell is named by its row's first label cell and its column header. |
| F3 | 2.4.7 | The numeric answer box and analysis cells had no focus ring. | A 2 px `--qd-color-primary` outline on `:focus-visible`. |
| F4 | 4.1.3, 3.3.1 | "Incorrect password" in the instructor dialog was not announced. | The error is an alert, and the field is `aria-invalid` and described by it. |
| F5 | 1.4.1 | Page badges were colour only, and vanished in High Contrast. | Each link says "Not started", "In progress" or "Complete" in a bordered pill. |
| F6 | 2.2.1 | The 10-minute idle logout had no warning, and screen-reader reading did not count as activity. | A warning with **Stay logged in** a minute before; focus moves count as activity. |
| F7 | 1.4.3 | Muted text and ✓/✗ marks in the instructor's answer view were below 4.5:1. | `--qd-color-text-muted` default `#555`; strong success/danger defaults; marks have text for screen readers. |
| F8 | 1.3.1, 2.4.6 | Student search box unlabelled; every row button just "Reset". | Search labelled; buttons named "Reset PIN for <name>". |
| F9 | 2.5.8 | Help and build-info icons were under 24 × 24 px. | 24 × 24 px; build info is a real button with its tooltip as description, closed by Escape. |
| F10 | 1.4.10 | The login header overflowed at 320 px. | Header and form wrap. |
| F11 | 1.4.10 | The Reset PIN dialog was 400 px wide at 320 px. | Width capped at the screen. |
| F12 | 3.3.2, 1.3.1 | Login fields had placeholders and `aria-label` but no visible labels. | Visible labels: Name, Service ID, PIN (4 digits), Confirm PIN. |
| F13 | 3.3.1 | A disabled Login button gave no reason. | Login stays enabled; an invalid submit announces the problems and focuses the first bad field. |
| F14 | 1.3.1 | The Erase All Data dialog's warning was not read when it opened. | The confirm field is described by the warning text. |
| F15 | 4.1.3 | A numeric verdict was announced on every keystroke. | Verdicts are styled and announced only when the answer is committed. |
| F16 | 1.4.3, 2.5.8 | The red row buttons in instructor tables were small and low contrast. | Strong danger colour, 24 px high. |
| F17 | 1.3.1 | The masked service ID was read as "star star 5555". | Read as "ID ending 5555". |

Dialogs no longer fade in when the user asks for reduced motion. `tests/e2e/accessibility-audit.spec.ts`
checks each finding, with axe (WCAG 2.2 AA) in the states the earlier run missed: correct answers,
open dialogs, the idle warning, High Contrast.

### Still open (not in this project's code)

- GramFrame and Oxygen's own chrome (the protection banner landmark, tile reflow) carry the issues
  listed above and in the report; they are fixed upstream or in the template, not here.
- Several dark trial looks in the style options (PR 120) fail contrast on the started-page tiles
  and the danger-button hover. Choose a look before fixing them.
- The sample's welcome page image has no useful alt text (DITA source).
- The new layout (22 December 2026) has passed axe and the keyboard tests, in Chromium only. The
  screen-reader run above was on the old layout and needs repeating on this one.

## Audit of 18 December 2026 (issue #124)

How it was done: the published demo (`dita-demo/`) was driven in headless Chrome by Playwright
through the student and instructor journeys. That covered keyboard-only use, focus after each
step, Escape on dialogs, reflow at 320 and 640 CSS px (400% and 200% zoom on a 1280 px screen),
and axe-core on states that the existing run did not reach.

**Not done yet: a screen reader.** No NVDA or JAWS testing was possible in the build
environment. See [Still to check by hand](#still-to-check-by-hand).

### Found and fixed

| WCAG | Finding | Fix | Test |
|---|---|---|---|
| 1.4.3 Contrast | "✓ Correct" feedback text was 4.3:1 on its green cell. The axe run only answered questions wrongly, so it never saw this state. | `--qd-color-success-strong` default darkened from `#1e7b34` to `#1a6b2d` (5.3:1) | `accessibility-keyboard.spec.ts` |
| 1.4.10 Reflow | At 320 px the student status panel ran off-screen and cut Logout in half. The instructor toolbar was twice the screen width. | Status rows and the instructor toolbar wrap | `accessibility-keyboard.spec.ts` |
| 2.4.3 Focus order | After logging in (student or instructor), focus fell back to the top of the page, so keyboard users had to tab back through the WebHelp header. | Focus moves to the status panel or the instructor toolbar, which are named regions, but only when focus has been lost | `accessibility-keyboard.spec.ts`, unit tests |

### Checked and passing

- The login form and the quiz controls can be reached and used with the keyboard, in a sensible
  tab order. MCQ answers can be changed with the arrow keys, and Enter submits the forms. The
  instructor toolbar is made of native buttons and a checkbox, all of which are focusable.
- The instructor login and scores dialogs take focus when they open. Escape closes them and puts
  focus back on the button that opened them. A dialog moves focus to its first field one frame
  after opening, unless the user has already moved into one of its fields.
- After **Create**, the student login moves focus to the PIN field for the repeated PIN, and back
  there again if the two PINs do not match.
- The scores dialog and the instructor's index page have no WCAG A/AA findings from axe-core.
- At 640 px (200% zoom) the quiz page does not scroll sideways.
- Quiz controls are named after their question, and results are shown by text and icon as well as
  colour (SRD 013 A11Y-01 to A11Y-03).

### Known issues, not fixed

| WCAG | Issue | Why not fixed |
|---|---|---|
| 1.4.10 Reflow | On the assessment index page, at 320 px the WebHelp link tiles are wider than the screen. | The tiles' style is in the publishing template (`dita/template/*.css`), so the fix needs an Oxygen republish to check. Tracked as an open item. |
| Best practice | The "COMMERCIAL IN CONFIDENCE" banner is a second `banner` landmark (axe, moderate). | It is Oxygen's own protection banner, not this project's code. |
| 2.4.7 Focus visible | Login and password fields show focus by a blue border and a very faint ring. That is visible, but weak. | It meets 2.1 AA. The ring was strengthened (`--qd-color-focus-ring` default 0.45 alpha) on 20 December. |
| 1.4.10 Reflow | At 320 px a long MCQ option is cut off in the closed drop-down. | The full text shows when the list opens. Narrow drop-downs behave like this in every browser. |

## Still to check by hand

Do these on a classroom machine with **NVDA** and Chrome or Edge before v1:

1. Student login: are the labels, the hint and errors ("Incorrect PIN…") read out?
2. Quiz page: is each answer control read with its question? Is "Correct" or "Incorrect" announced
   after an answer is chosen (live region)?
3. Analysis table: is each editable cell read as an edit field named after its row?
4. Instructor: are the scores table headers read with each cell? Is the Erase All Data dialog
   read in full when it opens?
5. Windows High Contrast mode: are the page state labels and the "✓ / ✗" marks still clear?
6. MCQ with NVDA in browse and focus mode: does arrowing through options save nothing until
   Enter or Tab (F1)?

Record the result here, with the NVDA and browser versions.
