/**
 * The documentation build (scripts/build-docs.mjs): the Pages package, and the
 * smaller offline package that goes into the author zip.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = resolve(__dirname, '../../..');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

function run(script: string, ...args: string[]): string {
  return execFileSync('node', [join(root, 'scripts', script), ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: 'pipe',
  });
}

describe('build-docs.mjs', () => {
  let site: string;
  let zip: string;

  beforeAll(() => {
    site = mkdtempSync(join(tmpdir(), 'docs-site-'));
    zip = mkdtempSync(join(tmpdir(), 'docs-zip-'));
    run('build-docs.mjs', site);
    run('build-docs.mjs', zip, '--offline');
  });

  afterAll(() => {
    rmSync(site, { recursive: true, force: true });
    rmSync(zip, { recursive: true, force: true });
  });

  it('publishes diagrams as drawings, never as Mermaid source', () => {
    const pages = htmlFiles(join(site, 'docs')).map((file) => readFileSync(file, 'utf8'));
    expect(pages.some((html) => html.includes('<figure class="diagram"'))).toBe(true);
    for (const html of pages) expect(html).not.toContain('language-mermaid');
  });

  it('puts only the author and classroom guides in the offline package', () => {
    const files = htmlFiles(join(zip, 'docs')).map((file) =>
      file.slice(join(zip, 'docs').length + 1).replace(/\\/g, '/'),
    );
    expect(files).toContain('index.html');
    expect(files.some((file) => file.startsWith('authors/'))).toBe(true);
    expect(files.some((file) => file.startsWith('classroom/'))).toBe(true);
    expect(files.filter((file) => /^(security|maintainers)\//.test(file))).toEqual([]);
  });

  it('gives the offline package no broken links and no links to a network', () => {
    expect(() => run('check-docs.mjs', zip)).not.toThrow();
    for (const file of htmlFiles(join(zip, 'docs'))) {
      const html = readFileSync(file, 'utf8');
      expect(html, file).not.toMatch(/(?:href|src)="(?:https?:)?\/\//);
    }
  });

  it('carries the pictures the offline guides show', () => {
    const guide = readFileSync(join(zip, 'docs/classroom/guide.html'), 'utf8');
    const images = [...guide.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1] ?? '');
    expect(images.length).toBeGreaterThan(0);
    for (const src of images) expect(existsSync(join(zip, 'docs/classroom', src)), src).toBe(true);
  });
});
