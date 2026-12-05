// WordCaps 2 is the main product on the start page: correct link and price, Studio only as a footnote.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
const BUY = 'https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=seite&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Fwordcaps-seite.bruecke.invalid';
const hero = (html.match(/<section class="hero">[\s\S]*?<\/section>/) || [''])[0];
const footnote = (html.match(/<section class="altnote" id="studio"[\s\S]*?<\/section>/) || [''])[0];

test('primary buy buttons go to ofhrrc and name $16.49', () => {
  assert.ok(hero.includes(`href="${BUY}"`), 'hero buy link');
  assert.ok(hero.includes('Get WordCaps 2 – $16.49 once'));
  assert.ok(!hero.includes('ekgiuk'), 'no Studio Gumroad link in the hero');
  assert.ok(!hero.includes('jaulana.itch.io/wordcaps'), 'no Studio itch buy button in the hero');
});

test('page names WordCaps 2, price, languages and Windows', () => {
  for (const part of ['WordCaps 2', '$16.49', 'German and English', 'Windows 10/11']) {
    assert.ok(html.includes(part), part);
  }
});

test('page does not claim Studio-only features for WordCaps 2', () => {
  const body = html.replace(footnote, '');
  assert.doesNotMatch(body, /eight ready looks|8 looks|any installed font|keyword highlight|Batch mode|NVIDIA GPU|SRT and ASS|language is detected automatically/i);
});

test('looks and fonts match WordCaps 2 1.2.0: nine looks, five fonts, in English and German', () => {
  const de = readFileSync(fileURLToPath(new URL('../de/index.html', import.meta.url)), 'utf8');
  for (const part of ['nine looks: Clean, Word by word, Pop-in, Marker, Pill, Neon, Karaoke, Box', '5 bold fonts, 7 colors', 'one of five fonts', 'img/wc2_looks_120.jpg']) {
    assert.ok(html.includes(part), part);
  }
  for (const part of ['neun Looks: Klar, Wort für Wort, Pop-in, Marker, Pille, Neon, Karaoke, Kasten', '5 kräftige Schriften, 7 Farben', 'eine von fünf Schriften', 'img/wc2_looks_120.jpg']) {
    assert.ok(de.includes(part), part);
  }
  // 1.2.0 removed Comic, Elegant and Handwriting; the old counts must not come back.
  assert.doesNotMatch(html, /five looks|5 looks|six fonts|6 fonts|Elegant|wc2_cover_five_looks/i);
  assert.doesNotMatch(de, /fünf Looks|5 Looks|sechs Schriften|6 Schriften|Elegant|wc2_cover_five_looks/i);
  for (const f of ['img/wc2_looks_120.jpg', 'img/wc2_fonts_colors.jpg', 'img/wc2_emojis.jpg']) {
    assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
  }
});

test('further languages are only named as beta (since WordCaps 2 1.1.0), never as a plain promise', () => {
  const body = html.replace(footnote, '');
  const hits = [...body.matchAll(/Spanish, French, Italian/g)];
  for (const h of hits) {
    const before = body.slice(Math.max(0, h.index - 40), h.index);
    assert.match(before, /in beta(?: and less tested)?: $/i, body.slice(Math.max(0, h.index - 60), h.index + 30));
  }
});

test('earlier-version footnote keeps Studio on itch.io, its Gumroad link is WordCaps 2', () => {
  assert.ok(footnote.includes('https://volkster45.gumroad.com/l/ofhrrc'));
  assert.ok(footnote.includes('https://jaulana.itch.io/wordcaps'));
  assert.equal(html.split('gumroad.com/l/ekgiuk').length - 1, 0);
});

test('JSON-LD SoftwareApplication is WordCaps 2 at 16.49 USD', () => {
  assert.match(html, /"@type":"SoftwareApplication"/);
  assert.match(html, /"name":"WordCaps 2"/);
  assert.match(html, /"price":"16.49"/);
  assert.match(html, /"priceCurrency":"USD"/);
  assert.match(html, /"url":"https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc"/);
});

test('mobile: wide tables scroll inside their own box instead of widening the page', () => {
  const css = readFileSync(fileURLToPath(new URL('../style.css', import.meta.url)), 'utf8');
  assert.match(css, /@media\(max-width:800px\)\{[^\n]*\btable\{display:block;overflow-x:auto\}/);
});

test('a second ofhrrc buy button sits directly after the demo clip', () => {
  const media = (html.match(/<div class="hero-media">[\s\S]*?<\/div>/) || [''])[0];
  assert.ok(media.includes('demo_wc2_flow_v4c.mp4'), 'demo in hero-media');
  assert.ok(media.includes('cta-after-demo'), 'after-demo row');
  assert.ok(media.includes(`href="${BUY}"`), 'same ofhrrc link as the first button');
  assert.ok(media.includes('Get WordCaps 2 – $16.49 once'));
  assert.ok(media.indexOf('cta-after-demo') > media.indexOf('demo_wc2_flow_v4c.mp4'), 'button comes after the video');
  assert.equal([...hero.matchAll(/Get WordCaps 2 – \$16\.49 once/g)].length, 2);
  assert.ok(!media.includes('ekgiuk'));
});

test('demo caption names the real German voice and does not say synthetic or Real before/after', () => {
  assert.equal(html.includes('Real before/after'), false);
  assert.equal(html.includes('synthetic'), false);
  assert.equal([...html.matchAll(/Demo clip \(real voice, German\), captioned offline with WordCaps 2\./g)].length, 2);
});
