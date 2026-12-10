import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const BEACON = 'static.cloudflareinsights.com/beacon.min.js';
const WEEK = '2026-12-10 | Besucher Woche: Quelle fehlt | Klicks ofhrrc: Quelle fehlt | Käufe: 0 | Beacon: index.html hatte es, en/index.html de/index.html es/index.html bekommen es in diesem Auftrag';

function beaconToken(html, file) {
  const tags = [...html.matchAll(/<script\b[^>]*\bsrc=['"]https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js['"][^>]*>/g)];
  assert.equal(tags.length, 1, `${file}: exactly one beacon script`);
  const token = tags[0][0].match(/"token": "([^"]+)"/);
  assert.ok(token, `${file}: beacon token`);
  return token[1];
}

test('start pages carry the same cookieless beacon as index.html', () => {
  const root = read('index.html');
  const token = beaconToken(root, 'index.html');
  assert.ok(root.includes(BEACON));
  for (const file of ['en/index.html', 'de/index.html', 'es/index.html']) {
    const html = read(file);
    assert.ok(html.includes(BEACON), file);
    assert.equal(beaconToken(html, file), token, file);
    assert.ok(
      html.includes('Visits are counted with <a href="https://www.cloudflare.com/web-analytics/">Cloudflare Web Analytics</a> (no cookies, no fingerprinting).'),
      `${file}: impressum counting sentence`,
    );
  }
});

test('MESSUNG.md keeps the week line and does not invent a visitor count or copy the token', () => {
  const root = read('index.html');
  const token = beaconToken(root, 'index.html');
  const text = read('MESSUNG.md');
  assert.equal(text.replace(/\n$/, ''), WEEK);
  assert.ok(text.includes('Quelle fehlt'));
  assert.ok(text.includes('Käufe: 0'));
  assert.equal(text.includes(token), false);
});
