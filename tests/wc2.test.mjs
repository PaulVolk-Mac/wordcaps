// WordCaps 2 box on the start page: own product, correct link and price, no mix-up with WordCaps Studio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
const box = (html.match(/<section id="wordcaps2"[\s\S]*?<\/section>/) || [''])[0];
const BUY = 'https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=seite&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Fwordcaps-seite.bruecke.invalid';

test('start page has exactly one WordCaps 2 box, between hero and demos', () => {
  assert.equal(html.split('<section id="wordcaps2"').length - 1, 1);
  const at = html.indexOf('<section id="wordcaps2"');
  assert.ok(at > html.indexOf('<section class="hero">') && at < html.indexOf('<section id="demos">'));
});

test('box links ofhrrc with referrer, names price, languages and own-product label', () => {
  assert.ok(box.includes(`href="${BUY}"`), 'buy link');
  for (const part of ['WordCaps 2', '$16.49', 'English and German', 'Windows 10/11', '(Ad, own product)', 'separate product']) {
    assert.ok(box.includes(part), part);
  }
});

test('box promises nothing the shop page does not: no karaoke, no struck price, no free trial, no code', () => {
  assert.ok(box.length > 0);
  assert.doesNotMatch(box, /karaoke|<s>|<del>|line-through|free trial|try .{0,20}free|CYBERMONDAY|€/i);
});

// Labels carry the shop's own currency since A-624 (itch.io charges USD, Gumroad EUR); links stay.
test('WordCaps Studio buttons keep their links', () => {
  assert.ok(html.includes('<a class="cta" id="get" href="https://jaulana.itch.io/wordcaps">Get WordCaps Studio – $4.99 once</a>'));
  assert.ok(html.includes('href="https://volkster45.gumroad.com/l/ekgiuk">Buy on Gumroad – €4.99</a>'));
});

test('mobile: wide tables scroll inside their own box instead of widening the page', () => {
  const css = readFileSync(fileURLToPath(new URL('../style.css', import.meta.url)), 'utf8');
  assert.match(css, /@media\(max-width:800px\)\{[^\n]*\btable\{display:block;overflow-x:auto\}/);
});
