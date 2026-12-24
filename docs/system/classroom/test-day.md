# Running a test: checklist

For the instructor. It assumes the course is already published and on the classroom machine. The
[student and instructor guide](guide.md) explains each control named here.

## Before the day

- [ ] Open the course on the classroom machine, in the browser the class will use. Results stay in
      that browser, so everyone must use the same one, signed in to the same Windows account.
- [ ] Open **Assessment** and log in as instructor. Confirm that the password works and that it is
      not the sample password `pwd`. If it is, ask the author to publish again with a new password and answer key.
- [ ] Open **View All Scores**. If an earlier class is listed, **Save backup** and **Export CSV**,
      then **Erase All Data**. This also clears any other course that shares this one's data store,
      so back those up first.
- [ ] Log in as a made-up student. Answer one question and check that the panel says "1 of N
      answered", with N the number of questions in the course.
- [ ] Close the browser, open the course again and log in as the same made-up student. The answer
      should still be there. If it is not, the browser clears its data on closing, or the window was
      a private or guest one. Fix that before the test, or results will be lost.
- [ ] Log in as instructor and **Erase All Data** again, to remove the made-up student.

## At the start

- [ ] Log out of instructor mode. Until you do, the answers are on screen.
- [ ] Tell students to log in with their own service ID, to choose a PIN they will remember, and to
      log out when they finish.
- [ ] Tell new students to press **Show me** on the walkthrough card. **View All Scores** shows who
      finished it.
- [ ] Tell them that every try is recorded, and that the test score is what they got right
      **first time**.
- [ ] Tell them the session ends after 10 minutes without activity. Their answers are kept.

## During the test

- [ ] Supervise as you would a paper test. Students should not open the browser's developer tools
      or other files.
- [ ] Forgotten PIN: log in as instructor, **Reset PINs**, choose the student, and have them log in
      straight away to set a new one. Their answers are kept.
- [ ] "Too many attempts": three wrong PINs lock that service ID for 30 seconds. Wait, then try
      again.
- [ ] Log out each time you leave the machine.

## Afterwards

- [ ] Log in as instructor and check that **View All Scores** lists every student. Use the
      **Right first time** column as the test result.
- [ ] Read the analysis tables yourself: they are not marked. Tick **Show current answers** on each
      analysis page.
- [ ] **Save backup**, then **Export CSV**. Both go to the browser's downloads folder.
- [ ] Move both files to where you keep class records, and delete the copies in the downloads
      folder. They hold names, service IDs and answers.
- [ ] Before the next class, **Erase All Data**.
- [ ] Log out.

## If something goes wrong

| What you see | What to do |
|---|---|
| A student's earlier answers are missing | Check the service ID they typed, and that it is the same browser, Windows account and course as before |
| Everyone's work is missing | The browser's data was cleared, or the course was published again under another title. Use **Restore backup** with the file from the last session. It must come from a course with the same title |
| Someone else has used a student's service ID | **Reset PINs** for that ID. The answers already recorded under it stay, so note which are whose |
| A page shows plain tables with no login panel | The script did not load. Tell the author which page and which browser |
| Anything else | Hover the **i** beside the panel and note the version and build id for the author |
