// Spanish start page (es/): same offer as en/de, honest about beta recognition and the English/German interface.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const BASE = 'https://wordcaps.onkeljaulana.com/';
const es = read('es/index.html');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

test('es page: language, canonical and the same hreflang set as en and de', () => {
  assert.ok(es.includes('<html lang="es">'));
  assert.ok(es.includes('<link rel="canonical" href="' + BASE + 'es/">'));
  const alt = (h) => [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => m.join('|')).sort();
  assert.deepEqual(alt(es), alt(read('index.html')));
  assert.deepEqual(alt(es), alt(read('de/index.html')));
  assert.ok(read('index.html').includes('<a href="es/" hreflang="es"'));
  assert.ok(read('de/index.html').includes('<a href="../es/" hreflang="es"'));
  assert.ok(read('es/index.html').includes('<a href="../" hreflang="en"'));
  assert.ok(read('sitemap.xml').includes('<loc>' + BASE + 'es/</loc>'));
});

test('es page: same offer and buy path as the other start pages', () => {
  const buy = [...es.matchAll(/href="(https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*)"/g)].map((m) => m[1]);
  assert.ok(buy.length >= 3, 'buy buttons: ' + buy.length);
  for (const u of buy) assert.ok(u.includes('utm_content=es') && u.includes('referrer='), u);
  assert.ok(es.includes('"price":"16.49","priceCurrency":"USD"'));
  assert.ok(es.includes('16,49 USD'));
  assert.ok(es.includes('releases/download/wc2-trial-v'), 'trial link');
  assert.ok(es.includes('%2Fes%2F%3Fr%3Dmail-self'), 'mail-to-self link points at /es/');
});

test('es page: honest about beta recognition, the measurement and the interface language', () => {
  assert.ok(es.includes('El español está en beta'));
  assert.ok(es.includes('9 de 113 palabras (8 %)'));
  assert.ok(es.includes('La interfaz de la app está en inglés o alemán'));
  assert.ok(es.includes('Alemán e inglés probados; en beta: español'));
  assert.ok(es.includes('un video tras otro'));
  assert.ok(es.includes('13 looks: nueve van palabra por palabra'));
  assert.ok(es.includes('Clean, Word by word, Pop-in, Marker, Pill, Neon, Karaoke, Box, Bar'));
  assert.ok(es.includes('No hay interfaz en español'));
  assert.doesNotMatch(es, /probado en español|cinco looks|5 looks/i);
});

test('es page: FAQ data equals the visible answers', () => {
  const ld = [...es.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = ld.find((d) => d['@type'] === 'FAQPage');
  const teil = es.slice(es.indexOf('id="faq">'), es.indexOf('id="guias"'));
  assert.ok(teil.length > 500, 'FAQ part found');
  const sichtbar = [...teil.matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => [text(m[1]), text(m[2])]);
  assert.equal(faq.mainEntity.length, sichtbar.length);
  faq.mainEntity.forEach((q, i) => {
    assert.equal(q.name, sichtbar[i][0]);
    assert.ok(sichtbar[i][1].startsWith(q.acceptedAnswer.text), q.name);
  });
});
