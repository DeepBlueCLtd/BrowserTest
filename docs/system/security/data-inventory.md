# Data inventory

Every item of data BrowserTest stores or writes, where it lives, in what form, and how it goes
away. Checked against `src/types/contracts.ts`, `src/services/storage/` and
`src/utils/storage-helpers.ts` on 18 December 2026.

Nothing is stored anywhere except the browser profile on the classroom machine and, if the
instructor exports or saves a backup, a CSV or backup file. The script uses no cookies and no `localStorage`, and sends
nothing over a network.

## Forms of storage

| Form | Meaning |
|---|---|
| Plain | Readable as written, in the browser's developer tools |
| Obfuscated (`OBF:`) | The whole record XOR-ed with a key derived from the publication title, then base64. Applied to student records in release builds, which include the script shipped in the Oxygen template. Anyone with the page and the script can reverse it. |
| Encoded (`qs1:`) | Each stored quiz answer, letter-substituted with a key fixed in the script. Applied in every build. Reversible by anyone who reads the script. |
| PBKDF2 verifier | A one-way hash: PBKDF2-SHA-256, 16-byte random salt, 600,000 iterations. The PIN cannot be read back, only guessed. |

## IndexedDB

Database name: the publication's `qd-db-name` parameter. One database can hold several
publications, kept apart by the key `qd/{release}/u{serviceId}`, where the release is the
publication title.

| Store | Item | Holds | Form |
|---|---|---|---|
| `students` | One record per student per publication | Name, service ID, release, totals answered and correct, last-updated time | Obfuscated in release builds, plain otherwise |
| | Quiz answers, per page | The answer given, whether it was right, time, number of attempts, whether the first was right | The answer is also encoded (`qs1:`). The rest as the record |
| | Analysis-table entries, per page | The text the student typed in each cell, row labels, first and last edit times | As the record. Not separately encoded |
| | PIN | Verifier, salt, iteration count, algorithm name | PBKDF2 verifier. Records from before October 2026 may hold an unsalted SHA-256 hash until the student next logs in |
| `auditLog` | One entry per instructor PIN reset | Event id, service ID, who reset it (always "instructor"), time, release | Always plain |

## sessionStorage

Per browser tab. It is removed when the tab closes.

| Key | Holds | Form | Removed |
|---|---|---|---|
| `qd/session` | The logged-in user: service ID, name, release, login time, last activity, expiry | Plain | Logout, 10-minute idle timeout, tab close |
| `qd/state` | The logged-in student's own answers and right/wrong flags, as a progress cache | Plain, by decision | Logout, timeout, tab close |
| `qd/instructor` | **The instructor password as typed**, re-checked on every page load | Plain | Logout, timeout, tab close |
| `qd/instructor/showAnswers` | Whether "Show current answers" is on | Plain | Logout, tab close |
| `qd:pin-attempts:{serviceId}` | Failed PIN attempts and lockout time | Plain | Successful login, Erase All Data, tab close |
| `qd:session-expired` | A flag so the login form can explain a timeout | Plain | Read once by the login form |

## Outside the browser

| Item | Holds | Form | Removed |
|---|---|---|---|
| CSV export, `quiz-data-<timestamp>.csv` | Every student's name, service ID, answers, results, attempts, times, and analysis text | Plain text, decoded | Only by whoever holds the file. It is saved to the instructor's downloads folder and is then outside the system's control |
| Backup file, `browsertest-backup-<release>-<timestamp>.json` | Every student record for the publication, **decoded, with PIN verifiers**, so a restore lets students log in again | Plain JSON. PIN verifiers stay PBKDF2, but a 4-digit PIN can be found from them offline | Only by whoever holds the file. Restore needs the instructor password and never overwrites a newer record |

## In the published pages

Not stored data, but visible to anyone with the files:

| Item | Form |
|---|---|
| Correct answers and numeric tolerances | Encoded (`qd1:`) with the publication's answer key |
| The answer key, `#qd-answer-key` | Plain, in every page |
| The instructor password hash, `#qd-instructor-hash` | Plain, in every page: 12 hex characters (48 bits) by default, or the full 64 |
| Multiple-choice options | Plain. Students see them anyway |

## Removal

| Action | Removes | Leaves |
|---|---|---|
| Logout | The session keys above | Stored records |
| Idle timeout (10 minutes) | As logout | Stored records |
| Instructor Reset PIN | That student's PIN verifier. Writes an `auditLog` entry | The student's answers |
| Instructor Erase All Data | Every record in both stores, and every `qd/` and `qd:` session key in that tab | The empty database itself, session keys in other open tabs, and any exported CSV or backup file |
| Clearing the browser's site data | Everything for that origin | Exported CSVs and backup files |

There is no retention limit. Records stay until an instructor erases them or the browser's data
is cleared. There is no way to delete one student's records alone. An instructor can save the class to a backup
file and restore it later; the file is as sensitive as the database.
