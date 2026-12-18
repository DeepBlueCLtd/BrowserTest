/**
 * Unit tests for the stale page check on the committed demo publication.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { findStalePages } from '../../../scripts/check-stale-pages.js';

describe('check-stale-pages', () => {
  let dir = '';

  const write = (path: string, html: string): void => {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), html);
  };

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
  });

  it('passes when every page is linked, following relative links', () => {
    dir = mkdtempSync(join(tmpdir(), 'stale-'));
    write('index.html', '<a href="Pages/a.html#top">A</a>');
    write('Pages/a.html', '<a href="../Content/b.html?x=1">B</a>');
    write('Content/b.html', '<a href="https://example.com/c.html">C</a>');
    expect(findStalePages(dir)).toEqual([]);
  });

  it('reports a page nothing links to', () => {
    dir = mkdtempSync(join(tmpdir(), 'stale-'));
    write('index.html', '<a href="Pages/a.html">A</a>');
    write('Pages/a.html', '');
    write('Pages/old-name.html', '');
    expect(findStalePages(dir)).toEqual(['Pages/old-name.html']);
  });

  it("allows Oxygen's script-opened root pages", () => {
    dir = mkdtempSync(join(tmpdir(), 'stale-'));
    write('index.html', '');
    write('search.html', '');
    write('indexTerms.html', '');
    write('cshelp.html', '');
    expect(findStalePages(dir)).toEqual([]);
  });

  it('passes on the committed dita-demo publication', () => {
    expect(findStalePages(join(__dirname, '../../../dita-demo'))).toEqual([]);
  });
});
