#!/usr/bin/env node
/**
 * Adds a line of links to the published copy of the demo's home page: what
 * BrowserTest is, its documentation and the walkthrough.
 *
 *   node scripts/link-docs-from-demo.mjs <siteRoot>
 *
 * Only the copy on the Pages site is changed. The committed dita-demo/ stays
 * exactly as Oxygen published it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const page = join(resolve(process.argv[2] ?? '_site'), 'index.html');
const html = readFileSync(page, 'utf8');

const links = `<nav aria-label="About this demo" style="padding: 1rem; text-align: center">
This is a public demo of BrowserTest.
<a href="docs/overview.html">What it is</a> ·
<a href="docs/index.html">Documentation</a> ·
<a href="walkthrough/index.html">Slide walkthrough</a>
</nav>
`;

// Inside the content area: the layout sets out the body itself, so a new child of it has no place
const content = /<div class="[^"]*\bwh_content_area\b[^"]*"[^>]*>/;
if (!content.test(html)) {
  console.error('✗ dita-demo/index.html has no content area: scripts/link-docs-from-demo.mjs needs a new place');
  process.exit(1);
}
writeFileSync(page, html.replace(content, (match) => match + links));
console.log('✓ Documentation linked from the demo home page');
