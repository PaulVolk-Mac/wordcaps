// Handy-Besucher (z. B. vom Product-Hunt-Start) sollen keine 500-MB-Windows-ZIP aufs Telefon laden,
// sondern sich den Link für den PC mailen können. Desktop bleibt unverändert.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
const seiten = [
  ['index.html', 'https%3A%2F%2Fwordcaps.onkeljaulana.com%2F%3Fr%3Dmail-self'],
  ['de/index.html', 'https%3A%2F%2Fwordcaps.onkeljaulana.com%2Fde%2F%3Fr%3Dmail-self'],
];

for (const [datei, ziel] of seiten) {
  const html = readFileSync(new URL('../' + datei, import.meta.url), 'utf8');
  test(`${datei}: Handy-Hinweis mit Mail-Link steht direkt vor buyfacts`, () => {
    const i = html.indexOf('<p class="mobilehint">');
    assert.ok(i > 0, 'mobilehint fehlt');
    assert.ok(i < html.indexOf('<p class="buyfacts">'), 'mobilehint muss vor buyfacts stehen');
    const a = html.slice(i).match(/<a class="cta secondary" id="mailself" href="(mailto:[^"]+)"/);
    assert.ok(a, 'Mail-Button fehlt');
    assert.ok(a[1].startsWith('mailto:?subject='), 'kein Empfänger vorgegeben, Besucher wählt selbst');
    assert.ok(a[1].includes(ziel), 'Link im Mailtext muss auf die Seite mit Marker r=mail-self zeigen');
    assert.ok(!a[1].includes('.zip'), 'Mail verlinkt die Seite, nicht die ZIP');
  });
  test(`${datei}: Desktop-Probe-Button bleibt im HTML`, () => {
    assert.match(html, /<a class="cta secondary" id="trial" href="https:\/\/github\.com\/PaulVolk-Mac\/wordcaps\/releases\/download\/[^"]+\.zip">/);
  });
}

test('CSS: Hinweis nur auf schmalen Bildschirmen, dort ZIP-Button aus', () => {
  assert.match(css, /\.mobilehint\{display:none\}/);
  const m = css.match(/@media\(max-width:800px\)\{\.cta-row #trial\{display:none\}\.hero p\.mobilehint\{display:block/);
  assert.ok(m, 'Media-Query für Handy fehlt');
});
