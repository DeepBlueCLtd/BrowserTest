# Layout trial

**Course map, step by step** is on trial (chosen 22 December 2026). The published site opens in it,
with today's layout one click away to compare. The other four are the alternatives it was picked
from; the trial bar leaves them out, and `?layout=` still opens them.

They came from a research spike: page layouts for BrowserTest that change the structure of
the page, not only its colours. They sit on a copy of the published demo, so every one is the
working quiz: the shipped script still does login, answers, marking and storage. Trial code, not
part of the template.

| Option | Idea | Strongest for |
|---|---|---|
| Workbench | The gram stays put; the answer sheet docks beside it with its own scroll | Gram analysis |
| Spotlight | One question at a time, large; an anonymous debrief for instructors | Practice, projector |
| Answer book | An examination paper: one column, a margin for marks, prints cleanly | Written tests, paper copies |
| Course map | The whole course always on the left; the class as a student-by-page matrix | Finding your way, spotting who is stuck |
| Course map, step by step | The course map, taking a student through each page one question at a time | Quiz pages, keeping a gram in view |

The last one is Course map developed after feedback. Steps open out under the page's name in the
course list; Next checks a typed answer, moves on, and carries into the next page. All a page's
analysis fields are one step. A gram has the step beside it, or beneath it in a narrower window;
where that would cover the gram, the course list starts folded to its marks instead. A
student can switch to the whole page at any time; instructors always
get it, with the answer sheet beside the gram on gram pages.

Every trial layout is dark, in one palette matched to GramFrame, which has no light mode. They print
in dark ink on white. `current` keeps today's colours as the baseline.

Build and open:

```bash
npm run build:dita
node scripts/build-layout-options.mjs _site   # then open _site/layout-options/page-index.html
```

On the Pages site it is at `main/layout-options/`; start from `layouts/about.html`.

`?layout=current|workbench|spotlight|answer-book|course-map|course-steps` picks one (it is remembered);
`?bar=0` hides the trial bar in that tab. The bar's Student and Instructor buttons load an
invented class of 12 into the trial's own database (`BrowserTestLayoutTrialDB`).

## How it works

- `layout-head.js` picks the layout and links its styles before the first paint.
- The course map's own files are in `dita/template/course-map/`, because the Oxygen template can
  publish it too; the build copies them in. `layout.js` there builds every layout. It moves the
  published parts into the layout, then lets the quiz script start. It points the template's
  `#qd-status-container` setting at the layout's own slot, shows each drop-down as radio buttons that
  drive the drop-down behind them, and draws the class figures.
- `models/*.css`: `base.css` is shared; it also holds the one palette (`--qd-*`, `--lx-*`).
- `scripts/build-layout-options.mjs` copies the demo and generates `course.js` (the page list with
  question counts) and `sample-class.js`.
- Fonts are SIL OFL 1.1, bundled, with licences beside them in `fonts/`.

## What adopting one would take

Authors would see no change: same Oxygen publish, same tables, no build step.

1. **Page list at publish time.** Built: `dita/template/xslt/inc/courseList.xsl` writes it, and the
   scenario "BrowserTest Quiz, Course map (trial)" publishes this layout from Oxygen. Proved by
   a real Oxygen 28.1 publish on 22 December 2026, kept in `dita-demo-course-map/`.
2. **Layout inside the quiz script**, not beside it: option lists drawn by the quiz enhancer rather
   than over its drop-downs, and panel layouts as properties of the components. The trial reaches
   into their Shadow DOM, which is not a thing to ship.
3. **Tests**: the end-to-end suite looks for tables and drop-downs, and the accessibility checks
   need repeating with a real screen reader.

The trial's checks were automated ones (axe, keyboard commits, 360 px reflow) in Chromium only.
