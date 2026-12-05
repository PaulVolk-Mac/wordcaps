// Herkunft an Gumroad weitergeben: Gumroad ordnet Käufe nur über den Parameter referrer= zu (Test 27.11.,
// BESUCHER_BRUECKE.md). Besucher mit ?r=<ort> (PH-Eintrag ?r=ph, Startorte ?r=ph-hn, ?r=ph-devto …) oder von
// producthunt.com bekommen diesen Ort vorn an den referrer der Kauf-Links gehängt: <ort>.wordcaps-seite.bruecke.invalid.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SEITEN = { en: readFileSync(new URL('../index.html', import.meta.url), 'utf8'), de: readFileSync(new URL('../de/index.html', import.meta.url), 'utf8') };
const KAUF = 'https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&utm_medium=seite&utm_campaign=bruecke&referrer=https%3A%2F%2Fwordcaps-seite.bruecke.invalid';
const NOTE = 'https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&utm_medium=seite&utm_campaign=bruecke&utm_content=studionote&referrer=https%3A%2F%2Fwordcaps-studionote.bruecke.invalid';

function skript(html, id) {
  const m = html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`));
  assert.ok(m, `Skript ${id} fehlt`);
  return m[1];
}

// querySelectorAll wie im Browser: a[href^="…"] filtert nach Anfang des Links
function lauf({ seite = 'en', search = '', referrer = '', jetzt = Date.UTC(2026, 11, 5, 9, 0), mitPromo = false }) {
  const links = [{ href: KAUF }, { href: NOTE }, { href: 'https://volkster45.gumroad.com/' }];
  const document = {
    referrer,
    querySelectorAll: (sel) => {
      const m = sel.match(/^a\[href\^="(.*)"\]$/);
      return m ? links.filter((l) => l.href.startsWith(m[1])) : [];
    },
    getElementById: () => ({ hidden: true }),
  };
  const ctx = { Date: { now: () => jetzt, UTC: Date.UTC }, URL, URLSearchParams, location: { search }, document };
  vm.runInNewContext(skript(SEITEN[seite], 'quelle'), ctx);
  if (mitPromo) vm.runInNewContext(skript(SEITEN[seite], 'phpromo'), ctx);
  return links.map((l) => l.href);
}

const ref = (l) => new URL(l).searchParams.get('referrer');

test('?r=ph: Ort steht im referrer beider Kauf-Links, übrige Marker bleiben', () => {
  const [kauf, note, profil] = lauf({ search: '?r=ph' });
  assert.equal(ref(kauf), 'https://ph.wordcaps-seite.bruecke.invalid');
  assert.equal(ref(note), 'https://ph.wordcaps-studionote.bruecke.invalid');
  assert.equal(new URL(note).searchParams.get('utm_content'), 'studionote');
  assert.equal(new URL(kauf).searchParams.get('utm_source'), 'wordcaps');
  assert.equal(profil, 'https://volkster45.gumroad.com/', 'Profil-Link bleibt unberührt');
  assert.match(kauf, /referrer=https%3A%2F%2Fph\.wordcaps-seite\.bruecke\.invalid/, 'referrer URL-kodiert wie die festen Links');
});

test('Startorte ?r=ph-hn / ?r=ph-devto und Groß-/Kleinschreibung', () => {
  assert.equal(ref(lauf({ search: '?r=ph-hn' })[0]), 'https://ph-hn.wordcaps-seite.bruecke.invalid');
  assert.equal(ref(lauf({ search: '?r=PH-DevTo' })[0]), 'https://ph-devto.wordcaps-seite.bruecke.invalid');
});

test('PH hängt ?ref=producthunt an: zählt, wenn kein r da ist; r hat Vorrang', () => {
  assert.equal(ref(lauf({ search: '?ref=producthunt' })[0]), 'https://producthunt.wordcaps-seite.bruecke.invalid');
  assert.equal(ref(lauf({ search: '?r=ph&ref=producthunt' })[0]), 'https://ph.wordcaps-seite.bruecke.invalid');
});

test('Ohne Marker, aber von producthunt.com: Ort producthunt', () => {
  assert.equal(ref(lauf({ referrer: 'https://www.producthunt.com/products/wordcaps-2' })[0]), 'https://producthunt.wordcaps-seite.bruecke.invalid');
});

test('Ohne Marker, fremde oder gefälschte Herkunft, unsaubere Marker: Links bleiben exakt gleich', () => {
  for (const fall of [{}, { referrer: 'https://www.google.com/' }, { referrer: 'https://producthunt.com.evil.example/' },
    { search: '?r=' }, { search: '?r=a.b' }, { search: '?r=%3Cscript%3E' }, { search: '?r=-ph' }, { search: '?r=' + 'x'.repeat(41) }]) {
    assert.deepEqual(lauf(fall).slice(0, 2), [KAUF, NOTE], JSON.stringify(fall));
  }
});

test('Zusammen mit dem PH20-Skript am Starttag: Code-Pfad und Ort im referrer', () => {
  const [kauf] = lauf({ search: '?r=ph', jetzt: Date.UTC(2026, 11, 9, 9, 0), mitPromo: true });
  const u = new URL(kauf);
  assert.equal(u.pathname, '/l/ofhrrc/PH20');
  assert.equal(u.searchParams.get('utm_source'), 'producthunt');
  assert.equal(ref(kauf), 'https://ph.wordcaps-seite.bruecke.invalid');
});

test('Deutsche Seite gibt den Ort genauso weiter', () => {
  assert.equal(ref(lauf({ seite: 'de', search: '?r=ph-hn' })[0]), 'https://ph-hn.wordcaps-seite.bruecke.invalid');
});

test('Skript steht vor dem PH20-Skript (sonst passt der Link-Filter nach dem Umbau auf /PH20 nicht mehr)', () => {
  assert.ok(SEITEN.en.indexOf('<script id="quelle">') < SEITEN.en.indexOf('<script id="phpromo">'));
});

// Alle Kauf-Links auf Gumroad tragen referrer= (sonst zaehlt Gumroad den Kauf als "direct"), Stand 05.12.
test('Jeder Gumroad-Produktlink auf allen Seiten hat einen referrer im Bruecken-Schema', async () => {
  const { readdirSync, statSync } = await import('node:fs');
  const wurzel = new URL('../', import.meta.url);
  const dateien = [];
  const lauf = (u) => { for (const n of readdirSync(u)) { if (n.startsWith('.') || n === 'node_modules' || n === 'tests') continue;
    const k = new URL(n + (statSync(new URL(n, u)).isDirectory() ? '/' : ''), u); if (k.href.endsWith('/')) lauf(k); else if (n.endsWith('.html')) dateien.push(k); } };
  lauf(wurzel);
  const fehlt = [];
  for (const d of dateien) {
    const html = readFileSync(d, 'utf8');
    for (const m of html.matchAll(/href="(https:\/\/volkster45\.gumroad\.com\/l\/[a-z0-9]+[^"]*)"/g)) {
      if (!/referrer=https%3A%2F%2F[a-z0-9-]+(\.[a-z0-9-]+)*\.bruecke\.invalid/.test(m[1])) fehlt.push(d.pathname.split('/').slice(-2).join('/') + ' ' + m[1]);
    }
  }
  assert.deepEqual(fehlt, []);
});
