// Since WordCaps 2 1.3.0 the Look Studio is in the app buyers and trial users get. The landing pages name it as a feature,
// no page says "next update" any more. Put buy near the CapCut headline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + '/' + f, 'utf8');

test('EN/DE/ES landing: own look is a feature, no next-update note left', () => {
  const pages = { 'index.html': 'your own font file (.ttf or .otf)', 'en/index.html': 'your own font file (.ttf or .otf)',
    'de/index.html': 'eigene Schriftdatei (.ttf oder .otf)', 'es/index.html': 'tu propia fuente (.ttf u .otf)' };
  for (const [file, look] of Object.entries(pages)) {
    const html = read(file);
    assert.ok(html.includes(look), `${file}: own look missing`);
    assert.doesNotMatch(html, /next update|nächsten Update|próxima actualización/, `${file}: still says next update`);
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
  assert.ok(html.includes('Your own font file (.ttf or .otf)'));
  assert.doesNotMatch(html, /next update/);
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
});
