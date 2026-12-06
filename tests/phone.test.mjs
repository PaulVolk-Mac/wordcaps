// Handy-Besucher (R-4599, Paul 05.12.2026): Hinweis „am Handy kaufen, am PC laden“, Teilen-Knopf
// und ein Nachfrage-Test /phone/ (zählt nur Seitenaufrufe, verspricht keine Handy-Version).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lies = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const start = [
  ['index.html', 'Gumroad emails you the download link for your PC', 'href="phone/"'],
  ['de/index.html', 'Gumroad schickt dir den Download-Link per Mail', 'href="../phone/?l=de"'],
  ['es/index.html', 'Gumroad te envía por correo el enlace de descarga', 'href="../phone/?l=es"'],
];

for (const [datei, satz, link] of start) {
  const html = lies(datei);
  const hint = html.slice(html.indexOf('<p class="mobilehint">'), html.indexOf('<p class="buyfacts">'));
  test(`${datei}: Hinweis sagt, dass man am Handy kaufen kann`, () => {
    assert.ok(hint.includes(satz), 'Kauf-Satz fehlt');
    assert.ok(hint.includes('500 MB'), 'Größe der Testversion fehlt');
  });
  test(`${datei}: Teilen-Knopf mit Mail als Rückfall`, () => {
    assert.match(hint, /<a class="cta secondary" id="mailself" href="mailto:\?subject=[^"]+" data-share="[^"]{20,}">/);
    assert.ok(html.includes('<script id="sharepc">'), 'Teilen-Skript fehlt');
    assert.ok(html.includes("if(!a||!navigator.share)return;"), 'ohne Web Share bleibt der Mail-Link');
    assert.ok(html.includes("'?r=share-self'"), 'geteilter Link trägt die Marke r=share-self');
    assert.ok(html.indexOf('<script id="sharepc">') < html.indexOf('<script id="quelle">'));
  });
  test(`${datei}: Link zum Nachfrage-Test`, () => {
    assert.ok(hint.includes(`<a class="phonewant" ${link}>`), 'Link zu /phone/ fehlt');
  });
}

for (const [datei, pfad] of [['phone/index.html', 'phone/'], ['phone/iphone/index.html', 'phone/iphone/'], ['phone/android/index.html', 'phone/android/']]) {
  const html = lies(datei);
  test(`${datei}: noindex, canonical, kein fremdes Skript, kein Versprechen`, () => {
    assert.ok(html.includes('<meta name="robots" content="noindex">'));
    assert.ok(html.includes(`<link rel="canonical" href="https://wordcaps.onkeljaulana.com/${pfad}">`));
    // Gezählt wird über die Cloudflare-Zonenstatistik (Abrufe je Pfad), nicht über ein Skript auf der Seite.
    assert.ok(!/<script[^>]+src=/i.test(html), 'kein fremdes Skript auf der Nachfrage-Seite');
    assert.ok(!/coming soon|launching|kommt bald|próximamente/i.test(html), 'keine Handy-Version versprechen');
    assert.ok(!/<form|type="email"|mailto:/i.test(html), 'keine Datenabfrage auf der Nachfrage-Seite');
    assert.ok(html.includes('impressum.html'));
  });
}

test('phone/index.html: zwei Auswahl-Knöpfe und Rückweg zur Startseite mit Marke', () => {
  const html = lies('phone/index.html');
  assert.ok(html.includes('id="want-iphone" data-l="sub" href="iphone/"'));
  assert.ok(html.includes('id="want-android" data-l="sub" href="android/"'));
  assert.ok(html.includes('href="../?r=phone"'));
});

test('sitemap: die Nachfrage-Seiten stehen nicht drin', () => {
  assert.ok(!lies('sitemap.xml').includes('/phone/'));
});
