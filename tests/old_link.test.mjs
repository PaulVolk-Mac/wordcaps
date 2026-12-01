// J-346: no link to the old Gumroad product; Studio notes must not claim ofhrrc sells Studio.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', 'tests'].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(html|md|txt|json|js|mjs|xml|py)$/i.test(name)) acc.push(p);
  }
  return acc;
}
const files = walk(root).map(p => [relative(root, p), readFileSync(p, 'utf8')]);
const NOTE = /<p class="studio-alt">[\s\S]*?<\/p>|<section class="altnote" id="studio"[\s\S]*?<\/section>/g;
const notes = files.flatMap(([rel, t]) => [...t.matchAll(NOTE)].map(m => [rel, m[0]]));

test('no file links or names the old Gumroad product ekgiuk', () => {
  assert.deepEqual(files.filter(([, t]) => t.includes('ekgiuk')).map(([r]) => r), []);
});

test('no text still points readers to a previous Gumroad page', () => {
  assert.deepEqual(files.filter(([, t]) => /previous Gumroad page/i.test(t)).map(([r]) => r), []);
});

test('all 18 Studio notes keep Studio on itch.io and sell only WordCaps 2 on Gumroad', () => {
  const english = notes.filter(([rel]) => !rel.startsWith('de'));
  assert.equal(english.length, 18);
  for (const [rel, note] of english) {
    assert.ok(note.includes('href="https://jaulana.itch.io/wordcaps"'), rel + ' itch link');
    const gum = [...note.matchAll(/<a [^>]*href="(https:\/\/volkster45\.gumroad\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
    assert.equal(gum.length, 1, rel + ' exactly one Gumroad link');
    assert.ok(gum[0][1].startsWith('https://volkster45.gumroad.com/l/ofhrrc?'), rel + ' ' + gum[0][1]);
    assert.ok(gum[0][1].includes('utm_campaign=bruecke'), rel + ' measurable');
    assert.equal(gum[0][2], 'WordCaps 2', rel + ' link text names the product it opens');
    assert.match(note, /The current product on Gumroad is <a [^>]+>WordCaps 2<\/a>, a different app/, rel);
  }
});

test('sentences after the new WordCaps 2 sentence still say they mean Studio', () => {
  const text = Object.fromEntries(notes);
  assert.ok(text['index.html'].includes('A free Lite build of WordCaps Studio (first 30 seconds per video)'));
  const long = text['long-video-batch-auto-captions-offline.html'];
  assert.ok(long.includes('WordCaps Studio is built for short clips.'));
  assert.ok(!long.includes('It is built for short clips.'));
});

test('German start page: Studio note keeps Studio on itch.io and sells only WordCaps 2 on Gumroad (A-710)', () => {
  const german = notes.filter(([rel]) => rel.replace(/\/g, '/') === 'de/index.html');
  assert.equal(german.length, 1);
  const note = german[0][1];
  assert.ok(note.includes('href="https://jaulana.itch.io/wordcaps"'), 'itch link');
  const gum = [...note.matchAll(/<a [^>]*href="(https:\/\/volkster45\.gumroad\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(gum.length, 1, 'exactly one Gumroad link');
  assert.ok(gum[0][1].startsWith('https://volkster45.gumroad.com/l/ofhrrc?'), gum[0][1]);
  assert.ok(gum[0][1].includes('utm_campaign=bruecke'), 'measurable');
  assert.equal(gum[0][2], 'WordCaps 2', 'link text names the product it opens');
  assert.match(note, /Das aktuelle Produkt auf Gumroad ist <a [^>]+>WordCaps 2<\/a>, eine andere App/);
  assert.ok(note.includes('Eine kostenlose Lite-Version von WordCaps Studio (die ersten 30 Sekunden je Video)'));
  assert.doesNotMatch(note, /früheren Gumroad-Seite/);
});
