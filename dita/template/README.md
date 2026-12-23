# Publishing template (Oxygen 2026 base)

`browsertest-quiz.opt` is an Oxygen WebHelp Responsive template, inherited from
Fi3ldMan and rebuilt on the Oxygen 28.1 (2026) base the same way Fi3ldMan's was
(DeepBlueCLtd/Fi3ldMan PRs #169, #177 and #207).

## Why it was rebuilt

Oxygen 28 renamed and re-split its own bundles (`app/commons.css` and
`app/commons.js` became `bootstrap.css`, `main.css`, `jquery.js`, `main.js` and
others) and moved CSS out of `<whc:page_libraries>` into a new `<whc:page_css>`.
The old template overrode `<whc:page_libraries>` with a hard-coded list naming
the 25.x files, so every page 404'd on Oxygen's base CSS and scripts and the
layout fell apart, though the HTML itself was correct.

## What is ours and what is stock

| File | Status |
|---|---|
| `page-templates/wt_*.html` | Stock 28.1. `wt_terms.html` unchanged; the others drop the search input, and `wt_search.html` its results, each marked `TEMPLATE DELTA` (SRD 013 ANS-01/02) |
| `page-templates/header.xml`, `footer.xml` | Stock 28.1 header plus the protection bars and `c-*` hook classes; no search box |
| `page-templates-fragments/page-head.xml` | Ours: adds the layout and our five scripts (quiz included) to topic and main pages. Oxygen emits its own assets |
| `oxygen-theme.css`, `oxygen.css`, `notes.css` | Stock. Never edit; override in `f13ldman.css` |
| `f13ldman.css` | Ours, loaded last |
| `course-map/` | Ours: the layout, below |
| `xslt/` | Ours: protection bars, quiz config spans, answer encoding, question total, course list. No override of Oxygen's asset lists |

## The layout

`course-map/` is the layout: the course on the left, one step at a time for students, the class's
figures and an answer sheet beside the gram for instructors. Pages outside the course (the home page,
and any page the contents page does not list and that has nothing to answer) get a bar across the top
and no quiz panels: `inCourse` in `layout.js` decides.

| File | What it does |
|---|---|
| `xslt/inc/courseList.xsl` | Writes the list of pages into a hidden `#qd-course` span at publish time |
| `course-map/head.js` | Marks the page as laid out before it is drawn, and pins Oxygen's dark scheme |
| `course-map/layout.js` | Moves the published page into the layout. The quiz script still owns login, answers, marking and storage |
| `course-map/models/*.css` | The palette (`base.css`) and the arrangement |

If `layout.js` does not load, the page is an ordinary Oxygen page and the quiz still works. The
palette has no CSS weight, so a value set in `browsertest-theme.css` wins over it.

`layout.js` still styles the login, status and instructor panels from outside their Shadow DOM.
After changing a component in `src/components/`, look at it in the demo.

Nothing in the template names an Oxygen asset, so a future re-bundling should
not break it again. `tests/unit/scripts/oxygen-template.test.ts` pins that.

## On an Oxygen upgrade

1. Re-copy the four `wt_*.html` files and `header.xml` from
   `<Oxygen>/frameworks/dita/DITA-OT/plugins/com.oxygenxml.webhelp.responsive/oxygen-webhelp/page-templates/`
   and re-apply the `TEMPLATE DELTA` deletions and the header hooks.
2. Replace `oxygen.css` and `oxygen-theme.css` with the stock versions.
3. Publish, and check the browser console for 404s and that coloured table cells
   still show their colour (Oxygen 28 made them white until `f13ldman.css` used
   `!important`).

Oxygen is not available in CI, so only a real publish proves a change.
