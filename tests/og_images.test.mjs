// node --test
// Share previews (og:image 1200x630) for the pages that had none or only a
// portrait poster (18.12.2026): absolute URL, size, alt text, large card,
// and the JPEG really exists in the repo with that size.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://wordcaps.onkeljaulana.com/';

const PAGES = [
  ['tools/caption-designer/index.html', 'tools/caption-designer/og.jpg'],
  ['tools/pomodoro-noise/index.html', 'tools/pomodoro-noise/og.jpg'],
  ['tools/protein-cost-calculator/index.html', 'tools/protein-cost-calculator/og.jpg'],
  ['tools/teleprompter/index.html', 'tools/teleprompter/og.jpg'],
  ['karaoke-style-captions.html', 'img/og_karaoke_captions.jpg'],
];

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

const meta = (html, attr, key) => {
  const all = [...html.matchAll(new RegExp(`<meta ${attr}="${key}" content="([^"]*)">`, 'g'))].map((m) => m[1]);
  return all;
};

for (const [page, img] of PAGES) {
  test(`${page}: og:image 1200x630 with alt and large twitter card`, () => {
    const html = readFileSync(join(ROOT, ...page.split('/')), 'utf8');
    const url = SITE + img;
    assert.deepEqual(meta(html, 'property', 'og:image'), [url]);
    assert.deepEqual(meta(html, 'property', 'og:image:width'), ['1200']);
    assert.deepEqual(meta(html, 'property', 'og:image:height'), ['630']);
    const [alt] = meta(html, 'property', 'og:image:alt');
    assert.ok(alt && alt.length >= 30 && alt.length <= 420, 'descriptive og:image:alt');
    assert.deepEqual(meta(html, 'name', 'twitter:card'), ['summary_large_image']);
    assert.deepEqual(meta(html, 'name', 'twitter:image'), [url]);
    const file = join(ROOT, ...img.split('/'));
    assert.deepEqual(jpegSize(readFileSync(file)), [1200, 630]);
    assert.ok(statSync(file).size < 300 * 1024, 'share image under 300 KB');
  });
}
