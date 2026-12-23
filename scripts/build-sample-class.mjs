#!/usr/bin/env node
/**
 * Builds the sample-class site: a copy of the published demo (dita-demo/) with twelve
 * invented students, so that the instructor's views have something to show. A real
 * publish has no class until students have logged in on that computer. Run after
 * `npm run build:dita`, which puts the current quiz script into dita-demo/.
 *
 *   node scripts/build-sample-class.mjs <siteDir>
 *
 * writes <siteDir>/sample-class/ (the demo) and <siteDir>/sample-class/sample/ (the bar
 * from docs/sample-class/, and the generated students.js). It holds the demo's right
 * answers, so it is for the Pages site only and never part of the template.
 */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = process.argv[2];
if (!siteDir) {
  console.error('Usage: node scripts/build-sample-class.mjs <siteDir>');
  process.exit(1);
}

const out = resolve(siteDir, 'sample-class');
const sample = join(out, 'sample');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'dita-demo'), out, { recursive: true });
cpSync(join(root, 'docs', 'sample-class'), sample, { recursive: true });

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (path === sample) return [];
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

// ---- The course: the list the publish wrote into every page (courseList.xsl) ----

const index = readFileSync(join(out, 'index.html'), 'utf8');
const list = /id="qd-course"[\s\S]*?<\/span><\/span>/.exec(index)?.[0] ?? '';
const course = [];
const answerKeys = new Map();
const analysisHeads = new Map();
for (const [, attrs] of list.matchAll(/<span([^>]*\bdata-href=[^>]*)>/g)) {
  const attr = (name) => new RegExp(`\\b${name}="([^"]*)"`).exec(attrs)?.[1] ?? '';
  const html = readFileSync(join(out, attr('data-href')), 'utf8');
  const id = basename(attr('data-href'), '.html');
  course.push({ id, questions: Number(attr('data-questions')), cells: Number(attr('data-cells')) });
  answerKeys.set(id, { quiz: rows(html, 'qd-quiz'), analysis: rows(html, 'qd-analysis') });
  const table = /<table class="[^"]*\bqd-analysis\b[\s\S]*?<\/table>/.exec(html)?.[0] ?? '';
  analysisHeads.set(id, [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => text(m[1])));
}
if (!course.some((p) => p.questions)) {
  console.error('dita-demo/index.html holds no course list (#qd-course), so there is nothing to answer');
  process.exit(1);
}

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
writeFileSync(join(sample, 'students.js'), `window.SAMPLE_CLASS = ${JSON.stringify(students)};\n`);

// ---- Link the bar into every page ----

let pages = 0;
for (const page of htmlFiles(out)) {
  let html = readFileSync(page, 'utf8');
  if (!html.includes('</head>')) continue;
  const to = (name) => relative(dirname(page), join(sample, name)).split(sep).join('/');
  html = html.replace(
    '</head>',
    `<link rel="stylesheet" href="${to('sample-bar.css')}">` +
      ['students.js', 'sample-bar.js'].map((f) => `<script defer src="${to(f)}"></script>`).join('') +
      '</head>',
  );
  // Its own database, so the invented class never mixes with the demo's records
  html = html.replace(/(id="qd-db-name"[^>]*>)[^<]*/, '$1BrowserTestSampleClassDB');
  writeFileSync(page, html);
  pages++;
}

// ---- Addresses shared for feedback on the trials this replaces ----

for (const [old, target] of [
  ['layout-options/layouts/about.html', '../../sample-class/page-index.html'],
  ['layout-options/page-index.html', '../sample-class/page-index.html'],
  ['style-options/options/about.html', '../../sample-class/page-index.html'],
]) {
  const file = join(resolve(siteDir), old);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>This trial has finished</title>` +
      `<meta http-equiv="refresh" content="0; url=${target}"></head>` +
      `<body><p>This trial has finished. <a href="${target}">Open the demo with a sample class</a>.</p></body></html>\n`,
  );
}
console.log(`Sample class: ${students.length} students on ${pages} pages at ${relative(root, out) || out}`);
