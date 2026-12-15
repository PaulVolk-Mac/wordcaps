// 15.12.: the build buyers get today (05.12.) has no Look Designer. Landing pages and the vs-CapCut page
// must not sell it as a feature; the landing card says it comes with the next update. Put buy near the CapCut headline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + '/' + f, 'utf8');

test('EN/DE/ES landing: no own-font claim, own look marked as next update', () => {
  const pages = { 'index.html': 'coming with the next update', 'en/index.html': 'coming with the next update',
    'de/index.html': 'kommt mit dem nächsten Update', 'es/index.html': 'llega con la próxima actualización' };
  for (const [file, soon] of Object.entries(pages)) {
    const html = read(file);
    assert.equal(html.includes('.ttf/.otf'), false, `${file}: still sells a font file`);
    assert.equal(/save named looks|plus your own look|plus eigener Look|más tu propio look/.test(html), false, `${file}: own look still listed as a feature`);
    assert.ok(html.includes(soon), `${file}: next-update note missing`);
  }
});

test('vs CapCut puts a priced Gumroad CTA before the comparison table', () => {
  const html = read('wordcaps-vs-capcut.html');
  const h1 = html.indexOf('<h1>WordCaps 2 vs CapCut auto captions</h1>');
  const table = html.indexOf('<table>');
  const topCta = html.indexOf('utm_content=vs-capcut-top');
  assert.ok(h1 >= 0 && table > h1);
  assert.ok(topCta > h1 && topCta < table, 'buy button must sit under the headline, before the table');
  assert.ok(html.includes('Get WordCaps 2 – $16.49 once'));
  assert.equal(html.includes('.ttf/.otf'), false);
  assert.ok(html.includes('Comes with the next update'));
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
});
