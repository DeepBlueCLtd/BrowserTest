# Student and instructor guide

What students and instructors see in a published course, and what each control does. The
screenshots come from the [demo publication](../../../dita-demo/index.html) and the
[slide walkthrough](../../walkthrough/index.html), which has a note on every screen.

The course runs in Chrome or Edge (version 96 or later) or Firefox (102 or later), opened from the
local disk. Nothing is sent over a network. Everyone in the class uses the same machine and the
same browser, so everyone's work is in one place.

## For students

### Logging in

The login panel is at the top of every page. Enter your name, your service ID (2 to 10 letters
and digits) and a 4-digit PIN.

- **First time:** the button reads **Create**. You type the PIN twice, and it becomes your PIN
  for this course. After you press **Create**, the cursor is already in the PIN field, ready for
  the second entry.
- **After that:** the button reads **Login**, and you use the same PIN.
- If something is wrong when you press the button, the form says what (it is read out by a
  screen reader) and puts the cursor in the first field to fix.
- Three wrong PINs lock that service ID for 30 seconds.
- Forgotten your PIN? Ask the instructor to reset it. You then set a new one at your next login.

![The login panel, with the problems listed beneath it](../../walkthrough/img/02-validation.png)

Your service ID is not checked against any list. Whoever first logs in with an ID owns that
record, so use your own.

### Answering questions

Before you log in, quiz pages show the questions with a note to log in first. Once logged in:

- **Multiple choice:** pick an option. With the mouse the result shows at once: **✓ Correct** or
  **✗ Incorrect**. With the keyboard, the arrow keys only browse the options; the answer counts
  when you press Enter or Tab away, so browsing is not a wrong first try.
- **Numbers:** type the value and move out of the field. An answer within the author's tolerance
  is correct. Text that is not a number is not saved, and you are told why.
- You can try again. Every try is kept, and the instructor sees how many you needed and whether
  the first was right.

![A multiple-choice quiz with one right and one wrong answer](../../walkthrough/img/05-mcq.png)

### Analysis tables

Some pages have a table you type into directly. Your entries save as you type. A page can mix an
analysis table with quiz questions.

### Progress

The panel at the top shows how many questions you have answered and how many are right, for
example "12 of 40 answered · 9 correct". The figures are for the whole course, not just the page
you are on.

Page links on the contents page carry a coloured dot:

| Colour | Meaning |
|---|---|
| Red | Not started |
| Amber | Started, with a question unanswered or wrong, or an analysis cell empty |
| Green | Every question right and every analysis cell filled |

Each link also says its state in words (Not started, In progress, Complete), so the colour is not
the only sign.

### Logging out, and the time limit

Log out when you finish, so the next person does not use your session. If nobody touches the page
for 10 minutes, the session ends by itself, and the login form says so. A minute before that, a
notice asks whether you are still there: press **Stay logged in** to carry on. Your answers are
kept either way.

## For instructors

### Logging in

Choose **Instructor** in the login panel and enter the instructor password. Wrong passwords make
you wait a little longer each time. The instructor toolbar then replaces the student panel.

Log out before you leave the machine. While you are logged in, a student at the keyboard has
your powers, and could read your password from the browser's developer tools.

### On each page

- The correct answers, options and tolerances appear in the quiz tables.
- **Show current answers** lists every student under each question: their name, the last four
  digits of their service ID, their answer and when they gave it. Green is right and red is wrong.
- On analysis tables, each student's entry appears in the cell it belongs to, with the time it was
  written.

![The instructor view of a quiz, with each student's answer under the question](../../walkthrough/img/15-student-answers.png)

### Across the course

- **View All Scores** lists each student with questions answered, correct (with the base of every
  percentage stated), right first time, and analysis cells filled. Expand a student to see each
  page.
- **Export to CSV** downloads every answer and analysis entry, one row each, for a spreadsheet.
  Text that could run as a spreadsheet formula is made safe.

### Backups

- **Save backup** downloads one file holding every student's records for this course, PINs
  included, so they can log in again after a restore. Save one at the end of each session.
- **Restore backup** reads a saved file back. It asks for the instructor password, refuses a file
  from another course, and never replaces a record that is newer in the browser.
- Keep backup files where you keep other class records. Anyone with one can see every answer and,
  with some effort, work out the PINs.

### Actions that change student data

These are grouped apart in the toolbar, and each asks for the instructor password again.

- **Reset PIN** clears one student's PIN. Their answers are kept. Whoever next logs in with that
  service ID sets the new PIN, so tell the student to log in straight away.
- **Erase All Data** deletes every student's records in this course's data store on this browser,
  and in any other course published with the same `qd-db-name`. You type
  `DELETE ALL DATA` and the password. It cannot be undone, and it does not offer an export first,
  so save a backup (and export the CSV if you need one) before you erase.

## Limits to know

- The data lives only in this browser on this machine. Clearing the browser's data, or using a
  different browser or machine, starts again from nothing, unless the instructor has saved a
  backup file to restore.
- Two tabs open at once do not update each other until the page is reloaded.
- A determined student with the browser's developer tools can get round any of these controls. The
  [reviewer summary](../security/index.md) says how far each one goes.
