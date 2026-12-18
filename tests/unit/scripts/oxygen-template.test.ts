/**
 * Structural checks on the Oxygen publishing template (SRD 013 WP3, SCO-05).
 *
 * Oxygen is not available in CI, so these pin the wiring that would otherwise
 * only fail inside an author's publish: every page stylesheet imports the
 * shared header, and the header imports the modules whose functions it calls.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { resolve } from 'path';

const xslt = (name: string): string =>
  readFileSync(resolve(__dirname, '../../../dita/template/xslt', name), 'utf8');

describe('Oxygen template wiring', () => {
  it.each(['customTopicPage.xsl', 'customMainPage.xsl', 'customSearchPage.xsl'])(
    '%s imports the shared header',
    (file) => {
      expect(xslt(file)).toContain('<xsl:import href="inc/customHeader.xsl"/>');
    },
  );

  it('the header imports the modules whose functions it calls', () => {
    const header = xslt('inc/customHeader.xsl');
    expect(header).toContain('qd:answer-key()');
    expect(header).toContain('$qd:question-total');
    expect(header).toContain('<xsl:import href="quizAnswerEncoding.xsl"/>');
    expect(header).toContain('<xsl:import href="quizQuestionTotal.xsl"/>');
  });

  it('the header writes the answer key and question total spans', () => {
    const header = xslt('inc/customHeader.xsl');
    expect(header).toContain('id="qd-answer-key"');
    expect(header).toContain('id="qd-question-total"');
  });

  it('the question total reads the map and allows a manual override', () => {
    const total = xslt('inc/quizQuestionTotal.xsl');
    expect(total).toContain('<xsl:param name="input.map.url"');
    expect(total).toContain("qd:property('qd-question-total')");
  });

  // The Oxygen 28.1 publish showed the page stage gets no input.map.url and
  // that quiz pages hang off a home page by xref, not off the map. So the
  // count reads the DITA-OT job file first, which lists every topic, and
  // says in its output which source it used.
  it('the question total finds topics without the input.map.url parameter', () => {
    const total = xslt('inc/quizQuestionTotal.xsl');
    expect(total).toContain("qd:join-url(qd:property('dita.temp.dir'), '.job.xml')");
    expect(total).toContain("qd:to-url(qd:property('args.input'))");
    expect(total).toMatch(/topic\/xref/);
    expect(xslt('inc/customHeader.xsl')).toContain('data-qd-source="{$qd:question-total-source}"');
  });

  it('turns off search autocomplete, whose script throws once the search box is gone', () => {
    const opt = readFileSync(
      resolve(__dirname, '../../../dita/template/browsertest-quiz.opt'),
      'utf8',
    );
    expect(opt).toContain('<parameter name="webhelp.enable.search.autocomplete" value="no"/>');
  });

  // The project file is opened from any clone, so it may not name one
  // author's checkout; and its scenario must point at the template by name.
  it('the project file uses project-relative paths to the template', () => {
    const xpr = readFileSync(resolve(__dirname, '../../../dita/dita/browsertest-quiz.xpr'), 'utf8');
    expect(xpr).not.toMatch(/\/Users\/|[A-Z]:\\|file:\//);
    expect(xpr).toContain('<String>${pd}/../template/</String>');
    expect(xpr).toContain('<String>browsertest-quiz.opt</String>');
    expect(xpr).not.toContain('f13ldMan-CSA');
  });

  // Associations and gallery folders are resolved against the project folder;
  // ones left over from other projects only clutter an author's Oxygen.
  it('the project file names only maps and folders that exist', () => {
    const project = resolve(__dirname, '../../../dita/dita');
    const xpr = readFileSync(resolve(project, 'browsertest-quiz.xpr'), 'utf8');
    const urls = [
      ...xpr.matchAll(/<scenarioAssociation>\s*<field name="url">\s*<String>([^<]+)<\/String>/g),
    ].map((m) => m[1]);
    expect(urls).toEqual(['index.ditamap']);
    const gallery =
      /publishing\.templates\.gallery\.directories<\/String>\s*<String-array>\s*<String>\$\{pd\}\/([^<]+)<\/String>/.exec(
        xpr,
      );
    expect(gallery?.[1]).toBe('../template');
    expect(existsSync(resolve(project, gallery?.[1] ?? '', 'browsertest-quiz.opt'))).toBe(true);
  });

  // Oxygen 2026 (28.x) renamed its bundles: app/commons.css and app/commons.js
  // are gone. A template that names Oxygen's own assets 404s on them and the
  // pages render unstyled, with no menu (Fi3ldMan PR #169). These pin the
  // approach that survives re-bundling: let Oxygen emit its own assets, and
  // add only ours through a head fragment.
  describe('Oxygen 2026 base', () => {
    const template = resolve(__dirname, '../../../dita/template');
    const read = (rel: string): string => readFileSync(resolve(template, rel), 'utf8');
    const opt = (): string => read('browsertest-quiz.opt');
    const layouts = ['wt_index.html', 'wt_topic.html', 'wt_search.html', 'wt_terms.html'];

    // Comments explain the history and may name the old bundles; markup may not.
    const markup = (file: string): string =>
      readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');

    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = resolve(dir, e.name);
        if (e.isDirectory()) return e.name === 'resources' ? [] : walk(p);
        return /\.(xml|xsl|html|opt)$/.test(e.name) ? [p] : [];
      });

    it('no template file names an Oxygen 25 bundle', () => {
      for (const file of walk(template)) {
        expect(markup(file), file).not.toMatch(/app\/(commons|topic)\.(css|js)/);
      }
    });

    it('no stylesheet overrides whc:page_libraries', () => {
      for (const file of walk(resolve(template, 'xslt'))) {
        expect(markup(file), file).not.toContain('whc:page_libraries');
      }
    });

    it.each(layouts)('%s asks Oxygen for its CSS and its scripts', (layout) => {
      const html = read(`page-templates/${layout}`);
      expect(html).toContain('whc:version="28.1"');
      expect(html).toMatch(/<whc:page_css page="[a-z]+"\/>/);
      expect(html).toMatch(/<whc:page_libraries page="[a-z]+"\/>/);
    });

    it('adds the quiz and page scripts to topic and main pages through a head fragment', () => {
      const o = opt();
      expect(o).toContain('placeholder="webhelp.fragment.head.topic.page"');
      expect(o).toContain('placeholder="webhelp.fragment.head.main.page"');
      expect(o).not.toContain('placeholder="webhelp.fragment.welcome"');
      const fragment = read('page-templates-fragments/page-head.xml');
      for (const script of [
        'current-handler.js',
        'sorttable.js',
        'harmonics.js',
        'gramframe.bundle.js',
        'sonar-quiz.iife.js',
      ]) {
        expect(fragment).toContain(`template/resources/${script}`);
      }
    });

    it('loads the stock 2026 theme first and our stylesheet last', () => {
      const css = [...opt().matchAll(/<css file="([^"]+)"\/>/g)].map((m) => m[1] ?? '');
      expect(css).toEqual([
        'oxygen-theme.css',
        'oxygen.css',
        'notes.css',
        'f13ldman.css',
        'browsertest-theme.css',
      ]);
      for (const file of css) expect(existsSync(resolve(template, file)), file).toBe(true);
    });

    it('keeps search out of every page (SRD 013 ANS-01/02)', () => {
      expect(read('page-templates/header.xml')).not.toContain('whc:webhelp_search_input');
      for (const layout of layouts) {
        expect(read(`page-templates/${layout}`), layout).not.toContain('whc:webhelp_search_input');
      }
      expect(read('page-templates/wt_search.html')).not.toContain('whc:webhelp_search_results');
    });

    // Oxygen 2026 lists app/search/index/keywords.js among every page's
    // scripts, and builds the search index, unless both custom-search-engine
    // fragments are set. Setting both (to an empty fragment) drops the search
    // scripts and the index, so pages neither 404 on nor ship a search index.
    it.each([
      'webhelp.fragment.custom.search.engine.script',
      'webhelp.fragment.custom.search.engine.results',
    ])('sets %s to an empty fragment, so no search index is built', (placeholder) => {
      const m = opt().match(
        new RegExp(`<fragment\\s+file="([^"]+)"\\s+placeholder="${placeholder}"`),
      );
      expect(m, placeholder).not.toBeNull();
      const file = resolve(template, m?.[1] ?? '');
      expect(existsSync(file), file).toBe(true);
      expect(markup(file)).not.toMatch(/<script/);
    });

    it('keeps the header hook the quiz config spans are written into', () => {
      expect(read('page-templates/header.xml')).toMatch(/class="[^"]*\bwh_header c-nav-bar\b/);
    });
  });
});

// Authors and a clone publish from Oxygen with no npm step, so the quiz script
// is committed into the template (CI's check:template-script keeps it current),
// and the author guide shipped in the zip leads with the public defaults.
describe('Publishing without npm', () => {
  const dita = resolve(__dirname, '../../../dita');

  it('the template carries the quiz script, and git does not ignore it', () => {
    expect(existsSync(resolve(dita, 'template/resources/sonar-quiz.iife.js'))).toBe(true);
    const ignore = readFileSync(resolve(dita, 'template/resources/.gitignore'), 'utf8');
    const rules = ignore.split('\n').filter((l) => l.trim() && !l.startsWith('#'));
    expect(rules).toEqual(['sonar-quiz.iife.js.map']);
  });

  it('the author guide warns about the public answer key and password first', () => {
    const guide = readFileSync(resolve(dita, 'AUTHORS.md'), 'utf8');
    const warning = guide.indexOf('change two public defaults');
    expect(warning).toBeGreaterThan(-1);
    expect(warning).toBeLessThan(guide.indexOf('## '));
    expect(guide).toContain('KXMQBRTLHZWDP');
    expect(guide).toContain('`pwd`');
  });

  it('the author guide names the scenario the project file defines', () => {
    const guide = readFileSync(resolve(dita, 'AUTHORS.md'), 'utf8');
    const xpr = readFileSync(resolve(dita, 'dita/browsertest-quiz.xpr'), 'utf8');
    expect(xpr).toContain('<String>BrowserTest Quiz WebHelp Responsive</String>');
    expect(guide).toContain('BrowserTest Quiz WebHelp Responsive');
    expect(xpr).toContain('<String>KXMQBRTLHZWDP</String>');
  });
});
