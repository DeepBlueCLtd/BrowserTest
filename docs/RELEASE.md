# Release process

Pushing a tag `vX.Y.Z` runs `release.yml`, which checks, builds and publishes a GitHub Release. Its
main product is the author zip. Do not tag without the project owner's say-so.

## Versions

[Semantic Versioning](https://semver.org/). For this project:

- **Major:** authors or instructors must do something differently, or stored records cannot be read.
- **Minor:** something new that works alongside what was there.
- **Patch:** a fix.

Tags must be exactly `vX.Y.Z`. Pre-release tags such as `v2.0.0-beta.1` do not start the workflow.

## Steps

The version is built into the quiz script, and the script is committed in the template. So the version
must change **before** the tag, in a pull request:

1. Do the [documentation read-through](system/maintainers/keeping-current.md#release-read-through). The
   zip carries the guides, so authors keep any mistake until the next release.
2. Set the version, rebuild the committed script, and open a pull request:

   ```bash
   npm version X.Y.Z --no-git-tag-version
   npm run build:dita
   git add package.json package-lock.json dita/template/resources/sonar-quiz.iife.js
   git commit -m "chore(release): vX.Y.Z"
   ```

3. Merge it once CI passes.
4. Tag the merge commit on `main`:

   ```bash
   git checkout main && git pull origin main
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

5. Watch the **Release** workflow in the
   [Actions tab](https://github.com/DeepBlueCLtd/BrowserTest/actions), then check the
   [Releases page](https://github.com/DeepBlueCLtd/BrowserTest/releases).
6. Try the zip in Oxygen before giving it to authors: CI cannot run Oxygen.

> **Do not skip step 2.** The workflow does set `package.json` to the tag's version if they differ, but
> only after building. The release would then report the old version in the **i** tooltip, and CI's
> `check:template-script` would fail on `main`.

## What a release holds

| File | For |
|---|---|
| `oxygen-template-X.Y.Z.zip` | Authors: the Oxygen project, sample, template with the quiz script inside, password page, and the author and classroom guides |
| `sonar-quiz.iife.js` | The quiz script alone |
| `sonar-quiz.iife.js.map` | Its source map, for debugging |

## If it goes wrong

- **No release appeared.** Check the tag's form (`vX.Y.Z`) and that it was pushed
  (`git ls-remote --tags origin`), then look for a failed run in the Actions tab. Lint, tests and the
  build must all pass first. The workflow does not run the end-to-end tests, so check they passed on
  `main`.
- **The run failed.** Fix the cause on `main`, delete the tag, and tag again:

  ```bash
  git push --delete origin vX.Y.Z
  git tag -d vX.Y.Z
  ```

- **A release that authors already have is wrong.** Publish a new patch version. Do not replace a zip
  that people may be using.
