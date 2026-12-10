// PAU-13: landing comparison vs CapCut/Premiere + six purchase FAQs with FAQPage schema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(root + '/' + f, 'utf8');
const ldAll = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const faqLd = (html) => ldAll(html).find((d) => d['@type'] === 'FAQPage');

const BUY_EN = [
  'How does the license work?',
  'Do I get updates?',
  'Which Windows version do I need?',
  'Do I need a GPU?',
  'Can I get a refund?',
  'Which speech languages are supported?',
];
const BUY_DE = [
  'Wie funktioniert die Lizenz?',
  'Bekomme ich Updates?',
  'Welche Windows-Version brauche ich?',
  'Brauche ich eine GPU?',
  'Gibt es eine Rückgabe?',
  'Welche Sprachen erkennt WordCaps 2?',
];

test('EN landing has CapCut/Premiere comparison for offline, pay once, word-for-word, Windows', () => {
  const html = read('index.html');
  const block = html.slice(html.indexOf('id="vs"'), html.indexOf('id="buy-faq"'));
  assert.match(block, /WordCaps vs\. CapCut\/Premiere/);
  for (const col of ['WordCaps 2', 'CapCut', 'Premiere Pro']) assert.ok(block.includes(col), col);
  for (const row of ['Offline', 'Pay once', 'Word-for-word', 'Windows']) assert.ok(block.includes(row), row);
  assert.match(block, /never uploaded/i);
  assert.match(block, /\$16\.49 once/);
  assert.match(block, /Pro plan/);
  assert.match(block, /subscription/i);
  assert.match(block, /Windows 10\/11/);
  assert.ok(!/invented|TODO|lorem/i.test(block));
});

test('EN before-you-buy FAQ has six purchase doubts in FAQPage JSON-LD', () => {
  const html = read('index.html');
  const buy = html.slice(html.indexOf('id="buy-faq"'), html.indexOf('id="faq">'));
  const faq = faqLd(html);
  assert.ok(faq);
  for (const q of BUY_EN) {
    assert.ok(buy.includes(`<summary>${q}</summary>`), q);
    const row = faq.mainEntity.find((e) => e.name === q);
    assert.ok(row, `LD missing ${q}`);
    const visible = buy.match(new RegExp(`<summary>${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<\\/summary><p>([\\s\\S]*?)<\\/p>`))[1]
      .replace(/<[^>]+>/g, '');
    assert.equal(row.acceptedAnswer.text, visible);
  }
  assert.match(buy, /14 days/);
  assert.match(buy, /No graphics card is needed/);
  assert.match(buy, /version 1\.2\.0/);
  assert.match(buy, /Windows 10 and Windows 11/);
});

test('DE landing mirrors vs table and six Kauf-FAQ entries in FAQPage schema', () => {
  const html = read('de/index.html');
  const block = html.slice(html.indexOf('id="vs"'), html.indexOf('id="buy-faq"'));
  assert.match(block, /WordCaps vs\. CapCut\/Premiere/);
  for (const row of ['Offline', 'Einmal zahlen', 'Wort für Wort', 'Windows']) assert.ok(block.includes(row), row);
  const buy = html.slice(html.indexOf('id="buy-faq"'), html.indexOf('id="faq">'));
  const faq = faqLd(html);
  const visibleBody = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
  for (const q of BUY_DE) {
    assert.ok(buy.includes(`<summary>${q}</summary>`), q);
    const row = faq.mainEntity.find((e) => e.name === q);
    assert.ok(row, `LD missing ${q}`);
    assert.ok(visibleBody.includes(row.acceptedAnswer.text), q);
  }
  assert.equal(faq.mainEntity.length, faqLd(read('index.html')).mainEntity.length);
});
