# DITA Content & Publishing

This folder holds the DITA source for the Sonar Quiz System training material and the Oxygen
WebHelp publishing template that adds the quizzes to the published pages.

There are two audiences:

- **Content authors** write DITA in Oxygen and publish it. They need no command line.
- **Developers** change the quiz software and produce the template authors use.

---

## For content authors (no command line)

Authors get a zip, `oxygen-template-<version>.zip`, from the person who maintains the
template. It holds the Oxygen project with its publishing scenario, a sample publication, the
publishing template with the quiz script already inside it, and `generate-password-hash.html`.
Its `README.md` is [AUTHORS.md](AUTHORS.md): open the project, set the parameters, publish.
Nothing in it needs npm or a command line.

**Change the two public defaults before every real publication.** The project file ships
`qd-answer-key` = `KXMQBRTLHZWDP` and `qd-instructor-hash` = the hash of the password `pwd`.
Both are in this public repository, so anyone can decode the answers or open instructor mode on a
publication that keeps them.

---

## For developers

### Producing the template authors use

- `npm run package:template` writes `dist/oxygen-template-<version>.zip`: `dita/dita/` (the
  project file and sample publication), `template/`, `generate-password-hash.html`, and
  `AUTHORS.md` as its `README.md`. The layout mirrors this folder, because the project file finds
  the template at `${pd}/../template/`. Only tracked files go in.
- Every pull request's CI run uploads it as the `oxygen-template` artifact, so a change can be
  tried in Oxygen before release, and a release (`vX.Y.Z` on `main`, see `docs/RELEASE.md`)
  attaches it to the GitHub Release.

### The committed quiz script

`template/resources/sonar-quiz.iife.js` is **committed**, so a clone publishes from Oxygen with
no npm step, and the zip is just the tracked files. It is the obfuscated-storage build
(SRD 013 SEC-08). Its source map is not committed.

After changing anything under `src/`, rebuild and commit it in the same pull request:

```bash
npm run build:dita
git add dita/template/resources/sonar-quiz.iife.js
```

CI's `npm run check:template-script` builds it afresh and fails when the committed bytes differ,
and `package:template` runs the same check, so neither a merge nor a zip can carry a stale script.
`npm run build:dita:plain` writes a plain-storage script over it; do not commit that one (the
check will fail if you do).

The build is reproducible: the info tooltip shows the version and a **build id**, the first eight
hex digits of a SHA-256 over `src/`, the build config, `package-lock.json` (version and locked dependencies) and the storage flag
(`vite.config.ts`), rather than a build date, which would make every rebuild differ.

### Theme tokens

The script draws its panels in Shadow DOM, where page CSS cannot reach, and takes every colour
and its font from a `--qd-*` custom property with the built-in value as fallback
(`var(--qd-color-danger, #d32f2f)`). Custom properties do cross into Shadow DOM, so
`template/browsertest-theme.css`, loaded last by `browsertest-quiz.opt`, restyles them with no
rebuild. Add a property there whenever a component gains one: `tests/unit/styles/theme-tokens.test.ts`
fails on a bare colour in `src/` and on a property the theme file does not list.

### How the template protects answers (SRD 013 WP3)

- `template/xslt/inc/quizAnswerEncoding.xsl` rewrites each `qd-quiz` Answer cell, and each
  Detail cell holding only a number, as `qd1:` plus a letter substitution keyed by
  `qd-answer-key`. It stops the build on an answer it cannot encode.
- `template/xslt/inc/quizQuestionTotal.xsl` counts quiz rows in the topics the map references,
  using DITA-OT's `input.map.url`. If a stage does not receive the map, `#qd-question-total`
  stays empty and the runtime shows no total; `qd-question-total` overrides the count.
- `template/xslt/inc/customHeader.xsl` imports both and writes `#qd-answer-key` and
  `#qd-question-total` into every page. Every page stylesheet imports this header.
- `page-templates/header.xml` and `wt_search.html` no longer render search.
- These were tested with the xslt3 processor against DITA quiz topics and a map, not inside
  Oxygen. The first Oxygen publish is the real check.

### Publishing from a clone of this repository

No npm step: the quiz script is committed (above).

1. In Oxygen: **Project → Open Project…** and choose `dita/dita/browsertest-quiz.xpr`. It finds
   the template at `../template/` relative to itself, so it opens from any clone.
2. Open `index.ditamap` from the Project view.
3. Run the **BrowserTest Quiz WebHelp Responsive** scenario (template `browsertest-quiz.opt`).
   If Oxygen offers a scenario from another project, it is not this one.
4. The output goes straight into `dita-demo/` at the repository root, the committed demo
   publication. Commit it; CI checks it for plaintext answers and for pages left over from an
   earlier publish (`npm run check:answer-leak -- dita-demo`, `npm run check:stale-pages --
   dita-demo`). The author zip rewrites this folder to `dita/out/oxygen/`.

For a real publication, first change `qd-answer-key` and `qd-instructor-hash`: the values in the
project file are public defaults.

### Updating the demo output

Publish in Oxygen (above) and commit `dita-demo/`. No npm step: CI's E2E tests, the PR
previews and the Pages deploy use it as committed. Oxygen does not empty the folder first, so
when a topic is renamed or removed, delete its old page; the stale-page check in CI names it.

Without Oxygen, `npm run protect-dita-demo` applies the template's protection to the existing
`dita-demo/` output instead: it encodes answers and tolerances with the default key, adds the
`#qd-answer-key` and `#qd-question-total` spans, removes search and its index, and turns off
search autocomplete. It follows the template's rules (`scripts/protect-demo-output.js`), but it
is a stand-in: a real Oxygen publish is still the check that the template works.
