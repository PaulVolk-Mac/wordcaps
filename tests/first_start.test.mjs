// After-download help: unzip, SmartScreen, H.264/MP4 vs SRT/VTT.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(`${root}/${f}`, 'utf8');

test('first-start page covers unzip, SmartScreen and H.264 export fallback', () => {
  const html = read('first-start.html');
  assert.ok(html.includes('wordcaps_kern'));
  assert.ok(html.includes('wordcaps2.exe'));
  assert.ok(/SmartScreen/i.test(html));
  assert.ok(/H\.264/i.test(html));
  assert.ok(html.includes('SRT and VTT'));
  assert.ok(html.includes('German + English, 9 looks, one video at a time'));
  assert.ok(html.includes('volkster45.gumroad.com/l/ofhrrc'));
});

test('home and CapCut pages link to first-start help', () => {
  assert.ok(read('index.html').includes('href="first-start.html"'));
  assert.ok(read('wordcaps-vs-capcut.html').includes('href="first-start.html"'));
  assert.ok(read('sitemap.xml').includes('https://wordcaps.onkeljaulana.com/first-start.html'));
});
