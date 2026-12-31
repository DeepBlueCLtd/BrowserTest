# Student and instructor guide

What students and instructors see in a published course, and what each control does. The
screenshots come from the [demo publication](../../../dita-demo/index.html) and the
[slide walkthrough](../../walkthrough/index.html), which has a note on every screen.

The course runs in Chrome or Edge (version 96 or later), opened from the local disk. It does not run
in Firefox, which keeps each page's logins and answers apart; there, a message asks for Chrome or Edge. Nothing is sent over a network. Everyone in the class uses the same machine and the
same browser, so everyone's work is in one place.

## For students

### Logging in

Open **Assessment**. The login panel is at the bottom left, under the list of the course, on every
page of the assessment. Enter your name, your service ID (2 to 10 letters and digits) and a 4-digit PIN.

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

### The walkthrough

A short walkthrough explains the course, in two parts. Before you log in, a card beside the login panel
offers to show you how. If you know already, just log in. After your first login, a second card shows
you the course list, how to answer, and where to find your progress, help and **Logout**.

- **Show me** starts it, and **Next** and **Back** move through it. **Skip**, the **×** or Escape
  closes it. The page works as usual while it is open.
- The second part is offered until you finish, skip or close it. To see it again, press **?** beside your name,
  then **Show the walkthrough**.
- Your instructor can see whether you finished, skipped or closed each part.

![The walkthrough's second part, pointing at the course list](../../walkthrough/img/25-intro-course.png)

### Finding your way

The course is listed on the left of every assessment page. Once you are logged in, the page you are
on opens out into its steps: the analysis, if it has one, then each question. You see one step at a time.

- **Next** checks an answer you have typed but not left, then moves on. After the last step it opens
  the next page. **Back** goes to the step before.
- Choose any step or page from the list, in any order.
- The other parts of the publication, such as the home page, have no course list and no login panel.
  You stay logged in while you read them; choose **Assessment** to come back or to log out.
- **Show the whole page** shows every question together. **One step at a time** goes back.
- On a page with a gram, the gram stays in view with the step beside it, or beneath it on a smaller
  screen. The list folds away there to make room, taking your name and **Logout** with it: press
  **»** to bring it back.

### Answering questions

Before you log in, quiz pages show the questions with a note to log in first. Once logged in:

- **Multiple choice:** pick an option. With the mouse the result shows at once: **✓ Correct** or
  **✗ Incorrect**. With the keyboard, the arrow keys only move between the options; the answer
  counts when you press Enter or Tab away, so browsing is not a wrong first try.
- **Numbers:** type the value and move out of the field. An answer within the author's tolerance
  is correct. Text that is not a number is not saved, and you are told why.
- You can try again. Every try is kept, and the instructor sees how many you needed and whether
  the first was right.

![A multiple-choice quiz with its steps in the list on the left](../../walkthrough/img/05-mcq.png)

### Analysis tables

Some pages have a table you type into directly. Your entries save as you type. A page can mix an
analysis table with quiz questions.

### Progress

The panel at the bottom left shows how many questions you have answered and how many are right, for
example "12 of 40 answered · 9 correct". The figures are for the whole course, not just the page
you are on.

Each page in the list has a circle, and a count of what you have answered or filled in:

| Circle | Meaning |
|---|---|
| Empty | Not started |
| Half full | Started, with a question unanswered or wrong, or an analysis field empty |
| Full | Every question right and every analysis field filled |

The contents page shows the same as a square for each question, solid when right and struck through
when wrong, and a button for the next page with something left to do.

### Logging out, and the time limit

Log out when you finish, so the next person does not use your session. **Logout** is on the
assessment pages only: from any other page, go back to **Assessment** first.

If nobody touches the page for 10 minutes, the session ends by itself, and the login form says so. A
minute before that, a notice asks whether you are still there: press **Stay logged in** to carry on.
Your answers are kept either way.

## For instructors

### Logging in

Choose **Instructor** in the login panel and enter the instructor password. Wrong passwords make
you wait a little longer each time. The instructor toolbar then replaces the student panel.

Log out before you leave the machine. While you are logged in, a student at the keyboard has
your powers, and could read your password from the browser's developer tools.

### On each page

- The right answer is marked on every question, with its tolerance if it has one.
- Choose a question or the analysis under the page's name in the list to go to it. It gets an outline.
- **Show current answers** counts the class's choices on each option, says how many were right first
  time, and lists every student under the question: their name, the last four
  digits of their service ID, their answer and when they gave it. Green is right and red is wrong.
- On analysis tables, each student's entry appears in the cell it belongs to, with the time it was
  written.

![The instructor view of a quiz, with each student's answer under the question](../../walkthrough/img/15-student-answers.png)

- On a page with a gram, the class's analysis and answers are to the right of the gram. Buttons at
  the top go to either part, and **Hide list** makes more room.

### Across the course

- The contents page opens with **Where the class is getting stuck**: every student against every
  page, with the share of questions they got right first time. The brighter the cell, the more help is
  needed. The list on the left gives the whole class's figure for each page.
- **View All Scores** lists each student with questions answered, correct (with the base of every
  percentage stated), right first time, and analysis cells filled. Expand a student to see each
  page.
- Its **Walkthrough** column says how each student left the two parts of the
  [walkthrough](#the-walkthrough): completed, skipped, or closed, with the note they had reached. A dash
  means they made no choice, such as a student who logged in without touching the first card. The first part's
  result goes to whoever logs in next, so on a shared machine it can be someone else's choice.
- **Export CSV** downloads every answer, analysis entry and walkthrough result, one row each, for a
  spreadsheet. The **Kind** column tells them apart.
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

- **Reset PINs** clears one student's PIN. Their answers are kept. Whoever next logs in with that
  service ID sets the new PIN, so tell the student to log in straight away.
- **Erase All Data** deletes every student's records in this course's data store on this browser,
  and in any other course published with the same `qd-db-name`. You type
  `DELETE ALL DATA` and the password, then press **Delete All Data**. It cannot be undone, and it does not offer an export first,
  so save a backup (and export the CSV if you need one) before you erase.

## Limits to know

- The data lives only in this browser on this machine. Clearing the browser's data, or using a
  different browser or machine, starts again from nothing, unless the instructor has saved a
  backup file to restore.
- Two tabs open at once do not update each other until the page is reloaded.
- The controls stop casual cheating, not a determined student left alone with the machine.
  Supervise tests, and use the [test-day checklist](test-day.md).
