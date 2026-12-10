// PAU-26: the three linked start pages share the cookieless beacon from the English root.
// MESSUNG.md records the week without inventing a visitor count.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const BEACON = 'static.cloudflareinsights.com/beacon.min.js';
const PAGES = ['en/index.html', 'de/index.html', 'es/index.html'];

function tokenOf(html, file) {
  const marks = [...html.matchAll(/data-cf-beacon='(\{"token": "[0-9a-f]+"\})'/g)];
  assert.equal(marks.length, 1, `${file}: one beacon token`);
  return marks[0][1];
}

test('en, de and es carry the same Cloudflare beacon as index.html', () => {
  const root = read('index.html');
  assert.equal(root.split(BEACON).length - 1, 1, 'index.html beacon');
  const token = tokenOf(root, 'index.html');
  for (const file of PAGES) {
    const html = read(file);
    assert.equal(html.split(BEACON).length - 1, 1, file);
    assert.equal(tokenOf(html, file), token, file);
  }
});

test('footer notice copies the existing sentence in the page language', () => {
  const deNotice = 'Datenschutz: Besuche werden mit <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics</a> gezählt (keine Cookies, kein Fingerprinting).';
  const enNotice = 'Visits are counted with <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics</a> (no cookies, no fingerprinting).';
  assert.ok(read('de/wort-fuer-wort-untertitel-offline-windows.html').includes(deNotice));
  assert.ok(read('impressum.html').includes(enNotice));
  assert.ok(read('de/index.html').includes(deNotice));
  assert.equal(read('de/index.html').includes(enNotice), false);
  assert.ok(read('en/index.html').includes(enNotice));
  assert.ok(read('es/index.html').includes(`<span lang="en">${enNotice}</span>`));
});

test('MESSUNG.md says Quelle fehlt and Käufe 0 and does not contain the token', () => {
  const messung = read('MESSUNG.md');
  const token = tokenOf(read('index.html'), 'index.html');
  const hex = token.match(/[0-9a-f]{16,}/)[0];
  assert.match(messung, /Quelle fehlt/);
  assert.match(messung, /Käufe: 0/);
  assert.equal(messung.includes(token), false);
  assert.equal(messung.includes(hex), false);
});
