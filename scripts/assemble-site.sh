#!/usr/bin/env bash
# Assembles the published site: the demo publication at the root, the slide
# walkthrough at walkthrough/, the system documentation at docs/, the style
# options (the demo with a theme switcher) at style-options/, and the layout
# trial (the demo in a new layout) at layout-options/.
# Used by the Pages deploy, the PR preview and CI, so all three publish the
# same layout.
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
node scripts/build-style-options.mjs "$site"
node scripts/build-layout-options.mjs "$site"
node scripts/link-docs-from-demo.mjs "$site"
node scripts/check-docs.mjs "$site"
