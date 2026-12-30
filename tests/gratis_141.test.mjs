// Since 1.4.1 the free version saves full videos with a small “made with WordCaps” in the picture;
// SRT and VTT stay limited to the first 30 seconds, and the paid version has no watermark.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', 'tests'].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(html|txt)$/i.test(name) || name === 'README.md') acc.push(p);
  }
  return acc;
}
const pages = walk(root).map((p) => [relative(root, p).replaceAll('\\', '/'), readFileSync(p, 'utf8')]);
const ZIP = 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip';

test('no page still offers the old 30-second trial', () => {
  const old = /free trial|30[- ]sec(ond)? trial|first 30 sec(onds)? of any video|first 30 seconds of every video, no watermark|testversion|ersten 30 Sek(\.|unden) jedes Videos|versión de prueba|prueba gratis|primeros 30 (s|segundos) de (cada|tu propio) video|never adds a watermark|nie ein Wasserzeichen|nunca pone marca/i;
  for (const [f, t] of pages) assert.doesNotMatch(t, old, f);
});

test('every WordCaps 2 download is 1.4.1 and its page names the small mark', () => {
  let seen = 0;
  for (const [f, t] of pages) {
    for (const [url] of t.matchAll(/https:\/\/github\.com\/[^"\s)]*wc2-trial[^"\s)]*/g)) { assert.equal(url, ZIP, f); seen++; }
    if (t.includes(ZIP)) assert.match(t, /[“„«]made with WordCaps[”“»]/, f);
  }
  assert.ok(seen >= 28, String(seen));
});

test('the home pages name the SRT and VTT limit and a paid version without a watermark', () => {
  for (const [f, limit, paid] of [
    ['index.html', /SRT and VTT files cover the first 30 seconds/, /The paid version has no watermark/],
    ['en/index.html', /SRT and VTT files cover the first 30 seconds/, /The paid version has no watermark/],
    ['de/index.html', /SRT und VTT gibt es für die ersten 30 Sekunden/, /Die Kaufversion hat kein Wasserzeichen/],
    ['es/index.html', /Los archivos SRT y VTT cubren los primeros 30 segundos/, /La versión de pago no tiene marca de agua/],
  ]) {
    const t = pages.find(([p]) => p === f)[1];
    assert.match(t, limit, f);
    assert.match(t, paid, f);
  }
});
