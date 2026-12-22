#!/usr/bin/env node
/**
 * Builds the layout-options site: a copy of the published demo (dita-demo/) with the
 * trial layouts in docs/layout-options/ linked into every page. Run after
 * `npm run build:dita`, which puts the current quiz script into dita-demo/.
 *
 *   node scripts/build-layout-options.mjs <siteDir>
 *
 * writes <siteDir>/layout-options/ (the demo) and <siteDir>/layout-options/layouts/
 * (scripts, styles, fonts, and two generated files):
 *
 *   course.js        the page list with question counts. A real template would write
 *                    this at publish time, as quizQuestionTotal.xsl does the total.
 *   sample-class.js  twelve invented students, so the instructor views have something
 *                    to show. Trial only: it holds the demo's right answers.
 *
 * Nothing here is part of the template; see docs/layout-options/README.md.
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = process.argv[2];
if (!siteDir) {
  console.error('Usage: node scripts/build-layout-options.mjs <siteDir>');
  process.exit(1);
}

const out = resolve(siteDir, 'layout-options');
// Not "_layouts": GitHub Pages runs Jekyll, which drops folders starting with "_".
const layouts = join(out, 'layouts');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'dita-demo'), out, { recursive: true });
cpSync(join(root, 'docs', 'layout-options'), layouts, { recursive: true });
// The course map's own files live in the Oxygen template, which can publish it too
cpSync(join(root, 'dita', 'template', 'course-map'), layouts, { recursive: true });

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path === layouts) return [];
    return statSync(path).isDirectory() ? htmlFiles(path) : name.endsWith('.html') ? [path] : [];
  });
}

const text = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** Body rows of the first table with a class, each as its cells' raw HTML. */
function rows(html, cls) {
  const table = new RegExp(`<table class="[^"]*\\b${cls}\\b[\\s\\S]*?</table>`).exec(html)?.[0];
  const body = table && /<tbody[^>]*>([\s\S]*)<\/tbody>/.exec(table)?.[1];
  if (!body) return [];
  return [...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
    [...m[1].matchAll(/<td([^>]*)>([\s\S]*?)<\/td>/g)].map((c) => ({ attrs: c[1], html: c[2] })),
  );
}

// ---- The course: every page the Assessment index links to, in its order ----

const index = readFileSync(join(out, 'page-index.html'), 'utf8');
const course = [];
const answerKeys = new Map();
const analysisHeads = new Map();
for (const link of index.matchAll(/<a class="[^"]*\benterBtn\b[^"]*" href="([^"]+)">([\s\S]*?)<\/a>/g)) {
  const html = readFileSync(join(out, link[1]), 'utf8');
  const quiz = rows(html, 'qd-quiz');
  const analysis = rows(html, 'qd-analysis');
  const cells = analysis.flat().filter((c) => /\binteractive\b/.test(c.attrs)).length;
  const grams = [...html.matchAll(/<table class="[^"]*\bgram-config\b/g)].length;
  const id = basename(link[1], '.html');
  course.push({ id, title: text(link[2]), href: link[1], questions: quiz.length, cells, grams });
  answerKeys.set(id, { quiz, analysis });
  const table = /<table class="[^"]*\bqd-analysis\b[\s\S]*?<\/table>/.exec(html)?.[0] ?? '';
  analysisHeads.set(id, [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => text(m[1])));
}
writeFileSync(join(layouts, 'course.js'), `window.LX_COURSE = ${JSON.stringify(course, null, 1)};\n`);

// ---- The sample class ----

const key = /id="qd-answer-key"[^>]*>([^<]+)</.exec(index)?.[1] ?? '';
const ALPHABET = '0123456789-+.';
const decode = (v) =>
  v.startsWith('qd1:') ? [...v.slice(4)].map((ch) => ALPHABET[key.indexOf(ch)]).join('') : v;

// A small seeded generator, so every build makes the same class
let seed = 20261222;
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

/** As generateCellKey() in src/services/analysis-parser.ts, for an empty cell. */
const cellKey = (row, col) => `R${row}C${col}#f:${(5381).toString(16).padStart(8, '0')}`;

// What the invented students write, by a word in the field's label or column heading
const NOTES = [
  [/source|classif/i, ['Merchant, single screw', 'Merchant', 'Fishing vessel', 'Merchant, possibly twin screw']],
  [/frequency|line/i, ['172 to 180', '170 to 185', 'Around 175', '172 to 240']],
  [/confidence/i, ['High', 'Medium', 'Medium to high', 'Low']],
  [/environment|noise/i, ['Low sea state', 'Distant shipping', 'Rain late in the gram', 'Not considered']],
  [/bearing|course/i, ['045', '050', '048', 'Not enough to say']],
  [/speed|number/i, ['2', '3', '2, maybe 3', '4']],
  [/recommend|action|mode/i, ['Hold and keep passive watch', 'Continue tracking', 'Report and hold', 'Close to confirm']],
  [/./, ['Steady lines, no drift', 'Broken line near 175 Hz', 'Strong line, fades after 15 s', 'Steady']],
];
const note = (label) => {
  const options = NOTES.find(([pattern]) => pattern.test(label))[1];
  return options[Math.min(3, Math.floor(random() * 5))];
};
// [name, service ID, chance of a right answer, share of the course done]
const CLASS = [
  ['J Smith', '30012345', 0.7, 0.45],
  ['A Barker', '30018211', 0.9, 1],
  ['B Chaudhry', '30015520', 0.85, 1],
  ['C Doyle', '30017734', 0.55, 0.8],
  ['D Evans', '30011902', 0.75, 1],
  ['E Fraser', '30019047', 0.4, 0.6],
  ['F Grant', '30013368', 0.95, 1],
  ['G Hughes', '30016675', 0.65, 0.7],
  ['H Iqbal', '30014419', 0.8, 0.9],
  ['K Lowe', '30010083', 0.5, 0.35],
  ['M Novak', '30018856', 0.7, 1],
  ['N Okafor', '30012291', 0.88, 0.95],
];
// Some questions trip up most of the class, so a debrief has something to find
const HARD = new Set(['quiz-mixed:1', 'quiz-mixed:6', 'quiz-mcq:2', 'gram-1:1', 'quiz-numeric:3', 'gramless-2:1']);

const students = CLASS.map(([name, serviceId, skill, done], s) => {
  const pages = {};
  let attempted = 0;
  let correct = 0;
  const quizPages = course.filter((p) => p.questions || p.cells);
  const lastPage = quizPages.length * done;
  quizPages.forEach((page, p) => {
    if (p >= lastPage) return;
    const { quiz, analysis } = answerKeys.get(page.id);
    const half = p + 1 >= lastPage && done < 1; // stopped part-way through this one
    const when = (i) => new Date(Date.UTC(2026, 11, 14 + Math.floor(p / 3), 9 + (p % 3), 5 + s * 2 + i)).toISOString();
    const answers = quiz.slice(0, half ? Math.ceil(quiz.length / 2) : quiz.length).map((row, q) => {
      const right = decode(text(row[1].html));
      const options = [...row[2].html.matchAll(/<li/g)].length;
      const first = random() < skill - (HARD.has(`${page.id}:${q}`) ? 0.45 : 0);
      const success = first || random() < 0.25;
      const others = Array.from({ length: options }, (_, i) => String(i + 1)).filter((o) => o !== right);
      // Wrong answers cluster on one distractor, as they do in life
      const wrong = options
        ? others[random() < 0.65 ? 0 : Math.floor(random() * others.length)]
        : String(Number(right) * 2 + (random() < 0.6 ? 2 : 10));
      attempted++;
      if (success) correct++;
      return { answer: success ? right : wrong, success, timestamp: when(q), attempts: first ? 1 : success ? 2 : 1, firstSuccess: first };
    });
    const data = { answers, totalQuestions: quiz.length, state: 'incomplete', firstAttempted: when(0), lastAttempted: when(quiz.length) };
    if (page.cells) {
      const cells = {};
      let n = 0;
      const heads = analysisHeads.get(page.id);
      analysis.forEach((row, r) =>
        row.forEach((c, i) => {
          if (/\binteractive\b/.test(c.attrs) && (!half || n < page.cells / 2)) {
            cells[cellKey(r, i)] = note(heads[i] ?? text(row[0].html));
            n++;
          }
        }),
      );
      data.analysis = { tableId: 'sample', cells, totalCells: page.cells, firstEdited: when(0), lastEdited: when(1), labels: {} };
    }
    if (!half) data.state = 'complete';
    pages[page.id] = data;
  });
  return { schema: 3, docId: 'sample', serviceId, name, attempted, correct, updated: '2026-12-18T11:00:00.000Z', pages };
});
writeFileSync(join(layouts, 'sample-class.js'), `window.LX_SAMPLE_CLASS = ${JSON.stringify(students)};\n`);

// ---- Link the layouts into every page ----

let pages = 0;
for (const page of htmlFiles(out)) {
  let html = readFileSync(page, 'utf8');
  if (!html.includes('</head>')) continue;
  const to = (name) => relative(dirname(page), join(layouts, name)).split(sep).join('/');
  // The shell must stand before the quiz script and GramFrame look for their places in it
  const deferred = ['course.js', 'sample-class.js', 'layout.js'].map((f) => `<script defer src="${to(f)}"></script>`).join('');
  html = html.replace(/<script(?=[^>]*gramframe\.bundle\.js)/, `${deferred}<script`);
  if (!html.includes(deferred)) html = html.replace('</head>', `${deferred}</head>`);
  html = html.replace('</head>', `<script src="${to('layout-head.js')}"></script></head>`);
  // Its own database, so trial data never mixes with the demo's
  html = html.replace(/(id="qd-db-name"[^>]*>)[^<]*/, '$1BrowserTestLayoutTrialDB');
  // The demo's note describes light-mode shading, which the dark trial layouts don't have
  html = html.replace(
    /Gray cells \(with\s+background-color\) are read-only\.\s+White cells are editable\./g,
    'Click an empty cell to fill it in. The cells already filled in are read-only.',
  );
  writeFileSync(page, html);
  pages++;
}
console.log(`Layout options: ${pages} pages at ${relative(root, out) || out}`);
