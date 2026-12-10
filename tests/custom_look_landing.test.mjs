// Landing and vs CapCut must sell the 1.2.0 Look Designer and put buy near the CapCut comparison headline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + '/' + f, 'utf8');

test('EN/DE/ES landing name own look / Look Designer with font file and black bar', () => {
  const en = read('index.html');
  assert.ok(en.includes('Your own look'));
  assert.ok(en.includes('.ttf/.otf'));
  assert.ok(en.includes('black bar'));
  assert.ok(en.includes('Look Designer:'));

  const de = read('de/index.html');
  assert.ok(de.includes('Eigener Look'));
  assert.ok(de.includes('.ttf/.otf'));
  assert.ok(de.includes('schwarze Leiste'));

  const es = read('es/index.html');
  assert.ok(es.includes('Tu propio look'));
  assert.ok(es.includes('.ttf/.otf'));
  assert.ok(es.includes('barra o caja negra'));
});

test('vs CapCut puts a priced Gumroad CTA before the comparison table', () => {
  const html = read('wordcaps-vs-capcut.html');
  const h1 = html.indexOf('<h1>WordCaps 2 vs CapCut auto captions</h1>');
  const table = html.indexOf('<table>');
  const topCta = html.indexOf('utm_content=vs-capcut-top');
  assert.ok(h1 >= 0 && table > h1);
  assert.ok(topCta > h1 && topCta < table, 'buy button must sit under the headline, before the table');
  assert.ok(html.includes('Get WordCaps 2 – $16.49 once'));
  assert.ok(html.includes('Your own look'));
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
});
