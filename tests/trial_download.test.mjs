// Free version (since 1.4.1: full videos with a small “made with WordCaps”, SRT and VTT for the first 30 s) is downloadable from the home page; no page keeps the old 2-minute claim.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = read('index.html');
const URL_ZIP = 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip';

// Since 01.01.2027 the free version comes first: synthetic buyers chose that order 157 to 79, and nobody finds the price hidden.
test('hero has exactly one trial download button next to the buy button', () => {
  const hero = html.slice(html.indexOf('<section class="hero">'), html.indexOf('class="buyfacts"'));
  assert.equal(hero.split(`href="${URL_ZIP}"`).length - 1, 1);
  assert.ok(hero.indexOf(URL_ZIP) < hero.indexOf('id="get"'), 'free version comes first');
  assert.match(hero, /id="get"[^>]+>[^<]*\$16\.49/, 'the price stays on the button next to it');
  assert.match(hero, /Try free \(full videos\)/);
});

test('trial answer names the limit, the download and its size, visible and in JSON-LD', () => {
  const answer = 'Without a license key the app saves the full video in full resolution, with a small “made with WordCaps” in the picture and no account. SRT and VTT files cover the first 30 seconds.';
  assert.equal(html.split(answer).length - 1, 2);
  assert.match(html, /517 MB/);
});

test('no page, README or llms.txt still promises the 2-minute trial', () => {
  for (const f of ['index.html', 'README.md', 'llms.txt']) {
    assert.doesNotMatch(read(f), /2:00|2-min|2 minutes/i, f);
    assert.match(read(f), /30[ -]sec/i, f);
  }
});

// 04.12.: "releases/latest" switches between the Lite build and the WordCaps 2 trial (1.0.3 became latest on 03.12.,
// the Lite link then returned 404). Every download link names its release tag.
test('no page links a download via releases/latest', async () => {
  const { readdirSync } = await import('node:fs');
  const pages = [...readdirSync(new URL('../', import.meta.url)).filter(f => f.endsWith('.html')),
                 ...readdirSync(new URL('../de/', import.meta.url)).filter(f => f.endsWith('.html')).map(f => 'de/' + f)];
  for (const f of pages) assert.doesNotMatch(read(f), /releases\/latest\/download/, f);
  const lite = 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/lite-v9.4/WordCapsLite_Windows_v9_4_free.zip';
  assert.ok(html.includes(lite) && read('de/index.html').includes(lite), 'Lite link pinned to lite-v9.4');
});
