/**
 * Facts in the published documentation that can be compared with the code.
 * What this cannot check, and who does: docs/system/maintainers/keeping-current.md
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONFIG_IDS } from '../../../src/config/dom-config-reader.js';
import { DB_VERSION } from '../../../src/services/storage/idb-connection.js';
import { PIN_CONSTANTS, SESSION_TIMEOUT_MS, STORAGE_KEYS } from '../../../src/types/contracts.js';
import { INSTRUCTOR_SHOW_ANSWERS_KEY } from '../../../src/utils/storage-helpers.js';

const root = resolve(__dirname, '../../..');
const read = (path: string): string => readFileSync(join(root, path), 'utf8');

function sources(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(join(root, path)).isDirectory()) return sources(path);
    return name.endsWith('.ts') ? [path] : [];
  });
}

const design = read('docs/system/maintainers/design.md');
const guide = read('docs/system/classroom/guide.md');
const testDay = read('docs/system/classroom/test-day.md');
const inventory = read('docs/system/security/data-inventory.md');

/** Every quoted `qd:` name in the code, comments aside, that is not only a storage key. */
function eventsInCode(): string[] {
  const code = sources('src')
    .map((path) =>
      read(path)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, ''),
    )
    .join('\n');
  const names = [...code.matchAll(/['"`](qd:[a-z-]+)['"`]/g)].map((m) => m[1] ?? '');
  return [...new Set(names)].filter((name) => name !== STORAGE_KEYS.PIN_ATTEMPTS).sort();
}

describe('Architecture and design page', () => {
  it('names every event in the code, and no other', () => {
    const documented = [...design.matchAll(/`(qd:[a-z-]+)`/g)].map((m) => m[1] ?? '');
    expect([...new Set(documented)].sort()).toEqual(eventsInCode());
  });

  it.each(Object.values(CONFIG_IDS))('lists the setting #%s', (id) => {
    expect(design).toContain(`| \`#${id}\` |`);
  });

  it('states the database version', () => {
    expect(design).toContain(`\`DB_VERSION\` ${DB_VERSION})`);
  });
});

describe('Data inventory page', () => {
  it.each([...Object.values(STORAGE_KEYS), INSTRUCTOR_SHOW_ANSWERS_KEY])(
    'lists the sessionStorage key %s',
    (key) => {
      expect(inventory).toMatch(new RegExp(`^\\| \`${key}[\`:]`, 'm'));
    },
  );
});

describe('Classroom pages', () => {
  const labels = sources('src/components/qd-instructor')
    .flatMap((path) => [
      ...read(path).matchAll(/<button\b[^<]*>\s*([A-Z][A-Za-z ]+?)\s*<\/button>/g),
    ])
    .map((m) => m[1] ?? '')
    .filter((label) => label !== 'Cancel');

  it('finds the instructor buttons to look for', () => {
    expect(labels).toEqual(expect.arrayContaining(['Export CSV', 'Save backup', 'Reset PINs']));
  });

  it.each([...new Set(labels)])('explain the instructor button "%s"', (label) => {
    expect(guide).toContain(`**${label}**`);
  });

  it('state the idle time and the PIN lockout', () => {
    const minutes = SESSION_TIMEOUT_MS / 60_000;
    const seconds = PIN_CONSTANTS.LOCKOUT_MS / 1000;
    for (const page of [guide, testDay]) {
      expect(page).toMatch(new RegExp(`\\b${minutes}\\s+minutes`));
      expect(page).toMatch(new RegExp(`\\b${seconds}\\s+seconds`));
    }
  });
});
