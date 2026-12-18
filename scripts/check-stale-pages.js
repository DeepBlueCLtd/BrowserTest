#!/usr/bin/env node

/**
 * Stale page check for the committed demo publication (dita-demo/).
 *
 * Oxygen publishes straight into dita-demo/ and does not empty the folder
 * first, so a topic that was renamed or removed leaves its old page behind.
 * This walks the links from index.html and fails on any HTML page nothing
 * reaches. Oxygen's own root pages (search, index terms, context help) are
 * opened by script, not by a link, so they are allowed.
 *
 * Usage:
 *   npm run check:stale-pages -- dita-demo
 *
 * Exit code 1 when a page is unreachable.
 */

import { readdirSync, readFileSync, statSync, existsSync } from 'fs';
import { join, relative, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

/** Root pages Oxygen WebHelp generates and opens by script. */
export const SCRIPT_OPENED_PAGES = ['search.html', 'indexTerms.html', 'cshelp.html'];

const LOCAL_HTML_LINK = /(?:href|src)="([^"#?]+\.html)/g;

/**
 * @param {string} dir
 * @returns {string[]} Every .html file under dir
 */
function listHtml(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...listHtml(path));
    else if (name.endsWith('.html')) files.push(path);
  }
  return files;
}

/**
 * @param {string} outputDir - Published output folder
 * @returns {string[]} Pages, relative to outputDir, that no link reaches
 */
export function findStalePages(outputDir) {
  const root = resolve(outputDir);
  const reached = new Set();
  const queue = [join(root, 'index.html')];
  while (queue.length > 0) {
    const page = queue.pop();
    if (reached.has(page) || !existsSync(page)) continue;
    reached.add(page);
    for (const [, href] of readFileSync(page, 'utf8').matchAll(LOCAL_HTML_LINK)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) continue; // http:, file:, ...
      queue.push(resolve(dirname(page), decodeURIComponent(href)));
    }
  }
  return listHtml(root)
    .filter((page) => !reached.has(page))
    .map((page) => relative(root, page).split('\\').join('/'))
    .filter((page) => !SCRIPT_OPENED_PAGES.includes(page))
    .sort();
}

function main() {
  const outputDir = process.argv[2];
  if (!outputDir || !existsSync(join(outputDir, 'index.html'))) {
    console.error('Usage: node scripts/check-stale-pages.js <output-dir containing index.html>');
    process.exit(2);
  }
  const stale = findStalePages(outputDir);
  if (stale.length === 0) {
    console.log(`✅ Every page in ${outputDir} is reachable from index.html`);
    return;
  }
  console.error(`❌ ${stale.length} page(s) in ${outputDir} are not linked from the publication:`);
  for (const page of stale) console.error(`   ${page}`);
  console.error('They are probably left over from an earlier publish: delete them and commit.');
  process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
