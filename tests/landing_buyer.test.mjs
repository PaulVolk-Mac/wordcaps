// A-624: buyer view of the start page - price per shop is right, no contradiction, facts sit next to the buy buttons.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pages = readdirSync(root).filter(f => f.endsWith('.html'));
const read = f => readFileSync(root + f, 'utf8');
const html = read('index.html');
const hero = (html.match(/<section class="hero">[\s\S]*?<\/section>/) || [''])[0];

test('itch.io buttons never show a euro price (itch.io charges $4.99)', () => {
  let checked = 0;
  for (const f of pages) {
    for (const [, label] of read(f).matchAll(/<a [^>]*href="https:\/\/jaulana\.itch\.io\/wordcaps[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (!label.includes('4.99')) continue;
      checked++;
      assert.ok(label.includes('$4.99') && !label.includes('€'), `${f}: ${label}`);
    }
  }
  assert.ok(checked >= 1, 'no priced itch button found');
});

test('structured offers pointing to itch.io use USD', () => {
  for (const f of pages) {
    for (const [offer] of read(f).matchAll(/\{[^{}]*"url":"https:\/\/jaulana\.itch\.io\/wordcaps"[^{}]*\}/g)) {
      if (offer.includes('"price"')) assert.ok(offer.includes('"priceCurrency":"USD"'), `${f}: ${offer}`);
    }
  }
});

test('gumroad button names its euro price', () => {
  assert.match(hero, /href="https:\/\/volkster45\.gumroad\.com\/l\/ekgiuk">Buy on Gumroad – €4\.99</);
});

test('buyer facts sit under the buttons: product, both prices, refund, platform, size, difference', () => {
  const facts = (hero.match(/<p class="buyfacts">[\s\S]*?<\/p>/) || [''])[0];
  for (const part of ['WordCaps Studio', '€4.99 on Gumroad', '$4.99 on itch.io', '14-day refund on Gumroad purchases',
    'Windows 10/11', '630 MB', 'burned into your video', 'check the text']) {
    assert.ok(facts.includes(part), part);
  }
  assert.ok(hero.indexOf('class="buyfacts"') > hero.indexOf('shop2'));
});

test('demo text does not contradict the correction step', () => {
  assert.ok(!/No editing afterwards/i.test(html));
  assert.ok(html.includes('captions unedited'));
});
