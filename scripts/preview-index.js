#!/usr/bin/env node
/**
 * Records a PR preview in the gh-pages checkout and rewrites the preview index.
 *
 * PR previews are kept, not deleted when the PR closes, under previews/pr-N/.
 * previews/previews.json is the record of every preview published, and
 * previews/index.html lists them newest first. The index is plain HTML, so it
 * reads with JavaScript off.
 *
 * Usage (from the pr-preview workflow, with the PR's details in the environment):
 *   node scripts/preview-index.js <gh-pages dir>
 *
 * Environment:
 *   PR_NUMBER  required
 *   PR_STATE   open | merged | closed (default open)
 *   PR_TITLE, PR_AUTHOR, PR_BRANCH, PR_SHA, PR_URL   recorded when given
 *   PUBLISHED  set to "true" when this run deployed new preview files; the
 *              entry's published time moves only then, so closing a PR does
 *              not reorder the list
 *
 * Run with no PR_NUMBER to only rewrite index.html from the existing record.
 *
 * Previews used to live at the site root as pr-N/ and were deleted on close.
 * Any still there are moved into previews/ (or dropped, if stale) and listed
 * after the dated ones, since when they were published was never recorded.
 */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { join } from 'path';

const site = process.argv[2];
if (!site) {
  console.error('Usage: node scripts/preview-index.js <gh-pages dir>');
  process.exit(2);
}

const dir = join(site, 'previews');
const recordPath = join(dir, 'previews.json');
mkdirSync(dir, { recursive: true });

/** @type {Record<string, any>} */
const record = existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, 'utf8')) : {};

for (const name of readdirSync(site)) {
  const m = /^pr-(\d+)$/.exec(name);
  if (!m) continue;
  const n = Number(m[1]);
  const from = join(site, name);
  const to = join(dir, name);
  // A root copy is from the old workflow, which an open PR keeps using until
  // it picks up this one. It is the newer copy unless this workflow has since
  // published the PR here, in which case it is stale.
  if (existsSync(to)) {
    if (record[n]?.published) {
      rmSync(from, { recursive: true, force: true });
      console.log(`Removed stale ${name}/ (previews/${name}/ is newer)`);
      continue;
    }
    rmSync(to, { recursive: true, force: true });
  }
  renameSync(from, to);
  record[n] ??= {
    number: n,
    published: '',
    state: 'unknown',
    title: '(published before this index)',
  };
  console.log(`Moved ${name}/ into previews/`);
}

const env = process.env;
if (env.PR_NUMBER) {
  const number = String(Number(env.PR_NUMBER));
  if (number === 'NaN') throw new Error(`PR_NUMBER is not a number: ${env.PR_NUMBER}`);
  const now = new Date().toISOString();
  const entry = record[number] ?? { number: Number(number), published: now };
  for (const [key, name] of [
    ['title', 'PR_TITLE'],
    ['author', 'PR_AUTHOR'],
    ['branch', 'PR_BRANCH'],
    ['sha', 'PR_SHA'],
    ['url', 'PR_URL'],
  ]) {
    if (env[name]) entry[key] = env[name];
  }
  entry.state = env.PR_STATE || 'open';
  if (env.PUBLISHED === 'true') entry.published = now;
  entry.updated = now;
  record[number] = entry;
}

writeFileSync(recordPath, JSON.stringify(record, null, 2) + '\n');

/** @param {unknown} s */
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  );

/** @param {unknown} url */
const safeHref = (url) => (typeof url === 'string' && url.startsWith('https://') ? esc(url) : '');

/**
 * Links to the parts of a preview that are on disk. Storybook is removed when
 * the PR closes (it is ~6 MB of framework code, the same in every PR), so a
 * closed preview offers WebHelp and the walkthrough only. The style options (a
 * second copy of the demo) are removed on close too.
 * @param {number} n
 */
const links = (n) =>
  [
    ['', 'WebHelp'],
    ['storybook/', 'Storybook'],
    ['walkthrough/', 'Walkthrough'],
    ['style-options/options/about.html', 'Style options'],
    ['layout-options/layouts/about.html', 'Layout options'],
  ]
    .filter(([sub]) => existsSync(join(dir, `pr-${n}`, sub)))
    .map(([sub, label]) => `<a href="pr-${n}/${sub}">${label}</a>`)
    .join(' · ');

const entries = Object.values(record).sort(
  (a, b) => String(b.published).localeCompare(String(a.published)) || b.number - a.number,
);

const rows = entries
  .map((e) => {
    const n = Number(e.number);
    const pr = safeHref(e.url) ? `<a href="${safeHref(e.url)}">#${n}</a>` : `#${n}`;
    const sha = e.sha ? `<code>${esc(String(e.sha).slice(0, 7))}</code>` : '';
    return `    <tr>
      <td>${e.published ? esc(String(e.published).slice(0, 16).replace('T', ' ')) : 'unknown'}</td>
      <td>${pr}</td>
      <td>${esc(e.title)}</td>
      <td class="state ${esc(e.state)}">${esc(e.state)}</td>
      <td>${links(n)}</td>
      <td>${esc(e.branch)} ${sha}</td>
    </tr>`;
  })
  .join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>BrowserTest PR previews</title>
  <style>
    body { font: 14px/1.4 system-ui, sans-serif; margin: 2rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { text-align: left; padding: 0.4rem 0.6rem; border-bottom: 1px solid #ddd; vertical-align: top; }
    th { background: #f4f4f4; }
    .state.open { color: #1a7f37; } .state.merged { color: #8250df; } .state.closed { color: #cf222e; }
  </style>
</head>
<body>
  <p><a href="../">BrowserTest demo home</a></p>
  <h1>PR previews</h1>
  <p>Every published PR preview, most recently published first. Times are UTC.</p>
  <table>
    <thead><tr><th>Published</th><th>PR</th><th>Title</th><th>State</th><th>Preview</th><th>Branch</th></tr></thead>
    <tbody>
${rows || '    <tr><td colspan="6">No previews yet.</td></tr>'}
    </tbody>
  </table>
</body>
</html>
`;

writeFileSync(join(dir, 'index.html'), html);
console.log(`Preview index: ${entries.length} preview(s)`);
