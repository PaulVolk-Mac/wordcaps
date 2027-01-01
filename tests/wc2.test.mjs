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

test('looks and fonts match WordCaps 2 1.4.1: nine looks, six fonts, in English and German', () => {
  const de = readFileSync(fileURLToPath(new URL('../de/index.html', import.meta.url)), 'utf8');
  for (const part of ['nine looks: Clean, Word by word, Pop-in, Marker, Pill, Neon, Karaoke, Box', '6 bold fonts, 7 colors', 'one of six fonts', 'img/wc2_looks_120.jpg']) {
    assert.ok(html.includes(part), part);
  }
  for (const part of ['neun Looks: Klar, Wort für Wort, Pop-in, Marker, Pille, Neon, Karaoke, Kasten', '6 kräftige Schriften, 7 Farben', 'eine von sechs Schriften', 'img/wc2_looks_120.jpg']) {
    assert.ok(de.includes(part), part);
  }
  // 1.2.0 removed Comic, Elegant and Handwriting; the old counts must not come back.
  assert.doesNotMatch(html, /five looks|5 looks|five fonts|5 bold fonts|wc2_cover_five_looks/i);
  assert.doesNotMatch(de, /fünf Looks|5 Looks|fünf Schriften|5 kräftige Schriften|wc2_cover_five_looks/i);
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
  assert.ok(media.includes('demo_wc2_start_130_en.mp4'), 'demo in hero-media');
  assert.ok(media.includes('cta-after-demo'), 'after-demo row');
  assert.ok(media.includes(`href="${BUY}"`), 'same ofhrrc link as the first button');
  assert.ok(media.includes('Get WordCaps 2 – $16.49 once'));
  assert.ok(media.indexOf('cta-after-demo') > media.indexOf('demo_wc2_start_130_en.mp4'), 'button comes after the video');
  assert.equal([...hero.matchAll(/Get WordCaps 2 – \$16\.49 once/g)].length, 2);
  assert.ok(!media.includes('ekgiuk'));
});

test('start film: German page shows German speech, the others the English version, and the voice is named honestly', () => {
  assert.equal(html.includes('Real before/after'), false);
  assert.equal(html.includes('synthetic'), false);
  const read = (file) => readFileSync(fileURLToPath(new URL('../' + file, import.meta.url)), 'utf8');
  for (const [file, lang, voice] of [
    ['index.html', 'en', /translated and spoken by a computer voice/],
    ['en/index.html', 'en', /translated and spoken by a computer voice/],
    ['es/index.html', 'en', /las dijo una voz sintética/],
    ['de/index.html', 'de', /echte deutsche Sprache/],
  ]) {
    const page = read(file);
    const video = (page.match(/<video class="hero-demo"[\s\S]*?<\/video>/) || [''])[0];
    const name = `demo_wc2_start_130_${lang}`;
    assert.ok(video.includes(`${name}.mp4`) && video.includes(`${name}.jpg`), `${file}: film and still image`);
    for (const ending of ['.mp4', '_540.mp4', '.jpg']) assert.ok(existsSync(fileURLToPath(new URL(`../${name}${ending}`, import.meta.url))), `${name}${ending} exists`);
    assert.ok(video.indexOf(`${name}_540.mp4" type="video/mp4" media="(max-width:800px)"`) > 0 && video.indexOf(`${name}_540.mp4`) < video.indexOf(`${name}.mp4`), `${file}: phones get the smaller file first`);
    assert.match(page, new RegExp(`<link rel="preload" as="image" href="(?:\\.\\./)?${name}\\.jpg" fetchpriority="high">`), `${file}: still image is loaded first`);
    if (file === 'en/index.html') { // older copy, canonical points to the start page
      assert.match(page, /<p class="trialline">[^<]*made with WordCaps[^<]*<a id="mailkurz" href="#mailself">/, `${file}: free version and link to the PC in the first phone screen`);
      assert.match(page, /getElementById\('mailkurz'\)/, `${file}: short link uses the same send function`);
    } else { // the three start pages: free version first since 01.01.2027
      assert.match(page, /<a class="cta" id="mailself" [^>]*made with WordCaps[^>]*>/, `${file}: free version for the PC in the first phone screen`);
      assert.match(page, /<p class="mobilehint">[^<]*made with WordCaps[^<]*500 MB/, `${file}: says what is free and how big it is`);
    }
    for (const img of page.match(/<div class="shots">[\s\S]*?<\/div>/)[0].match(/<img [^>]*>/g)) assert.match(img, /loading="lazy"/, `${file}: images further down wait`);
    assert.match(video, /width="720" height="1280"/, `${file}: size against jumping`);
    assert.match(video, /aria-label="[^"]{80,}"/, `${file}: description for screen readers`);
    assert.match(video, /\bcontrols\b[^>]*\bmuted\b/, `${file}: can be paused, starts without sound`);
    assert.match(page, voice, `${file}: says whose voice it is`);
    assert.match(page, /only the caption height|Nur das Einstellen der Untertitelhöhe|Solo la altura/i, `${file}: says what was set outside the film`);
    assert.ok(!page.includes('demo_wc2_flow'), `${file}: old film is gone`);
    const ld = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).filter((x) => x['@type'] === 'VideoObject');
    assert.equal(ld.length, 1, `${file}: one VideoObject`);
    assert.equal(ld[0].contentUrl, `https://wordcaps.onkeljaulana.com/${name}.mp4`);
    assert.equal(ld[0].thumbnailUrl, `https://wordcaps.onkeljaulana.com/${name}.jpg`);
    assert.match(ld[0].duration, /^PT\d+S$/);
  }
});
