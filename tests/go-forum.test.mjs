// Forum reply page: price, Gumroad, trial ZIP, and no sitemap entry.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(`${root}/${f}`, 'utf8');

test('forum page shows the buy button and stays out of the sitemap', () => {
  const html = read('go/forum.html');
  const sitemap = read('sitemap.xml');
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(h1, 'h1 missing');
  assert.ok(h1[1].includes('Word by word subtitles.'), h1[1]);
  const buy = html.match(/<a [^>]*href="(https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*)"[^>]*>([\s\S]*?)<\/a>/);
  assert.ok(buy, 'buy link missing');
  assert.ok(buy[1].includes('volkster45.gumroad.com/l/ofhrrc'));
  assert.ok(buy[2].includes('$16.49'), buy[2]);
  assert.equal([...html.matchAll(/\$16\.49/g)].length, 1);
  const trial = html.match(/<a [^>]*href="([^"]*WordCaps2_1\.2\.0_portable\.zip)"/);
  assert.ok(trial, 'trial zip link missing');
  assert.ok(!sitemap.includes('go/forum.html'));
});
