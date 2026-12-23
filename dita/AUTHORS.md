# BrowserTest quiz template: author guide

Publish quiz-enabled WebHelp from Oxygen XML Author or Editor. You need nothing else: no
command line, no npm, no network.

> **Before every real publication, change two public defaults.** The project file ships
> `qd-answer-key` = `KXMQBRTLHZWDP` and `qd-instructor-hash` = the hash of the password `pwd`.
> Both are published on GitHub, so anyone can decode the answers, or open instructor mode, on a
> publication that keeps them. Set a new key and a new hash for each publication (step 3).

## What is in this folder

| Path | What it is |
|---|---|
| `dita/browsertest-quiz.xpr` | The Oxygen project, with the **BrowserTest Quiz WebHelp Responsive** scenario |
| `dita/index.ditamap` and the folders beside it | A sample publication, set up for that scenario |
| `template/` | The publishing template, with the quiz script already inside it |
| `generate-password-hash.html` | Makes the instructor password hash |
| `docs/index.html` | These guides as web pages, with the student and instructor guide and a checklist for running a test |

Keep these together. The project finds the template at `../template/` and publishes to
`out/oxygen/`, both relative to the `dita` folder. Use a whole new zip for each release; do not
mix files from different releases.

## 1. Open the project

1. Unzip to a local or mapped drive.
2. In Oxygen: **Project → Open Project…** and choose `dita/browsertest-quiz.xpr`.
3. Open `index.ditamap` from the Project view.

## 2. Try the sample

Run the **BrowserTest Quiz WebHelp Responsive** scenario (**Apply Transformation Scenarios**).
Open `out/oxygen/index.html` in Chrome or Edge, open a quiz page, log in as a student and answer
a question. If the quiz works, your setup is good.

## 3. Set the parameters for your publication

**Configure Transformation Scenario** → **BrowserTest Quiz WebHelp Responsive** → **Edit** →
**Parameters**:

| Parameter | What to enter |
|---|---|
| `qd-answer-key` | 13 **different** capital letters, for example `RJWTQZBNMEXCA`. New for each publication. |
| `qd-instructor-hash` | Open `generate-password-hash.html` in a browser, type the instructor password, copy the result. |
| `qd-db-name` | Name for the browser's data store, for example `BrowserTestDB`. **Required.** |
| `qd-question-total` | Leave empty: the template counts the questions. If the published panel shows no "of N" (step 5), set the number of quiz questions here and publish again. Without a total, students never get a green progress dot. |
| `qd-status-container`, `qd-title-selector` | Leave empty. |

Optional banner: `webhelp.show.protection` (`yes`), `webhelp.protection.text` and
`webhelp.protection.background.color`.

## 4. Publish your own content

Add your topics to the map (or replace the sample with your own map) and run the same scenario.
The template hides each quiz answer and numeric tolerance in the published pages, counts the quiz
questions, and leaves out full-text search (its results used to show answers).

**If the build stops** with a message about a quiz answer, the answer holds something other than
digits, a minus or plus sign and a decimal point; fix it in the DITA source. A message about an
**MCQ answer** means the answer is not a whole number from 1 to the number of options in that
question's list; the message names the topic and the question. A message about
`qd-answer-key` means the key is not 13 different capital letters.

## 5. Check the result

1. Log in as a student, answer one question right and one wrong: each shows ✓ Correct or ✗
   Incorrect.
2. The panel at the bottom left says "… of N answered", with N your number of quiz questions. If there
   is no "of N", set `qd-question-total` and publish again.
3. Log out, log in as instructor with your new password, and check the answers appear.
4. Hover the **i** next to the panel: it shows the quiz script's version and build id. Quote
   them when reporting a problem.

## The course list

Your contents page, and every page in the list, has the course and the login panel down its left
side, with a student's progress or the class's results beside each page. So does any other page with
a quiz or an analysis table. The rest of the publication has a plain bar across the top instead.

The template builds the list when you publish: it holds the pages your contents
page links to with the class `quizPageBtn` or `enterBtn`, in the same order. With no such links, it
holds every page with a quiz, an analysis table or a gram, in map order. If the list is empty, view
the page source and send us the text of `data-qd-source`, just after `id="qd-course"`.

Pages are always dark, to match the gram viewer. A student sees one question at a time and can ask
for the whole page.

## Changing the look of the quiz panels

The login form, progress panel, instructor tools and dialogs take their colours and font from
`template/browsertest-theme.css`. Every setting in it is commented out, so the panels keep their
built-in dark look. Uncomment a line, change its value and publish again: no other step is needed.
Keep text readable against its background (a contrast of at least 4.5:1).

## Writing quiz and analysis tables

- **Quiz table**: output class `qd-quiz`, exactly three columns: Question, Answer, Detail.
  - **Multiple choice**: options in a numbered list in Detail. The Answer is the option's
    number (the first is 1).
  - **Numeric**: the Answer is the number; Detail holds the tolerance.
- **Analysis table**: output class `qd-analysis`. Cells with class `interactive` are the ones
  students type into; put a label in the cell to their left.
- At most one quiz table and one analysis table per page.
- Give every quiz and analysis page its own file name, even in different folders: the quiz knows a
  page by its file name, so two pages with the same name would share answers.
- Links on the contents page to pages with questions or analysis need the class `quizPageBtn`, so
  that their progress shows. Links to pages with nothing to answer can use `enterBtn`.
