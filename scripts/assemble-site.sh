#!/usr/bin/env bash
# Assembles the published site: the demo publication at the root, the slide
# walkthrough at walkthrough/, and the system documentation at docs/.
# Used by the Pages deploy, the PR preview and CI, so all three publish the
# same layout. The workflows add their own extras (dist/, storybook/).
#
#   bash scripts/assemble-site.sh <siteDir>     (default: _site)
set -euo pipefail

site="${1:-_site}"
cd "$(dirname "$0")/.."

rm -rf "$site"
mkdir -p "$site/walkthrough"
cp -r dita-demo/* "$site/"
cp -r docs/walkthrough/* "$site/walkthrough/"
node scripts/build-docs.mjs "$site"
node scripts/check-docs.mjs "$site"
