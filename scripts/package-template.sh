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
#
# The layout mirrors the repository's dita/ folder, because the project file
# finds the template at ${pd}/../template/ and writes to ${pd}/../out/.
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

mkdir -p dist
rm -f "$OUT"
(cd "$STAGE" && zip -qr "$OUT" .)

# The zip must carry the script and the project, or the author cannot publish.
# Not `grep -q`: it exits at the first match, unzip then dies of SIGPIPE, and
# under pipefail that fails the check although the file is there.
for f in template/resources/sonar-quiz.iife.js template/browsertest-quiz.opt \
  dita/browsertest-quiz.xpr dita/index.ditamap README.md; do
  unzip -l "$OUT" | grep " ${f}\$" >/dev/null || {
    echo "❌ ${OUT} is missing ${f}" >&2
    exit 1
  }
done
echo "✅ ${OUT}"
