#!/usr/bin/env node
/**
 * Fails when the committed template script differs from a fresh build.
 *
 * dita/template/resources/sonar-quiz.iife.js is committed so that a checkout,
 * and the author zip, publish from Oxygen with no npm step. This check keeps
 * it honest: it builds the storage-obfuscated bundle (the one build:dita
 * copies in) into a temporary folder and compares the bytes. The build is
 * reproducible because the tooltip's build id is a source fingerprint, not a
 * date (vite.config.ts).
 *
 * Fix a failure with `npm run build:dita` and commit the script.
 *
 * Usage: npm run check:template-script
 */
import { spawnSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join, resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const committed = join(root, 'dita/template/resources/sonar-quiz.iife.js');
const out = mkdtempSync(join(tmpdir(), 'qd-template-script-'));

try {
  const build = spawnSync('npx', ['vite', 'build', '--outDir', out, '--emptyOutDir'], {
    cwd: root,
    env: { ...process.env, ENCRYPT_STORAGE: 'true' },
    stdio: ['ignore', 'ignore', 'inherit'],
    shell: process.platform === 'win32',
  });
  if (build.status !== 0) {
    console.error('❌ The build failed, so the template script could not be checked.');
    process.exit(1);
  }

  if (!existsSync(committed)) {
    console.error(`❌ ${committed} is missing. Run \`npm run build:dita\` and commit it.`);
    process.exit(1);
  }

  const fresh = readFileSync(join(out, 'sonar-quiz.iife.js'));
  if (!fresh.equals(readFileSync(committed))) {
    console.error(
      '❌ dita/template/resources/sonar-quiz.iife.js does not match the source.\n' +
        '   Authors would publish a stale quiz script. Run `npm run build:dita`\n' +
        '   and commit dita/template/resources/sonar-quiz.iife.js.',
    );
    process.exit(1);
  }
  console.log('✅ The committed template script matches a fresh build.');
} finally {
  rmSync(out, { recursive: true, force: true });
}
