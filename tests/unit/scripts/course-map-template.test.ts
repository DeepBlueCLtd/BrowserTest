/**
 * The Course map layout as an Oxygen template (trial).
 *
 * Oxygen is not available in CI. These run its course list on files shaped
 * like DITA-OT's temporary folder, and pin the wiring of the second template
 * descriptor, so that a publish is the only thing left to prove.
 */

import { describe, it, expect } from 'vitest';
import { spawnSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import { JSDOM } from 'jsdom';

const root = resolve(__dirname, '../../..');
const template = resolve(root, 'dita/template');
const read = (rel: string): string => readFileSync(resolve(root, rel), 'utf8');

const topic = (title: string, body: string): string =>
  `<topic class="- topic/topic " id="t"><title class="- topic/title ">${title}</title>` +
  `<body class="- topic/body ">${body}</body></topic>`;
const cells = (...classes: string[]): string =>
  classes.map((c) => `<stentry class="- topic/stentry " outputclass="${c}"/>`).join('');
const table = (outputclass: string, rows: string[]): string =>
  `<simpletable class="- topic/simpletable " outputclass="${outputclass}">` +
  `<sthead class="- topic/sthead ">${cells('')}</sthead>` +
  rows.map((r) => `<strow class="- topic/strow ">${r}</strow>`).join('') +
  `</simpletable>`;
const link = (href: string, outputclass: string): string =>
  `<xref class="- topic/xref " href="${href}" outputclass="${outputclass}"/>`;

/** Write a DITA-OT-like temporary folder and return the published #qd-course element. */
function publish(files: Record<string, string>, links: string[]): Element {
  const temp = mkdtempSync(join(tmpdir(), 'qd-course-'));
  const all: Record<string, string> = {
    ...files,
    'index.ditamap':
      `<map class="- map/map ">` +
      links.map((l) => `<topicref class="- map/topicref " href="${l}"/>`).join('') +
      `</map>`,
  };
  // The job file lists topics in no useful order, as DITA-OT's does
  all['.job.xml'] =
    `<job><files>` +
    Object.keys(all)
      .sort()
      .reverse()
      .map((f) =>
        f.endsWith('.ditamap')
          ? `<file uri="${f}" format="ditamap" input="true"/>`
          : `<file uri="${f}" format="dita"/>`,
      )
      .join('') +
    `</files></job>`;
  for (const [name, xml] of Object.entries(all)) {
    mkdirSync(dirname(join(temp, name)), { recursive: true });
    writeFileSync(join(temp, name), xml);
  }
  const page = join(temp, 'header.xml');
  writeFileSync(page, '<header class="wh_header c-nav-bar"/>');
  const run = spawnSync(
    process.execPath,
    [
      resolve(root, 'node_modules/xslt3/xslt3.js'),
      `-xsl:${resolve(root, 'tests/fixtures/xslt/course-list-harness.xsl')}`,
      `-s:${page}`,
      `temp=${temp}`,
    ],
    { encoding: 'utf8' },
  );
  expect(run.stderr).toBe('');
  const list = new JSDOM(run.stdout, { contentType: 'text/xml' }).window.document.querySelector(
    '#qd-course',
  );
  if (!list) throw new Error(`no #qd-course in ${run.stdout}`);
  return list;
}

const summary = (list: Element): string[] =>
  Array.from(list.children).map((p) =>
    [
      p.getAttribute('data-href'),
      p.textContent,
      p.getAttribute('data-questions'),
      p.getAttribute('data-cells'),
      p.getAttribute('data-grams'),
    ].join('|'),
  );

const quiz = (n: number): string => table('qd-quiz', Array<string>(n).fill(cells('', '', '')));

describe('courseList.xsl: the course list written at publish time', () => {
  it('lists the pages the contents page links to, in its order, with their counts', () => {
    const list = publish(
      {
        'contents.dita': topic(
          'Assessment',
          link('Pages/b.dita', 'enterBtn quizPageBtn') +
            link('Pages/read.dita', 'enterBtn') +
            link('Pages/a.dita', 'enterBtn quizPageBtn') +
            link('Pages/b.dita', 'enterBtn quizPageBtn') +
            link('about.dita', ''),
        ),
        'about.dita': topic('About', ''),
        'Pages/read.dita': topic('Read <b class="+ topic/ph hi-d/b ">this</b> &amp; "that"', ''),
        'Pages/a.dita': topic('A', quiz(3)),
        'Pages/b.dita': topic(
          'B',
          `<table class="- topic/table " outputclass="gram-config"/>` +
            table('qd-analysis', [cells('', 'interactive'), cells('', 'interactive wide')]) +
            quiz(1),
        ),
      },
      ['about.dita', 'contents.dita'],
    );
    expect(list.getAttribute('data-qd-source')).toBe('job');
    expect(list.getAttribute('data-contents')).toBe('contents.html');
    expect(summary(list)).toEqual([
      'Pages/b.html|B|1|2|1',
      'Pages/read.html|Read this & "that"|0|0|0',
      'Pages/a.html|A|3|0|0',
    ]);
  }, 30_000);

  it('joins several contents pages in map order', () => {
    const list = publish(
      {
        'week1.dita': topic('Week 1', link('w1/a.dita', 'quizPageBtn')),
        'week2.dita': topic('Week 2', link('w2/a.dita', 'quizPageBtn')),
        'w1/a.dita': topic('One', quiz(1)),
        'w2/a.dita': topic('Two', quiz(2)),
      },
      ['week1.dita', 'week2.dita'],
    );
    expect(summary(list)).toEqual(['w1/a.html|One|1|0|0', 'w2/a.html|Two|2|0|0']);
  }, 30_000);

  it('without a contents page, lists the pages with work on them in map order', () => {
    const list = publish(
      {
        'z.dita': topic('Z', quiz(1)),
        'intro.dita': topic('Intro', ''),
        'a.dita': topic('A', quiz(2)),
      },
      ['z.dita', 'intro.dita', 'a.dita'],
    );
    expect(list.hasAttribute('data-contents')).toBe(false);
    expect(summary(list)).toEqual(['z.html|Z|1|0|0', 'a.html|A|2|0|0']);
  }, 30_000);
});

describe('Course map template descriptor', () => {
  const quizOpt = read('dita/template/browsertest-quiz.opt');
  const mapOpt = read('dita/template/browsertest-course-map.opt');
  const lines = (opt: string): string[] =>
    opt
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(name|description)>[^<]*<\/\1>/g, '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

  it("differs from today's only in the head fragment, the page stylesheets and its folder", () => {
    const today = lines(quizOpt);
    const added = lines(mapOpt).filter((l) => !today.includes(l));
    expect([...new Set(added)]).toEqual([
      'file="page-templates-fragments/page-head-course-map.xml"',
      'file="xslt/courseMapMainPage.xsl"',
      'file="xslt/courseMapTopicPage.xsl"',
      '<include name="course-map/**/*"/>',
    ]);
    const dropped = today.filter((l) => !lines(mapOpt).includes(l));
    expect([...new Set(dropped)]).toEqual([
      'file="page-templates-fragments/page-head.xml"',
      'file="xslt/customMainPage.xsl"',
      'file="xslt/customTopicPage.xsl"',
    ]);
  });

  it('names only files that exist', () => {
    for (const [, file] of mapOpt.matchAll(/\bfile="([^"]+)"/g)) {
      if (file === 'oxygen-tiles.png') continue; // the gallery picture, absent today too
      expect(existsSync(resolve(template, file ?? '')), file).toBe(true);
    }
  });

  it('loads every script the ordinary template does, after the layout', () => {
    const src = (file: string): string[] =>
      [
        ...read(`dita/template/page-templates-fragments/${file}`).matchAll(
          /(?:src|href)="\$\{oxygen-webhelp-assets-dir\}\/template\/([^?"]+)/g,
        ),
      ].map((m) => m[1] ?? '');
    const map = src('page-head-course-map.xml');
    const own = map.filter((f) => f.startsWith('course-map/'));
    expect(map).toEqual([...own, ...src('page-head.xml')]);
    expect(own.slice(-2)).toEqual(['course-map/head.js', 'course-map/layout.js']);
    for (const f of own) expect(existsSync(resolve(template, f)), f).toBe(true);
  });

  it("the project file publishes it to its own folder and database, not over today's", () => {
    const xpr = read('dita/dita/browsertest-quiz.xpr');
    const scenario = xpr
      .split('<ditaScenario>')
      .find((s) => s.includes('<String>BrowserTest Quiz, Course map (trial)</String>'));
    expect(scenario).toContain('<String>browsertest-course-map.opt</String>');
    expect(scenario).toContain('<String>${pd}/../../dita-demo-course-map</String>');
    expect(scenario).toContain('<String>BrowserTestCourseMapDB</String>');
  });
});

// An XML error stops an author's publish. One got in: "--" inside a comment.
describe('Template and project files are well-formed XML', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
    );
  const files = [...walk(template), resolve(root, 'dita/dita/browsertest-quiz.xpr')].filter((f) =>
    /\.(opt|xsl|xml|xpr)$/.test(f),
  );

  it.each(files.map((f) => f.slice(root.length + 1)))('%s', (file) => {
    expect(() => new JSDOM(read(file), { contentType: 'text/xml' })).not.toThrow();
  });
});
