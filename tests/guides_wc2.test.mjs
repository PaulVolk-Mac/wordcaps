// Unterseiten-Check: WordCaps buy buttons must not sit next to unlabeled Studio features.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === 'tests') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const FEATURE = /8 looks|eight looks|€4\.99|SRT\/ASS|SRT and ASS|batch mode|several videos at once|NVIDIA GPU|detects the language automatically|Spanish, French, Italian|live preview|any colour and font|keywords pop|transparent overlay/i;

function stripLabeled(html) {
  let t = html;
  t = t.replace(/<p class="studio-alt">[\s\S]*?<\/p>/g, '');
  t = t.replace(/<div class="wc2box">[\s\S]*?<\/div>/g, '');
  t = t.replace(/<section class="altnote" id="studio"[\s\S]*?<\/section>/g, '');
  t = t.replace(/<h2 id="free-version-overlay">[\s\S]*?(?=<h2\b)/g, '');
  t = t.replace(/<details>[\s\S]*?WordCaps Studio, the earlier version[\s\S]*?<\/details>/g, '');
  return t;
}

function ofhrrcSections(html) {
  const parts = html.split(/(?=<h2\b)/);
  return parts.filter(p => p.includes('ofhrrc') || p.includes('wc2box'));
}

const pages = walk(root);

test('every WordCaps 2 buy page states German + English, 9 looks, one video at a time', () => {
  const ofhrrcPages = pages.filter(p => readFileSync(p, 'utf8').includes('volkster45.gumroad.com/l/ofhrrc'));
  assert.ok(ofhrrcPages.length >= 16, 'expected many ofhrrc pages, got ' + ofhrrcPages.length);
  for (const p of ofhrrcPages) {
    const html = readFileSync(p, 'utf8');
    const rel = relative(root, p);
    const hasBox = html.includes('class="wc2box"') && html.includes('German + English, 9 looks, one video at a time');
    const hasPhrase = html.includes('German + English, 9 looks, one video at a time')
      || html.includes('Deutsch und Englisch, 9 Looks, ein Video nach dem anderen')
      || html.includes('alemán e inglés probados, español en beta, 9 looks, un video tras otro');
    // 1.2.0 has nine looks: a list that jumps from Marker straight to Bar is the old five-look list.
    assert.doesNotMatch(html, /Pop-in, Marker(,| or| and| und| oder) (Bar|Balken)/, rel + ' still lists only five looks');
    // The three start pages say the same in their own words (since 1.4.1: nine looks word by word, 13 in all).
    const start = {
      'index.html': ['one video at a time', 'nine looks'],
      'de/index.html': ['ein Video nach dem anderen', '13 Looks'],
      'es/index.html': ['un video tras otro', '13 looks'],
    }[rel.replaceAll('\\', '/')];
    if (start) {
      for (const s of start) assert.ok(html.includes(s), rel + ': ' + s);
      continue;
    }
    assert.ok(hasBox || hasPhrase, rel + ' is missing the WordCaps 2 honesty line');
  }
});

test('no unlabeled Studio feature in a section that contains an ofhrrc button', () => {
  const failures = [];
  for (const p of pages) {
    const html = readFileSync(p, 'utf8');
    if (!html.includes('volkster45.gumroad.com/l/ofhrrc')) continue;
    const rel = relative(root, p);
    if (rel === 'index.html') continue;
    for (const section of ofhrrcSections(html)) {
      const plain = stripLabeled(section);
      const m = plain.match(FEATURE);
      if (m) failures.push(`${rel}: "${m[0]}" near ofhrrc — ${plain.replace(/\s+/g, ' ').slice(Math.max(0, plain.toLowerCase().indexOf(m[0].toLowerCase()) - 60), plain.toLowerCase().indexOf(m[0].toLowerCase()) + 80)}`);
    }
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});

test('guide ofhrrc buttons name $16.49 and do not use a Studio price', () => {
  for (const p of pages) {
    const html = readFileSync(p, 'utf8');
    if (!html.includes('volkster45.gumroad.com/l/ofhrrc')) continue;
    const rel = relative(root, p);
    for (const [, label] of html.matchAll(/<a [^>]*href="https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (/WordCaps|Get |Buy /i.test(label)) {
        assert.ok(!label.includes('€4.99'), rel + ' ' + label);
        // "WordCaps 2" contains a digit; only treat an actual price as a price.
        if (/[€$]|\d+\.\d+/.test(label)) {
          const german = /^de[\\/]/.test(rel);
          assert.ok(label.includes(german ? '16,49 $' : '$16.49'), rel + ': ' + label);
        }
      }
    }
  }
});
