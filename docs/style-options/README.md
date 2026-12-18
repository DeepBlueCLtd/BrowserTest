# Style options

Trial looks for BrowserTest, put in front of stakeholders for feedback (December 2026). They are
published with the site at `main/style-options/` (and `previews/pr-N/style-options/`): a copy of
the demo with a switcher bar at the bottom left of every page.

| Option | Files |
|---|---|
| Current | none |
| Dark console, tables | `themes/dark-mode.css`, `themes/console-dark.css` |
| Dark console, question cards | the two above, plus `themes/question-cards.css` |

- **CSS only.** Each option is Oxygen's own dark theme (pinned the way pptx-legacy-transform
  does it) with the `--qd-*` tokens and Oxygen's `--wh-*` colours set to GramFrame's palette,
  plus overrides for the hard-coded colours in `dita/template/f13ldman.css`. The question cards
  are CSS too: the enhancer markup is unchanged.
- **Not the template.** `style-switcher.js` and the copy of the demo exist only for the
  comparison. To adopt an option, move its CSS into `dita/template/` (the tokens into
  `browsertest-theme.css`), pin the dark theme there, and republish from Oxygen.
- **What CSS can't change.** Layout inside the Shadow DOM components (the crowded instructor bar,
  the login card) needs code.

Build locally after `npm run build:dita`:

```bash
node scripts/build-style-options.mjs _site   # then open _site/style-options/index.html
```
