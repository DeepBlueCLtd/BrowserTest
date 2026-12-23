// Temporary: what Firefox shares between file:// pages, by preference. Removed once answered.
import { firefox } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';
const root = '/tmp/probe';
mkdirSync(`${root}/Pages`, { recursive: true });
for (const f of ['index.html', 'other.html', 'Pages/b.html', 'Pages/c.html'])
  writeFileSync(`${root}/${f}`, '<!doctype html><title>x</title><p>x');
const S = 'security.fileuri.strict_origin_policy';
const U = 'privacy.file_unique_origin';
const sets = [{}, { [S]: true }, { [S]: true, [U]: true }, { [S]: false }, { [S]: true, [U]: false }, { [S]: false, [U]: false }];
const write = () => {
  sessionStorage.setItem('k', 'yes');
  return new Promise((r) => {
    const q = indexedDB.open('probe', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('s');
    q.onsuccess = () => {
      const t = q.result.transaction('s', 'readwrite');
      t.objectStore('s').put('yes', 'k');
      t.oncomplete = () => (q.result.close(), r());
    };
  });
};
const read = () =>
  new Promise((r) => {
    const s = sessionStorage.getItem('k') ?? 'no';
    const q = indexedDB.open('probe');
    q.onerror = () => r(`session ${s}, db error`);
    q.onsuccess = () => {
      const d = q.result;
      if (!d.objectStoreNames.contains('s')) return d.close(), r(`session ${s}, db no`);
      const g = d.transaction('s').objectStore('s').get('k');
      g.onsuccess = () => (d.close(), r(`session ${s}, db ${g.result ?? 'no'}`));
    };
  });
for (const prefs of sets) {
  const b = await firefox.launch({ firefoxUserPrefs: prefs });
  const p = await b.newPage();
  await p.goto(`file://${root}/Pages/b.html`);
  await p.evaluate(write);
  const out = [];
  for (const f of ['Pages/b.html', 'Pages/c.html', 'index.html']) {
    await p.goto(`file://${root}/${f}`);
    out.push(`${f}: ${await p.evaluate(read)}`);
  }
  // The real course: log in on one page, open another in the same folder, then the contents page
  await p.goto(`file://${resolve('dita-demo/Pages/quiz-mcq.html')}`);
  const form = p.locator('qd-login form.login-form');
  await form.locator('input[name=name]').fill('Ann Lee');
  await form.locator('input[name=serviceId]').fill('LAY01');
  await form.locator('input[name=pin]').fill('1234');
  await form.locator('button.login-btn').click();
  await form.locator('button.login-btn:has-text("Confirm")').waitFor();
  await form.locator('input[name=pin]').fill('1234');
  await form.locator('button.login-btn').click();
  await p.locator('qd-status').waitFor();
  for (const f of ['Pages/quiz-numeric.html', 'page-index.html']) {
    await p.goto(`file://${resolve('dita-demo', f)}`);
    await p.waitForTimeout(1500);
    out.push(`${f}: ${await p.evaluate(() => document.body.dataset.role)}`);
  }
  console.log(`PROBE ${b.version()} ${JSON.stringify(prefs)}\n  ${out.join('\n  ')}`);
  await b.close();
}
