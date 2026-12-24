/**
 * Theme tokens: every colour the components draw comes from a --qd-* custom
 * property, and every property is documented in the template's theme file, so
 * an author can restyle the panels from Oxygen without rebuilding the script.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(__dirname, '../../..');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sources(path) : path.endsWith('.ts') ? [path] : [];
  });
}

const COLOUR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;

/** Source text with comments and var(--qd-x, fallback) fallbacks removed. */
function bareColours(text: string): string[] {
  const code = text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/var\(--qd-[a-z-]+,\s*(?:rgba?\([^)]*\)|[^)]*)\)/g, '');
  return code.match(COLOUR) ?? [];
}

describe('theme tokens', () => {
  const files = sources(resolve(root, 'src'));
  const theme = readFileSync(resolve(root, 'dita/template/browsertest-theme.css'), 'utf-8');

  it('draws no colour except through a --qd-* property', () => {
    const offenders = files.flatMap((file) =>
      bareColours(readFileSync(file, 'utf-8')).map((c) => `${file.slice(root.length + 1)}: ${c}`),
    );
    expect(offenders).toEqual([]);
  });

  it('documents every --qd-color and font property in the template theme file', () => {
    const used = new Set(
      files.flatMap((file) =>
        [...readFileSync(file, 'utf-8').matchAll(/var\((--qd-(?:color-[a-z-]+|font-family))/g)].map(
          (m) => m[1] ?? '',
        ),
      ),
    );
    const missing = [...used].filter((name) => !theme.includes(`${name}:`));
    expect(missing).toEqual([]);
    expect(used.size).toBeGreaterThan(20);
  });

  it('never draws text in a -tint token, which is a background', () => {
    // A theme darkens the tints for a dark page; text drawn in one disappears.
    const offenders = files.flatMap((file) =>
      [
        ...readFileSync(file, 'utf-8').matchAll(
          /(?<![-\w])color:\s*var\((--qd-color-[a-z]+-tint)/g,
        ),
      ].map((m) => `${file.slice(root.length + 1)}: ${m[1] ?? ''}`),
    );
    expect(offenders).toEqual([]);
  });

  it('gives every button and field the panel font, which browsers do not do themselves', () => {
    const offenders = files.filter((file) => {
      const text = readFileSync(file, 'utf-8');
      return (
        /<(?:button|input|textarea)\b/.test(text) &&
        /extends LitElement/.test(text) &&
        !/\b(?:controlFont|sharedStyles|loginStyles)\b|font: inherit/.test(text)
      );
    });
    // qd-help-trigger and qd-build-info draw one icon button each, and set its font there
    expect(offenders.map((file) => file.slice(root.length + 1))).toEqual([
      'src/components/qd-build-info.ts',
      'src/components/qd-help-trigger.ts',
    ]);
  });
});
