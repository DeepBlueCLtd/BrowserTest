/**
 * scripts/notify.sh: the status ping that local and cloud Claude sessions may
 * run without a prompt (allowed in .claude/settings.json). It must send only
 * its one text argument, never a file or piped input, so the allow rule
 * cannot be used to post file contents.
 *
 * A stub `curl` on PATH records its arguments; no network is used.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { spawnSync } from 'child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, chmodSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const SCRIPT = resolve(__dirname, '../../../scripts/notify.sh');

let dir: string;
let argsFile: string;

const run = (args: string[], input?: string) =>
  spawnSync('bash', [SCRIPT, ...args], {
    input,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${dir}:${process.env.PATH ?? ''}` },
  });

const curlArgs = (): string[] =>
  existsSync(argsFile) ? readFileSync(argsFile, 'utf8').split('\0').filter(Boolean) : [];

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'notify-'));
  argsFile = join(dir, 'curl-args');
  const stub = join(dir, 'curl');
  writeFileSync(stub, `#!/usr/bin/env bash\nprintf '%s\\0' "$@" > "${argsFile}"\n`);
  chmodSync(stub, 0o755);
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('scripts/notify.sh', () => {
  it('posts the message as literal text to the project topic', () => {
    const r = run(['Build green: 1051 tests']);
    expect(r.status).toBe(0);
    const args = curlArgs();
    expect(args).toContain('https://ntfy.sh/iancc2025');
    const i = args.indexOf('--data-raw');
    expect(i).toBeGreaterThan(-1);
    expect(args[i + 1]).toBe('Build green: 1051 tests');
    expect(args).not.toContain('-d');
    expect(args).not.toContain('--data');
    expect(args).not.toContain('--data-binary');
    expect(args).not.toContain('-T');
  });

  it('sends a leading @ as text, not as a file to upload', () => {
    const r = run(['@/etc/passwd']);
    expect(r.status).toBe(0);
    const args = curlArgs();
    expect(args[args.indexOf('--data-raw') + 1]).toBe('@/etc/passwd');
  });

  it.each([
    ['no argument', []],
    ['an empty message', ['']],
    ['two arguments', ['one', 'two']],
    ['a message over 200 characters', ['x'.repeat(201)]],
  ])('refuses %s without calling curl', (_label, args) => {
    const r = run(args);
    expect(r.status).not.toBe(0);
    expect(curlArgs()).toEqual([]);
  });

  it('ignores piped input', () => {
    const r = run(['status'], 'secret piped data');
    expect(r.status).toBe(0);
    expect(curlArgs().join(' ')).not.toContain('secret');
  });
});

describe('cloud sessions may run it without a prompt', () => {
  const settings = JSON.parse(
    readFileSync(resolve(__dirname, '../../../.claude/settings.json'), 'utf8'),
  ) as { permissions?: { allow?: string[] } };

  it('the committed project settings allow the script, and no general curl', () => {
    const allow = settings.permissions?.allow ?? [];
    expect(allow).toContain('Bash(scripts/notify.sh *)');
    expect(allow.some((r) => r.startsWith('Bash(curl'))).toBe(false);
  });
});
