# BrowserTest at a glance

One page for anyone deciding whether to use, fund or approve BrowserTest.

## What it is

BrowserTest adds quizzes and worksheets to training pages that are already published from Oxygen
XML. Authors keep writing ordinary DITA tables. When the course is published, those tables become
self-marking questions and analysis sheets, with a login for each student and a set of tools for
the instructor.

It is a single script inside the published pages. There is no server, no installation and no
network connection: the course is a folder of files, opened in Chrome or Edge.

## What each person gets

| Person | What it does for them |
|---|---|
| Student | Logs in with a name, service ID and PIN, answers questions, sees at once what was right, and picks up later where they stopped |
| Instructor | Sees every student's answers on the page, scores for the course, and who was right first time. Exports to a spreadsheet and saves backups |
| Author | Writes and publishes in Oxygen as before. No programming and no extra software |

## Where it fits, and where it does not

| Good fit | Not a fit |
|---|---|
| Classrooms with no network, sharing one machine | Students working on separate machines who need one set of results |
| Practice, and tests run under supervision | Unsupervised or remote examinations |
| Multiple-choice and numeric questions, and typed analysis sheets | Automatic marking of written answers. The instructor reads those |

## Limits to accept before using it

- **Answers are hidden, not locked.** They travel with the pages, so a student with the right
  skills and enough time at the machine could decode them. Supervision covers that risk; the
  software cannot. The project owner accepted this in December 2026.
- **Results live in one browser on one machine.** If its data is cleared, the results are lost unless
  the instructor has saved a backup file.
- **Identity is what the student types.** There is no staff list to check a service ID against.
- **Students may retry.** The score to use for a test is "right first time", which is recorded
  separately.

The [reviewer summary](security/index.md) sets out these limits, the evidence and the remaining
risks in full.

## Where it stands (December 2026)

- **Built and tested, not yet in use.** The planned features are complete, and automated checks run
  on every change.
- **Accessible, with two checks left.** It is built to WCAG 2.1 AA and has been checked with a Linux
  screen reader, but on the layout before this one. Repeating that check, and one with NVDA on a
  classroom Windows machine, are still to do before version 1.
- **Its layout is settled.** The course is listed on the left, students take one question at a time,
  and instructors get a table of where the class is getting stuck. Pages are always dark, to match
  the gram viewer.

## See for yourself

- [The demo course](../../dita-demo/index.html). Open **Assessment** and log in with any name, a service ID such as `AB1234`
  and any 4-digit PIN. The instructor password is `pwd`.
- [The demo with an invented class](https://deepbluecltd.github.io/BrowserTest/main/sample-class/page-index.html),
  to see the instructor's views with results in them.
- [The slide walkthrough](../walkthrough/index.html): every screen in order, with notes.
