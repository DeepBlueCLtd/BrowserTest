# Author overview

For people who write the training content in Oxygen and publish it. You need Oxygen XML Author
or Editor and nothing else: no command line, no npm, no network.

## Using it for tests

You can use the quizzes for real tests as well as practice. Students can retry a question, and
the instructor's scores show whether each answer was right at the first attempt, which is the
figure to use as the test result.

## What you receive

The template maintainer gives you one zip, `oxygen-template-<version>.zip`. It holds the Oxygen
project with its publishing scenario, a sample publication, the publishing template with the quiz
script already inside it, and a page that makes the instructor password hash. Its README is the
publishing guide below. Use a whole new zip for each release, and do not mix files from different
releases.

## Read in this order

1. [Publishing from Oxygen](../../../dita/AUTHORS.md): open the project, set the parameters,
   publish, check the result, and the rules for quiz and analysis tables.
2. [Student and instructor guide](../classroom/guide.md): what your students and instructors will see,
   so you can check a publication and answer their questions.
3. [Running a test: checklist](../classroom/test-day.md): give this to instructors with the course.

The zip holds these pages in its `docs` folder, so you and your instructors can read them with no
network. Open `docs/index.html`.

## Five things that go wrong

- **Keeping the public defaults.** The zip ships answer key `KXMQBRTLHZWDP` and instructor
  password `pwd`. Both are public. Set a new key and a new password hash for every publication.
- **No "of N" in the progress panel.** The template counts the quiz questions during the
  publish. If a publication shows no total, set the `qd-question-total` parameter to the number of
  quiz questions and publish again. Without a total, students never see a green progress dot.
- **The build stops on an answer.** A quiz answer may hold only digits, a minus or plus sign and
  a decimal point. For multiple choice, the answer is the option's number, not its text, and it
  must be from 1 to the number of options in the list. The message names the topic and question.
- **A table is not interactive.** Check the output class (`qd-quiz` or `qd-analysis`), that a
  quiz table has exactly three columns, and that the page has at most one of each kind of table.
- **Two pages share answers.** The quiz knows a page by its file name alone. Give every quiz and
  analysis page in a course its own file name, even in different folders.

## What students' data means for you

Everything students type stays in the browser on the classroom machine. Nothing is sent
anywhere. If the browser profile is cleared, the work is gone unless the instructor has saved a backup
file. If you
change a publication's title, the quiz treats it as a new release, and students start again.
