// A-721 (E8): the first line above the h1 names the four buying reasons
// (runs locally, pay once, no subscription, no cloud) on the product pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pages = {
  'index.html': 'Runs locally · Pay once · No subscription · No cloud',
  'de/index.html': 'Läuft lokal · Einmal kaufen · Kein Abo · Keine Cloud',
  'coach-kit/index.html': 'Runs locally · Pay once · No subscription · No cloud',
  'coach-kit/de/index.html': 'Läuft lokal · Einmal kaufen · Kein Abo · Keine Cloud',
};

for (const [file, line] of Object.entries(pages)) {
  test(`${file}: first line before the h1`, () => {
    const html = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const eyebrow = html.indexOf(`<p class="eyebrow">${line}</p>`);
    const h1 = html.indexOf('<h1');
    assert.ok(eyebrow > 0, 'eyebrow line missing');
    assert.ok(eyebrow < h1, 'eyebrow must come before the h1');
    assert.equal((html.match(/class="eyebrow"/g) || []).length, 1);
  });
}
