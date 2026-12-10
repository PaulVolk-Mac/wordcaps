// PAU-24: the safe-zone checker buy box links WordCaps 2. This file reads only that page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'tools', 'safe-zone-checker', 'index.html'), 'utf8');

test('safe-zone checker: buy link to WordCaps 2, no claim that the app covers the TikTok interface', () => {
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: (m[1].match(/href="([^"]*)"/) || [])[1] || '',
    text: m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(),
  }));
  const buy = links.find((a) => a.href.includes('volkster45.gumroad.com/l/ofhrrc') && a.href.includes('utm_campaign=bruecke'));
  assert.ok(buy, 'buy link must contain ofhrrc and utm_campaign=bruecke');
  assert.equal(buy.href, 'https://volkster45.gumroad.com/l/ofhrrc?utm_source=tool_safe-zone-checker&amp;utm_medium=box&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Ftool-safe-zone-checker-box.bruecke.invalid');
  assert.equal(buy.text, 'Get WordCaps 2 – $16.49 once');
  assert.ok(buy.text.includes('$16.49'));
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
  assert.equal(html.includes('places them above the TikTok and Shorts interface'), false);
  for (const a of links) {
    if (/WordCaps Studio/i.test(a.text)) assert.equal(a.href.includes('ofhrrc'), false, a.text);
  }
});
