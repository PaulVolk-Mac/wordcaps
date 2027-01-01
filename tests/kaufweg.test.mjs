// PAU-5: every buy button on the WordCaps landing opens the same Gumroad product,
// and the hero buy button stays on screen on a phone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const PRODUCT = 'https://volkster45.gumroad.com/l/ofhrrc';
const TRIAL = 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip';
const pages = ['index.html', 'de/index.html', 'es/index.html'];

function anchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => {
    const href = (m[1].match(/href="([^"]*)"/) || [])[1] || '';
    return { href: href.replaceAll('&amp;', '&'), text: m[2].replace(/<[^>]+>/g, '').trim(), attrs: m[1] };
  });
}

test('landing buy buttons share the live WordCaps 2 Gumroad product', () => {
  for (const file of pages) {
    const buys = anchors(read(file)).filter((a) => a.href.includes('gumroad.com/l/'));
    assert.ok(buys.length >= 3, `${file}: expected at least 3 product buttons, got ${buys.length}`);
    for (const a of buys) {
      const url = new URL(a.href);
      assert.equal(url.origin + url.pathname, PRODUCT, `${file}: ${a.text}`);
      assert.equal(url.searchParams.get('utm_campaign'), 'bruecke', `${file}: ${a.text}`);
      assert.ok(!/ekgiuk|example\.com|placeholder|xxxx/i.test(a.href), `${file}: placeholder ${a.href}`);
    }
  }
});

test('landing trial download is the WordCaps 2 release, not a dead or placeholder file', () => {
  for (const file of pages) {
    const trials = anchors(read(file)).filter((a) => a.attrs.includes('id="trial"') || /download|herunterladen|descargar/i.test(a.text));
    assert.ok(trials.some((a) => a.href === TRIAL), `${file}: trial zip missing`);
    for (const a of trials) {
      assert.ok(!a.href.includes('gumroad.com') || a.href.startsWith(PRODUCT), `${file}: download labeled link left the product`);
      assert.equal(a.href, TRIAL, `${file}: ${a.text}`);
    }
  }
});

test('phone keeps the hero buy button on screen and still hides the 517 MB zip', () => {
  const css = read('style.css');
  const phone = css.slice(css.indexOf('/* Phone:'));
  assert.match(css, /@media\(max-width:800px\)\{\.cta-row #trial\{display:none\}/);
  assert.match(phone, /@media\(max-width:800px\)/);
  assert.doesNotMatch(phone, /position:\s*fixed/);
  assert.doesNotMatch(phone, /padding-bottom:\s*132px/);
  assert.match(phone, /\.cta-buy #get\{[^}]*width:100%/);
  assert.doesNotMatch(phone, /#get\{[^}]*display:\s*none/);
  for (const file of pages) {
    assert.match(read(file), /<div class="cta-row cta-buy"><a class="cta" id="trial" [^>]+>[^<]+<\/a><a class="cta" id="mailself" [^>]+>[^<]+<\/a><a class="cta secondary" id="get" href="https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc\?/);
  }
});
