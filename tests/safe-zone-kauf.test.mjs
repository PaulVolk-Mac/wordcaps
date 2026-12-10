// Safe Zone Checker: one measurable WordCaps 2 buy link, no claim that the app
// places captions above the TikTok or Shorts interface.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(`${root}/tools/safe-zone-checker/index.html`, 'utf8');

test('safe zone checker sells WordCaps 2 in the box and drops the placement claim', () => {
  const buy = html.match(/<a [^>]*href="(https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*)"[^>]*>([\s\S]*?)<\/a>/);
  assert.ok(buy, 'buy link missing');
  assert.ok(buy[1].includes('volkster45.gumroad.com/l/ofhrrc'), buy[1]);
  assert.ok(buy[1].includes('utm_campaign=bruecke'), buy[1]);
  assert.ok(buy[2].includes('$16.49'), buy[2]);
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
  assert.equal(html.includes('places them above the TikTok and Shorts interface'), false);
});
