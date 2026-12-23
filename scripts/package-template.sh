#!/usr/bin/env bash
#
# Package everything a content author needs to publish from Oxygen, with no
# command line and no npm (SRD 013, owner decision: authors cannot run npm).
#
# Writes dist/oxygen-template-<version>.zip containing:
#   README.md                      the author instructions (dita/AUTHORS.md)
#   dita/browsertest-quiz.xpr      the Oxygen project, with the publishing scenario
#   dita/index.ditamap, ...        the sample publication the scenario is set up for
#   template/                      the publishing template, quiz script included
#   generate-password-hash.html    makes the qd-instructor-hash value
#   docs/                          the author and classroom guides, as web pages
#                                  (pages marked "offline" in docs/system/site.json)
#
# The layout mirrors the repository's dita/ folder, because the project file
# finds the template at ${pd}/../template/. In the repository the scenario
# publishes straight into dita-demo/ (the committed demo); in the zip that
# output folder is rewritten to ${pd}/../out/oxygen, beside the author's files.
#
# The quiz script is the committed one. It is checked against a fresh build
# first, so a zip can never carry a stale script.
#
# Usage: npm run package:template [-- <version>]
set -euo pipefail

cd "$(dirname "$0")/.."
VERSION="${1:-$(node -p "require('./package.json').version")}"
OUT="$PWD/dist/oxygen-template-${VERSION}.zip"

node scripts/check-template-script.js

STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

# Tracked files only, so nothing local (build output, a stray source map,
# Oxygen's temp files) reaches an author; and no dotfiles (.gitignore).
# tar rather than `cp --parents`, which macOS's cp lacks.
(cd dita && git ls-files template dita generate-password-hash.html \
  | grep -v '\(^\|/\)\.[^/]*$' \
  | tar -cf - -T - | tar -xf - -C "$STAGE")
cp dita/AUTHORS.md "$STAGE/README.md"
node scripts/build-docs.mjs "$STAGE" --offline
node scripts/check-docs.mjs "$STAGE"

XPR="$STAGE/dita/browsertest-quiz.xpr"
# to_author <folder in the repository> <folder in the zip>
to_author() {
  grep -F "<String>$1</String>" "$XPR" >/dev/null || {
    echo "❌ dita/dita/browsertest-quiz.xpr no longer publishes to $1" >&2
    exit 1
  }
  sed -i.bak "s|<String>$1</String>|<String>$2</String>|" "$XPR"
  rm -f "$XPR.bak"
}
to_author '${pd}/../../dita-demo' '${pd}/../out/oxygen'
to_author '${pd}/../../dita-demo-course-map' '${pd}/../out/course-map'

mkdir -p dist
rm -f "$OUT"
(cd "$STAGE" && zip -qr "$OUT" .)

# The zip must carry the script and the project, or the author cannot publish.
# Not `grep -q`: it exits at the first match, unzip then dies of SIGPIPE, and
# under pipefail that fails the check although the file is there.
for f in template/resources/sonar-quiz.iife.js template/browsertest-quiz.opt \
  template/browsertest-course-map.opt template/course-map/layout.js \
  dita/browsertest-quiz.xpr dita/index.ditamap README.md \
  docs/index.html docs/classroom/test-day.html; do
  unzip -l "$OUT" | grep " ${f}\$" >/dev/null || {
    echo "❌ ${OUT} is missing ${f}" >&2
    exit 1
  }
done
echo "✅ ${OUT}"
