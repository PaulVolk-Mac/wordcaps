// PAU-16: English landing under /en/ mirrors the German page facts, Gumroad buttons, DE/EN switcher, hreflang.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = 'https://wordcaps.onkeljaulana.com/';
const read = (f) => readFileSync(root + '/' + f, 'utf8');
const en = read('en/index.html');
const de = read('de/index.html');
const ld = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const alt = (html) => Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map((m) => [m[1], m[2]]));

test('/en/ is English, consolidates to / (canonical), and shares the landing hreflang set', () => {
  assert.ok(en.includes('<html lang="en">'));
  // 16.12.: Google indexed `/` (crawl 12.12.), never `/en/`; all external links point to `/`.
  // So `/` is the English canonical and `/en/` consolidates to it.
  assert.ok(en.includes(`<link rel="canonical" href="${BASE}">`));
  const want = { en: BASE, de: BASE + 'de/', es: BASE + 'es/', 'x-default': BASE };
  assert.deepEqual(alt(en), want);
  assert.deepEqual(alt(de), want);
  assert.deepEqual(alt(read('index.html')), want);
  assert.ok(read('index.html').includes(`<link rel="canonical" href="${BASE}">`));
  assert.ok(read('sitemap.xml').includes(`<loc>${BASE}</loc>`));
  assert.ok(!read('sitemap.xml').includes(`<loc>${BASE}en/</loc>`), '/en/ is not canonical, keep it out of the sitemap');
});

test('/en/ and /de/ switch languages and keep the same Gumroad product', () => {
  assert.ok(en.includes('<a href="../de/" hreflang="de"'));
  assert.ok(de.includes('<a href="../" hreflang="en"'));
  const buys = [...en.matchAll(/href="(https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*)"/g)]
    .map((m) => m[1].replaceAll('&amp;', '&'))
    .filter((u) => !u.includes('utm_content=studionote'));
  assert.ok(buys.length >= 3, `buy buttons: ${buys.length}`);
  for (const u of buys) {
    const url = new URL(u);
    assert.equal(url.origin + url.pathname, 'https://volkster45.gumroad.com/l/ofhrrc');
    assert.equal(url.searchParams.get('utm_content'), 'en');
  }
  assert.match(en, /Get WordCaps 2 – \$16\.49 once/);
  assert.deepEqual(ld(en).find((d) => d['@type'] === 'SoftwareApplication').offers, ld(de).find((d) => d['@type'] === 'SoftwareApplication').offers);
});

test('/en/ title and description are English and unique vs the German page', () => {
  const title = en.match(/<title>([^<]*)<\/title>/)[1];
  const metaDesc = en.match(/<meta name="description" content="([^"]*)"/)[1];
  const h1 = en.match(/<h1>([\s\S]*?)<\/h1>/)[1].toLowerCase();
  const lead = en.match(/<p class="lead">([\s\S]*?)<\/p>/)[1].toLowerCase();
  assert.ok(title.length >= 15 && title.length <= 70, title.length);
  assert.ok(metaDesc.length >= 70 && metaDesc.length <= 170, metaDesc.length);
  assert.ok(/[A-Za-z]/.test(title) && !/Untertitel|offline unter/.test(title));
  assert.ok(title.toLowerCase().includes('word by word subtitles'));
  assert.ok(metaDesc.toLowerCase().includes('word by word subtitles'));
  assert.ok(`${h1}\n${lead}`.includes('word by word subtitles'), 'hreflang en hero');
  assert.ok(!en.includes('above the word RIGHT'));
  assert.notEqual(title, de.match(/<title>([^<]*)<\/title>/)[1]);
  assert.notEqual(title, read('index.html').match(/<title>([^<]*)<\/title>/)[1]);
  assert.notEqual(metaDesc, de.match(/<meta name="description" content="([^"]*)"/)[1]);
  assert.notEqual(metaDesc, read('index.html').match(/<meta name="description" content="([^"]*)"/)[1]);
});

test('/en/ relative assets exist and FAQ JSON-LD matches visible answers for schema items', () => {
  for (const [, ref] of en.matchAll(/(?:href|src|poster)="(\.\.?\/[^"#?]*)[^"]*"/g)) {
    const path = new URL(ref, 'file:///r/en/').pathname.slice(3);
    const file = path === '' || path.endsWith('/') ? path + 'index.html' : path;
    assert.ok(existsSync(root + '/' + file), ref);
  }
  const faq = ld(en).find((d) => d['@type'] === 'FAQPage').mainEntity;
  const visible = en.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '');
  for (const q of faq) {
    assert.ok(visible.includes(q.name), q.name);
    assert.ok(visible.includes(q.acceptedAnswer.text), q.name);
  }
});
