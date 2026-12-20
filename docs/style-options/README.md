# Style options

Trial looks for BrowserTest, put in front of stakeholders for feedback (December 2026). They are
published with the site at `main/style-options/` (and `previews/pr-N/style-options/`): a copy of
the demo with a switcher bar at the bottom left of every page.

| Option | Files (all but Current also load `dark-mode.css`) |
|---|---|
| Current | none |
| Dark console, tables | `console-dark.css`, `page-base.css` |
| Dark console, question cards | `console-dark.css`, `page-base.css`, `question-cards.css` |
| Terminal | `page-base.css`, `question-cards.css`, `terminal.css`; font VT323 |
| Arcade | … `arcade.css`; font Press Start 2P |
| Sonar plot | … `sonar.css` |
| Blueprint | … `blueprint.css`; font Allerta Stencil |
| Field notebook (light) | … `notebook.css`; font Patrick Hand |
| Swiss minimal (light) | … `swiss.css` |
| Night ops | … `night-ops.css` |
| Neon | … `neon.css` |

Each option file sets the `--qd-*`, Oxygen `--wh-*` and shared `--sx-*` colours; `page-base.css`
and `question-cards.css` draw from `--sx-*`; the switcher marks the page `data-sx="<option>"`.
The fonts are SIL OFL 1.1 (licences beside them in `fonts/`), bundled so the look works
offline, and used for headings and labels only.

- **CSS only.** The dark options pin Oxygen's own dark theme (the way pptx-legacy-transform
  does it); the two light ones keep Oxygen's light theme. Each sets Oxygen's `--wh-*` colours
  and the `--qd-*` tokens, and `page-base.css` overrides the hard-coded colours in
  `dita/template/f13ldman.css`. The question cards are CSS too: the enhancer markup is
  unchanged. GramFrame keeps its own colours in every option, since they carry the data.
- **Not the template.** `style-switcher.js` and the copy of the demo exist only for the
  comparison. To adopt an option, move its CSS into `dita/template/` (the tokens into
  `browsertest-theme.css`), pin the dark theme there, and republish from Oxygen.
- **What CSS can't change.** Layout inside the Shadow DOM components (the crowded instructor bar,
  the login card) needs code.

Build locally after `npm run build:dita`:

```bash
node scripts/build-style-options.mjs _site   # then open _site/style-options/index.html
```
