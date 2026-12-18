#!/usr/bin/env node
/**
 * Builds the style-options site: a copy of the published demo (dita-demo/) with
 * docs/style-options/style-switcher.js linked into every page, so stakeholders can
 * switch between the trial looks on the real demo. Run after `npm run build:dita`,
 * which puts the current quiz script into dita-demo/.
 *
 *   node scripts/build-style-options.mjs <siteDir>
 *
 * writes <siteDir>/style-options/ (the demo) and <siteDir>/style-options/options/
 * (the switcher, the themes and the about page). Nothing here is part of the
 * template; see docs/style-options/README.md.
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = process.argv[2];
if (!siteDir) {
  console.error('Usage: node scripts/build-style-options.mjs <siteDir>');
  process.exit(1);
}

const out = resolve(siteDir, 'style-options');
// Not "_options": GitHub Pages runs Jekyll, which drops folders starting with "_".
const options = join(out, 'options');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'dita-demo'), out, { recursive: true });
mkdirSync(options);
for (const name of ['style-switcher.js', 'about.html', 'themes', 'fonts']) {
  cpSync(join(root, 'docs', 'style-options', name), join(options, name), { recursive: true });
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path === options) return [];
    return statSync(path).isDirectory() ? htmlFiles(path) : name.endsWith('.html') ? [path] : [];
  });
}

let pages = 0;
for (const page of htmlFiles(out)) {
  const html = readFileSync(page, 'utf8');
  if (!html.includes('</head>')) continue;
  const href = relative(dirname(page), join(options, 'style-switcher.js')).split(sep).join('/');
  writeFileSync(page, html.replace('</head>', `<script src="${href}"></script></head>`));
  pages++;
}
console.log(`Style options: ${pages} pages at ${relative(root, out) || out}`);
