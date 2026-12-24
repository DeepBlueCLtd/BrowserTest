# 014: Introductory walkthrough

**Asked for by the project owner, 24 December 2026:** "Let's create an introductory walkthrough. It
will have to be in two phases, one for before login, and one for after login, so that we can track
which users have elected to close/skip/complete the walkthrough."

Not to be confused with `docs/walkthrough/`, the slides of screenshots for stakeholders.

## Why two phases

Before login the system does not know who is at the keyboard, so nothing can be recorded. The first
phase is short, covers only logging in, and its result is held in the tab until a student logs in. It
is then written to that student's record. The second phase starts after login and is recorded directly.

## Requirements

| ID | Requirement |
|---|---|
| FR-01 | Before login, an assessment page offers the first phase: a welcome, name and service ID, PIN, and the button to press. |
| FR-02 | After login, a student with no recorded result is offered the second phase: a welcome, the course list, answering, and progress with help and logout. |
| FR-03 | Every note has a way out. The welcome has **Skip**; later notes have **Back** and **Next**; the last has **Done**; all have a close button (×), and Escape does the same. |
| FR-04 | Results are `completed` (reached Done, or logged in part-way through the first phase), `skipped` (pressed Skip) and `closed` (× or Escape, with the note reached). |
| FR-05 | The student who logs in without touching the first welcome has made no choice, and nothing is recorded for that phase. |
| FR-06 | Each phase is offered to a student until they choose. After that it starts only when they ask, from the help popup. |
| FR-07 | A later result replaces an earlier one, except that `completed` is never lost. |
| FR-08 | The walkthrough never blocks the page: login, answers and links work while it shows, and it does not take the focus when it appears by itself. |
| FR-09 | Moving to another page carries on at the same note. Logout forgets the last person's place and offers the first phase again, as the next person may be new. |
| FR-10 | View All Scores shows each student's result for each phase. Export CSV has a row for each, with kind `walkthrough`. No column is added or moved. |
| FR-11 | Instructors are never shown it, and nothing is recorded for them. |
| FR-12 | If a note's part of the page is missing or hidden, the note still shows, without an outline. A failed save never stops the student working. |

## Stored data

`StudentRecord.walkthrough`, optional, so older records and backups still read:

```ts
{ login?: WalkthroughMark; course?: WalkthroughMark }
WalkthroughMark = { outcome: 'completed' | 'skipped' | 'closed'; step: number; steps: number; at: string }
```

The place reached is in sessionStorage, `qd:walkthrough`, until logout.

## Known limits

- A returning student sees the first welcome again after someone logs out, because the system cannot
  know who they are until they log in. They can ignore it and log in; it then goes away.
- On a shared machine, one person could close the first phase and another log in. The result is
  recorded against whoever logs in.
