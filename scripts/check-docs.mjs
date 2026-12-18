#!/usr/bin/env node
/**
 * Checks the built documentation package.
 *
 *   node scripts/check-docs.mjs [siteRoot]      (default: _site)
 *
 * Run it on an assembled site (dita-demo at the root, docs/walkthrough at
 * walkthrough/, docs/ from build-docs.mjs), as CI and the Pages deploy do.
 * It fails when:
 *   - a local link or image in a docs page points at a file that is not there;
 *   - a #fragment into a docs page names no element id on that page;
 *   - a docs page cannot be reached by following links from docs/index.html.
 * External (http, https, mailto) links are not fetched.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix, relative, resolve, sep } from 'node:path';

const siteRoot = resolve(process.argv[2] ?? '_site');
const docsRoot = join(siteRoot, 'docs');
if (!existsSync(join(docsRoot, 'index.html'))) {
  console.error(`✗ ${docsRoot}/index.html not found: run scripts/build-docs.mjs first`);
  process.exit(1);
}

const toSitePath = (file) => relative(siteRoot, file).split(sep).join('/');

function listHtml(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listHtml(full);
    return name.endsWith('.html') ? [toSitePath(full)] : [];
  });
}

const decode = (text) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const docsPages = listHtml(docsRoot);
const idsCache = new Map();
function idsOf(sitePath) {
  if (!idsCache.has(sitePath)) {
    const html = readFileSync(join(siteRoot, sitePath), 'utf8');
    idsCache.set(sitePath, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1]))));
  }
  return idsCache.get(sitePath);
}

/** Resolve a local href on `fromPage` to an existing site path, or null. */
function resolveLocal(fromPage, path) {
  let target = posix.normalize(posix.join(posix.dirname(fromPage), path));
  if (target.startsWith('..')) return null;
  const full = join(siteRoot, target);
  if (path.endsWith('/') || (existsSync(full) && statSync(full).isDirectory())) {
    target = posix.join(target, 'index.html');
  }
  return existsSync(join(siteRoot, target)) ? target : null;
}

const problems = [];
const linksFrom = new Map();

for (const page of docsPages) {
  const html = readFileSync(join(siteRoot, page), 'utf8');
  const targets = [];
  for (const match of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const href = decode(match[1]);
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) continue;
    const hashAt = href.indexOf('#');
    const path = hashAt === -1 ? href : href.slice(0, hashAt);
    const fragment = hashAt === -1 ? '' : decodeURIComponent(href.slice(hashAt + 1));

    const target = path === '' ? page : resolveLocal(page, path);
    if (target === null) {
      problems.push(`${page}: broken link "${href}"`);
      continue;
    }
    if (
      fragment &&
      target.startsWith('docs/') &&
      target.endsWith('.html') &&
      !idsOf(target).has(fragment)
    ) {
      problems.push(`${page}: "${href}" names no id "${fragment}" on ${target}`);
    }
    targets.push(target);
  }
  linksFrom.set(page, targets);
}

const reached = new Set(['docs/index.html']);
const queue = ['docs/index.html'];
while (queue.length > 0) {
  for (const target of linksFrom.get(queue.shift()) ?? []) {
    if (linksFrom.has(target) && !reached.has(target)) {
      reached.add(target);
      queue.push(target);
    }
  }
}
for (const page of docsPages) {
  if (!reached.has(page)) problems.push(`${page}: not reachable from docs/index.html`);
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`✗ ${problem}`);
  console.error(`\n${problems.length} problem(s) in the documentation package.`);
  process.exit(1);
}
console.log(
  `✓ ${docsPages.length} documentation pages: every local link resolves and every page is reachable`,
);
