// A-721 (E8): the first line above the h1 names the four buying reasons
// (runs locally, pay once, no subscription, no cloud) on the product pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const pages = {
  // 01.01.2027: of 120 simulated visitors 34 found the price unclear and 29 did not know where it runs.
  // So the start pages say Windows and free first; "pay once" stands in the button, "your PC" in the h1.
  'index.html': 'Windows app · Free with watermark · No subscription',
  'de/index.html': 'Für Windows · Gratis mit Wasserzeichen · Kein Abo',
  'es/index.html': 'Windows · Gratis con marca de agua · Sin suscripción',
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
