# BrowserTest system documentation

BrowserTest (the Sonar Quiz System) turns DITA training pages, published by Oxygen WebHelp, into
self-marking quizzes and analysis worksheets. It runs from local disk with no network, on a
classroom machine that students and the instructor share. All data stays in that machine's
browser.

This package has one section per reader. The author and classroom pages also come in the zip that
authors receive, for reading with no network.

| If you are… | Start with | You will find |
|---|---|---|
| Deciding whether to use it | [BrowserTest at a glance](overview.md) | One page: what it does, where it fits, its limits and where it stands |
| An instructor | [Student and instructor guide](classroom/guide.md) | What everyone sees and what each control does, and a [checklist for running a test](classroom/test-day.md) |
| A quiz author | [Author overview](authors/index.md) | Publishing from Oxygen with no command line, and the table rules |
| A security or accreditation reviewer | [Reviewer summary](security/index.md) | What the system protects and what it does not, every item of stored data, and the evidence behind each claim |
| A maintainer or developer | [Maintainer overview](maintainers/index.md) | Architecture, build, test and release, the decision log and requirements traceability |

## See it working

- [The demo publication](../../dita-demo/index.html): a sample course published from the
  template in this repository. Log in with any name, a service ID such as `AB1234` and a 4-digit
  PIN of your choice.
- [The slide walkthrough](../walkthrough/index.html): every screen, student and instructor, with
  notes on why it behaves as it does.

> **The demo is not secure, by design.** It is published with the template's public defaults:
> the answer key `KXMQBRTLHZWDP` and the instructor password `pwd`. Anyone can read both in this
> repository, so anyone can decode the demo's answers or open its instructor mode. A real
> publication must set its own key and password ([Publishing from Oxygen](../../dita/AUTHORS.md),
> step 3). If the demo shows a protective-marking banner, its text is a placeholder that exercises
> the template's banner option. It is not a classification.

## How this package is kept true

The pages are Markdown files in the repository. Some were written for this package, under
`docs/system/`. Others are the existing project documents, published as they are, so there is
one copy of each fact. Each page's footer names its source file. Specifications, audits and
feature ideas are working records, so they stay in the repository and are not published here.

CI renders the package on every pull request, and the Pages deploy publishes it from `main`. The
build fails if a page links to a file that does not exist, or if a page cannot be reached from
this one (`scripts/check-docs.mjs`). That catches broken structure. It cannot catch a sentence
that has stopped being true, so [Keeping the docs current](maintainers/keeping-current.md) says when
each page must change and who changes it. Each page states what it was checked against, and where the code and
a page disagree, the code is right and the page needs a fix.
