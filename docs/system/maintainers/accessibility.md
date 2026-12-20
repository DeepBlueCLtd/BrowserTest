# Accessibility audit and statement

Target: **WCAG 2.1 AA** in Chrome or Edge on the classroom machine. This page records what has
been checked, what was fixed, and what is still open. Update it after every audit.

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
| 2.4.7 Focus visible | Login and password fields show focus by a blue border and a very faint ring. That is visible, but weak. | It meets 2.1 AA. Strengthen the ring if 2.2's focus-appearance rule is adopted. |
| 1.4.10 Reflow | At 320 px a long MCQ option is cut off in the closed drop-down. | The full text shows when the list opens. Narrow drop-downs behave like this in every browser. |

## Still to check by hand

Do these on a classroom machine with **NVDA** and Chrome or Edge before v1:

1. Student login: are the labels, the hint and errors ("Incorrect PIN…") read out?
2. Quiz page: is each answer control read with its question? Is "Correct" or "Incorrect" announced
   after an answer is chosen (live region)?
3. Analysis table: is each editable cell read as an edit field named after its row?
4. Instructor: are the scores table headers read with each cell? Is the Erase All Data dialog
   read in full when it opens?
5. Windows High Contrast mode: are the R/A/G page badges and the "✓ / ✗" marks still clear?

Record the result here, with the NVDA and browser versions.
