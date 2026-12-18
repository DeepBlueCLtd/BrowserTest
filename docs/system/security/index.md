# Reviewer summary

For security and accreditation reviewers. This page states what BrowserTest claims, what it
does not claim, and where the evidence is. The detail is in the three pages after it.

Checked against the code on `main` on 18 December 2026. The system is not yet in use on the
target network.

## The system in brief

- **What it is:** a JavaScript file, `sonar-quiz.iife.js`, included in HTML training pages that
  Oxygen WebHelp publishes. It adds quizzes, worksheets, student login and instructor tools.
- **Where it runs:** in a desktop browser, from files on local disk (`file://`), on an air-gapped
  classroom machine that the students and the instructor share.
- **What it talks to:** nothing. It makes no network requests, loads nothing from outside the
  publication, and has no server. It has one runtime library, Lit 3, bundled into the file.
- **What it stores:** student names, service IDs, PIN verifiers, quiz answers with their results,
  analysis-table text, and an audit record of PIN resets. All of it stays in that browser's
  IndexedDB and sessionStorage. The [data inventory](data-inventory.md) lists every item.

## What it protects, and from whom

The realistic attacker is **a curious student at the shared machine**, perhaps with the browser's
developer tools open. Network and server attacks are out of scope by construction: there is no
network and no server. Supply-chain risk sits in the build. The script bundles one runtime
library, Lit 3, and CI checks that the script shipped in the template is exactly what the
reviewed source builds. The build tools (npm packages, pinned in `package-lock.json`) never reach
the classroom machine, but a compromised build tool could alter the script it builds.

The assets, in order: the correct quiz answers, other students' answers and names, and the
instructor role, which unlocks both and can erase the class's data.

## Intended use: real tests, under supervision

BrowserTest is used for real classroom tests as well as practice. The project owner has accepted
the risk that comes with that (see [the risk acceptance](#accepted-risk-obfuscated-answers)
below). The design rests on two practices that authors are told to follow:

- **Score on "right first time".** Students may retry a question as often as they like, which
  helps learning. The instructor sees each student's attempts and whether the first was right, and
  that figure is the test score.
- **Run tests under supervision.** The answers are on the student's machine, obfuscated with a key
  that is also in the page. Obfuscation stops a student reading answers at a glance, in the page,
  its source or a text editor. It does not stop a student who reads the script or uses the
  browser's developer tools to decode them. Supervision is what closes that gap.

A reviewer should judge it as suitable for supervised tests on a classroom machine, and not for
unsupervised or high-stakes assessment, where a determined student has time to decode answers.

### Accepted risk: obfuscated answers

On 18 December 2026 the project owner accepted the risk of shipping quiz answers obfuscated rather
than protected. Answers in the published pages are encoded with a key that is also published in
the page, and stored answers with a key in the script. Anyone who reads the script can reverse
both. The alternative, keeping answers off the student's machine, would need a server, which the
air-gapped, offline design rules out. The acceptance is recorded in the
[decision log](../maintainers/decisions.md).

## The central limitation

**Every control is client-side.** The student controls the machine, the browser and the files.
Anyone willing to read the script, edit the HTML or use developer tools can get round any control
described here. The controls stop casual cheating and accidental disclosure, and they raise the
effort needed for deliberate misuse. They do not make misuse impossible, and the project does not
claim that they do.

In particular:

- **Nothing is encrypted.** Answers in the published pages and records in the browser are
  *obfuscated*: encoded with a key that is also on the machine. This stops reading at a glance,
  not someone who decodes by hand.
- **Identity is claimed, not verified.** A service ID is whatever the student types, protected by
  a 4-digit PIN they choose on first use.
- **The instructor password's hash is in every page.** It is checked in constant time and rate
  limited, but a short hash in public HTML can be guessed offline. Treat the password as a speed
  bump.

## Claims and evidence

| Claim | How it is met | Evidence |
|---|---|---|
| No data leaves the machine | No network code, no external resources; runs from `file://` | [Assurance](assurance.md#offline-and-no-network) |
| A student cannot read answers at a glance | Answers removed from the page at load; encoded in the published HTML; search removed | [Controls §5](../../SECURITY.md#5-quiz-answer-hiding), leak check |
| A student cannot become the instructor by editing browser storage | The stored instructor credential is re-checked against the password hash on every page load | [Controls §3](../../SECURITY.md#3-instructor-password), unit tests |
| Destructive actions need the instructor, now | Erase All Data and Reset PIN ask for the password again | [Controls §3](../../SECURITY.md#3-instructor-password) |
| PINs are not stored in a usable form | PBKDF2-SHA-256, per-student salt, 600,000 iterations | [Controls §4](../../SECURITY.md#4-student-pin) |
| A session does not pass to the next student | 10-minute idle timeout; logout clears the session | [Controls §7](../../SECURITY.md#7-data-isolation-sessions-erase) |
| An instructor can remove all class data | Erase All Data clears every store and session key | [Controls §7](../../SECURITY.md#7-data-isolation-sessions-erase) |
| Student text cannot run as code in the instructor's view | Escaped output; CSV formula injection blocked | [Controls §8](../../SECURITY.md#8-xss-surface) |

## Residual risks a reviewer should weigh

1. A student who reads the script can decode published answers and stored records.
2. A student at an unattended instructor session has full instructor powers, and can read the
   instructor password from sessionStorage until logout or the 10-minute timeout.
3. The default instructor hash is 48 bits, which can be brute-forced offline. A publication can
   use the full 64-hex SHA-256 hash instead. Even then, a weak password can be guessed.
4. A 4-digit PIN can be found offline by anyone holding the database, in minutes per student.
5. Whoever first logs in with a service ID owns it, including after a PIN reset.
6. The CSV export and the backup file are plain files in the instructor's downloads folder. The
   backup also holds every PIN verifier, which can be brute-forced offline. Both hold names, service
   IDs and answers, and is outside the system's control once written.
7. There is no integrity protection. A student can edit their own stored results.
8. The template ships with a public default answer key and password. A publication that keeps
   them has no answer protection at all. This depends on the author, not the code.

The full list, with the code behind each item, is in
[security controls §10](../../SECURITY.md#10-known-limitations).

## Read next

1. [Data inventory](data-inventory.md): every item stored, where, in what form, and how it is
   removed.
2. [Security controls in detail](../../SECURITY.md): each control, the file that implements it,
   and where it stops.
3. [Assurance evidence](assurance.md): the tests and CI checks behind the claims, and what is not
   tested.
