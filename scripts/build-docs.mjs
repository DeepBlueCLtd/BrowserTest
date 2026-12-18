#!/usr/bin/env node
/**
 * Renders the system documentation package (docs/system/site.json) to HTML.
 *
 *   node scripts/build-docs.mjs [siteRoot]      (default: _site)
 *
 * Pages are written under <siteRoot>/docs/. The manifest lists every page and
 * its Markdown source; a source can be anywhere in the repository, so existing
 * documents (docs/SECURITY.md, dita/AUTHORS.md, ...) are published as they are
 * rather than copied, and cannot drift from a second copy.
 *
 * Links are written repo-relative in the Markdown, so they also work when the
 * file is read on GitHub. At build time each one is rewritten:
 *   - to another page in the manifest  → that page's relative URL
 *   - into a mounted folder (site.json "mounts", e.g. dita-demo/ → site root)
 *                                       → the published copy
 *   - to any other file in the repo     → its GitHub URL on the main branch
 * Anything else is left untouched for scripts/check-docs.mjs to report.
 *
 * Output is deterministic: no dates, no build numbers.
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteRoot = resolve(process.argv[2] ?? '_site');
const manifest = JSON.parse(readFileSync(join(repoRoot, 'docs/system/site.json'), 'utf8'));

const pages = manifest.sections.flatMap((section) =>
  section.pages.map((page) => ({ ...page, section: section.title })),
);
const pageBySrc = new Map(pages.map((page) => [page.src, page]));

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** GitHub-style heading slug, so #anchors written for GitHub keep working. */
const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/&[a-z]+;|&#\d+;/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s/g, '-');

const isExternal = (href) => /^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//');

/** Map a repo path to its published site path, or null if it is not published. */
function sitePathFor(repoPath) {
  const page = pageBySrc.get(repoPath);
  if (page) return page.out;
  for (const [from, to] of Object.entries(manifest.mounts)) {
    if (repoPath === from.replace(/\/$/, '')) return to;
    if (repoPath.startsWith(from)) return to + repoPath.slice(from.length);
  }
  return null;
}

/** Rewrite one href found in `page`'s Markdown. */
function rewriteHref(href, page) {
  if (!href || href.startsWith('#') || isExternal(href)) return href;
  const hashAt = href.indexOf('#');
  const path = hashAt === -1 ? href : href.slice(0, hashAt);
  const fragment = hashAt === -1 ? '' : href.slice(hashAt);
  if (path === '') return href;

  const repoPath = posix.normalize(posix.join(posix.dirname(page.src), path));
  if (repoPath.startsWith('..')) return href;

  const sitePath = sitePathFor(repoPath);
  if (sitePath !== null) {
    let url = posix.relative(posix.dirname(page.out), sitePath || '.');
    if (sitePath === '' || sitePath.endsWith('/')) url = `${url || '.'}/`;
    return (url || './') + fragment;
  }

  const onDisk = join(repoRoot, repoPath);
  if (existsSync(onDisk)) {
    const kind = statSync(onDisk).isDirectory() ? 'tree' : 'blob';
    return `${manifest.repoUrl}/${kind}/${manifest.branch}/${repoPath}${fragment}`;
  }
  return href;
}

function renderPage(page) {
  const slugCounts = new Map();
  const marked = new Marked({
    gfm: true,
    walkTokens(token) {
      if (token.type === 'link' || token.type === 'image') {
        token.href = rewriteHref(token.href, page);
      }
    },
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const base = slugify(html);
        const seen = slugCounts.get(base) ?? 0;
        slugCounts.set(base, seen + 1);
        const id = seen === 0 ? base : `${base}-${seen}`;
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
    },
  });

  const markdown = readFileSync(join(repoRoot, page.src), 'utf8');
  const body = marked.parse(markdown);
  const sourceUrl = `${manifest.repoUrl}/blob/${manifest.branch}/${page.src}`;
  const toRoot = posix.relative(posix.dirname(page.out), 'docs') || '.';

  const nav = manifest.sections
    .map((section) => {
      const items = section.pages
        .map((target) => {
          const url = posix.relative(posix.dirname(page.out), target.out);
          const current = target.out === page.out ? ' aria-current="page"' : '';
          return `<li><a href="${escapeHtml(url)}"${current}>${escapeHtml(target.title)}</a></li>`;
        })
        .join('');
      return `<h2>${escapeHtml(section.title)}</h2><ul>${items}</ul>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(page.title)} · ${escapeHtml(manifest.title)}</title>
<link rel="stylesheet" href="${escapeHtml(toRoot)}/docs.css">
</head>
<body>
<header class="site"><a href="${escapeHtml(toRoot)}/index.html">${escapeHtml(manifest.title)}</a></header>
<div class="layout">
<nav class="site-nav" aria-label="Documentation">
${nav}
</nav>
<main>
<p class="section-label">${escapeHtml(page.section)}</p>
${body}
<footer><p>Source: <a href="${escapeHtml(sourceUrl)}"><code>${escapeHtml(page.src)}</code></a>. Edit the Markdown there; this page is generated.</p></footer>
</main>
</div>
</body>
</html>
`;
}

const css = `:root { --ink: #1d2329; --soft: #56616c; --rule: #d8dde2; --accent: #0b5cad; --panel: #f4f6f8; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); }
header.site { padding: 12px 24px; border-bottom: 1px solid var(--rule); font-weight: 600; }
header.site a { color: var(--ink); text-decoration: none; }
.layout { display: flex; align-items: flex-start; }
nav.site-nav { flex: 0 0 260px; padding: 16px 24px; position: sticky; top: 0; max-height: 100vh; overflow: auto; font-size: 0.92rem; }
nav.site-nav h2 { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--soft); margin: 18px 0 6px; }
nav.site-nav ul { list-style: none; margin: 0; padding: 0; }
nav.site-nav li { margin: 3px 0; }
nav.site-nav a[aria-current="page"] { font-weight: 600; color: var(--ink); }
main { flex: 1; min-width: 0; max-width: 900px; padding: 8px 32px 48px; }
.section-label { color: var(--soft); font-size: 0.85rem; margin: 16px 0 0; }
a { color: var(--accent); }
h1 { font-size: 1.9rem; line-height: 1.2; margin-top: 8px; }
h2 { margin-top: 2em; }
code { font: 0.88em ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: var(--panel); padding: 1px 4px; border-radius: 3px; }
pre { background: var(--panel); padding: 12px 16px; overflow: auto; border-radius: 4px; }
pre code { padding: 0; background: none; }
table { border-collapse: collapse; margin: 1em 0; display: block; overflow-x: auto; }
th, td { border: 1px solid var(--rule); padding: 6px 10px; text-align: left; vertical-align: top; }
th { background: var(--panel); }
blockquote { margin: 1em 0; padding: 8px 16px; border-left: 4px solid #c77700; background: #fff7e8; }
img { max-width: 100%; border: 1px solid var(--rule); }
footer { margin-top: 48px; padding-top: 12px; border-top: 1px solid var(--rule); color: var(--soft); font-size: 0.85rem; }
@media (max-width: 800px) { .layout { display: block; } nav.site-nav { position: static; max-height: none; border-bottom: 1px solid var(--rule); } main { padding: 8px 16px 32px; } }
`;

let missing = 0;
for (const page of pages) {
  if (!existsSync(join(repoRoot, page.src))) {
    console.error(`✗ ${page.src}: listed in docs/system/site.json but not found`);
    missing += 1;
    continue;
  }
  const outFile = join(siteRoot, page.out);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, renderPage(page));
}
if (missing > 0) process.exit(1);

writeFileSync(join(siteRoot, 'docs', 'docs.css'), css);
console.log(
  `✓ ${pages.length} documentation pages written to ${relative(process.cwd(), join(siteRoot, 'docs')) || '.'}`,
);
