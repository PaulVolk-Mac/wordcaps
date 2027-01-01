// Language pair of the start page (A-690): reciprocal hreflang, same offer, FAQ data matches visible text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = 'https://wordcaps.onkeljaulana.com/';
const read = f => readFileSync(root + f, 'utf8');
const en = read('index.html');
const de = read('de/index.html');
const ld = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const alternates = html => Object.fromEntries(
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));

test('both start pages name the same hreflang set and link each other', () => {
  const want = { en: BASE, de: BASE + 'de/', es: BASE + 'es/', 'x-default': BASE };
  assert.deepEqual(alternates(en), want);
  assert.deepEqual(alternates(de), want);
  assert.ok(en.includes('<a href="de/" hreflang="de"'));
  assert.ok(en.includes('<a href="es/" hreflang="es"'));
  assert.ok(!en.includes('>English</a>'), 'root English page must not offer a second English nav target');
  assert.ok(de.includes('<a href="../" hreflang="en"'));
  assert.ok(de.includes('<html lang="de">'));
});

test('German offer equals the English offer', () => {
  const offer = html => ld(html).find(d => d['@type'] === 'SoftwareApplication').offers;
  assert.deepEqual(offer(de), offer(en));
});

test('German FAQ structured data matches the visible text', () => {
  const visible = de.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
  const faq = ld(de).find(d => d['@type'] === 'FAQPage').mainEntity;
  assert.equal(faq.length, ld(en).find(d => d['@type'] === 'FAQPage').mainEntity.length);
  for (const q of faq) {
    assert.ok(visible.includes(q.name), q.name);
    assert.ok(visible.includes(q.acceptedAnswer.text), q.name);
  }
});

test('every relative link, image and video on the German page exists', () => {
  for (const [, ref] of de.matchAll(/(?:href|src|poster)="(\.\.?\/[^"#?]*)[^"]*"/g)) {
    const path = new URL(ref, 'file:///r/de/').pathname.slice(3);
    const file = path === '' || path.endsWith('/') ? path + 'index.html' : path;
    assert.ok(existsSync(root + file), ref);
  }
});

test('sitemap lists both German pages', () => {
  const map = read('sitemap.xml');
  for (const u of [BASE + 'de/', BASE + 'coach-kit/de/']) assert.ok(map.includes(`<loc>${u}</loc>`), u);
});

test('German page offers the same free version as the English page', () => {
  const zip = en.match(/id="trial" href="([^"]+)"/)[1];
  assert.equal(de.split(`href="${zip}"`).length, en.split(`href="${zip}"`).length);
  assert.ok(de.indexOf(`id="trial" href="${zip}"`) < de.indexOf('id="get"'), 'free version comes first, as on the English page');
  assert.doesNotMatch(de, /2:00|2[ -]Min/i);
  assert.match(de, /ganze Video in voller Auflösung, mit einem kleinen „made with WordCaps“ im Bild/);
  assert.match(de, /517 MB/);
});
