// PAU-18: three German SEO landing pages with WordCaps steps, Gumroad buy, sitemap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const BASE = 'https://wordcaps.onkeljaulana.com/';
const read = (f) => readFileSync(root + '/' + f, 'utf8');
const map = read('sitemap.xml');

const pages = [
  {
    file: 'de/wort-fuer-wort-untertitel-offline-windows.html',
    phrase: 'Wort für Wort Untertitel offline Windows',
    utm: 'guide-wort-fuer-wort-untertitel-offline-windows',
  },
  {
    file: 'de/tiktok-untertitel-automatisch-am-pc.html',
    phrase: 'TikTok Untertitel automatisch am PC',
    utm: 'guide-tiktok-untertitel-automatisch-am-pc',
  },
  {
    file: 'de/karaoke-untertitel-fuer-shorts-erstellen.html',
    phrase: 'Karaoke-Untertitel für Shorts erstellen',
    utm: 'guide-karaoke-untertitel-fuer-shorts-erstellen',
  },
];

test('PAU-18 pages are in the sitemap with self-canonical German HTML', () => {
  for (const p of pages) {
    const url = BASE + p.file;
    assert.ok(map.includes(`<loc>${url}</loc>`), p.file);
    const html = read(p.file);
    assert.ok(html.includes('<html lang="de">'));
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`));
    assert.equal((html.match(/<h1[\s>]/gi) || []).length, 1);
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
    assert.ok(title.length >= 15 && title.length <= 70, title);
    assert.ok(desc.length >= 70 && desc.length <= 170, desc.length);
    assert.ok(title.toLowerCase().includes(p.phrase.toLowerCase().slice(0, 20)) || html.includes(p.phrase));
  }
});

test('PAU-18 pages teach WordCaps steps and sell ofhrrc on Gumroad', () => {
  for (const p of pages) {
    const html = read(p.file);
    assert.ok(html.includes('<ol>'), p.file);
    assert.ok(html.includes('wordcaps2.exe'), p.file);
    assert.ok(html.includes('Deutsch und Englisch, 9 Looks, ein Video nach dem anderen'), p.file);
    const buys = [...html.matchAll(/href="(https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*)"/g)].map((m) => m[1].replaceAll('&amp;', '&'));
    assert.ok(buys.length >= 1, p.file);
    for (const u of buys) {
      const url = new URL(u);
      assert.equal(url.origin + url.pathname, 'https://volkster45.gumroad.com/l/ofhrrc');
      assert.equal(url.searchParams.get('utm_campaign'), 'bruecke');
      assert.ok(url.searchParams.get('referrer')?.includes(p.utm), u);
    }
    assert.match(html, /WordCaps 2 holen – einmalig 16,49 \$/);
  }
});

test('PAU-18 pages link each other and avoid contested landing files', () => {
  const a = read(pages[0].file);
  const b = read(pages[1].file);
  const c = read(pages[2].file);
  assert.ok(a.includes('tiktok-untertitel-automatisch-am-pc.html'));
  assert.ok(a.includes('karaoke-untertitel-fuer-shorts-erstellen.html'));
  assert.ok(b.includes('wort-fuer-wort-untertitel-offline-windows.html'));
  assert.ok(c.includes('wort-fuer-wort-untertitel-offline-windows.html'));
  assert.ok(read('how-to-make-word-by-word-captions.html').includes('de/wort-fuer-wort-untertitel-offline-windows.html'));
});
