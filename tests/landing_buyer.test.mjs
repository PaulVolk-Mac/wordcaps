// Buyer view of the start page after the WordCaps 2 rebuild: price, shop and facts next to the buttons.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pages = readdirSync(root).filter(f => f.endsWith('.html'));
const read = f => readFileSync(root + f, 'utf8');
const html = read('index.html');
const hero = (html.match(/<section class="hero">[\s\S]*?<\/section>/) || [''])[0];

test('primary Gumroad buttons name the USD price and point at ofhrrc', () => {
  let checked = 0;
  for (const f of pages) {
    for (const [, label] of read(f).matchAll(/<a [^>]*href="https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (!label.includes('16.49')) continue;
      checked++;
      assert.ok(label.includes('$16.49') && !label.includes('€'), `${f}: ${label}`);
    }
  }
  assert.ok(checked >= 1, 'no priced WordCaps 2 Gumroad button found');
});

test('structured offers pointing to ofhrrc use USD 16.49', () => {
  let seen = 0;
  for (const f of pages) {
    const text = read(f);
    if (!text.includes('ofhrrc')) continue;
    for (const [offer] of text.matchAll(/\{[^{}]*"url":"https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc"[^{}]*\}/g)) {
      if (offer.includes('"price"')) {
        seen++;
        assert.ok(offer.includes('"price":"16.49"') && offer.includes('"priceCurrency":"USD"'), `${f}: ${offer}`);
      }
    }
  }
  assert.ok(seen >= 1, 'no SoftwareApplication offer found');
});

test('hero buy facts sit under the WordCaps 2 button as one short line', () => {
  const facts = (hero.match(/<p class="buyfacts">[\s\S]*?<\/p>/) || [''])[0];
  assert.ok(facts.includes('Free: full videos with a small “made with WordCaps”'));
  assert.ok(facts.includes('Windows 10/11'));
  assert.ok(facts.includes('no watermark'));
  assert.ok(!facts.includes('tax, if applicable, is added at checkout'), 'tax moved to FAQ');
  assert.ok(!facts.includes('517 MB'), 'download size moved to FAQ');
  assert.ok(!facts.includes('30 seconds'), 'SRT and VTT limit stays in the FAQ');
  assert.ok(hero.indexOf('class="buyfacts"') > hero.indexOf('id="get"'));
  for (const part of ['tax, if applicable, is added at checkout', '517 MB', 'SRT and VTT files cover the first 30 seconds']) {
    assert.ok(html.includes(part), 'FAQ should still name: ' + part);
  }
});

test('itch.io product link is not a primary buy button on the start page', () => {
  assert.ok(!hero.includes('jaulana.itch.io/wordcaps'));
});
