// Caption Look Designer: presets, timing, layout and the ASS file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const CAP = require('../tools/caption-designer/engine.js');
const page = readFileSync(fileURLToPath(new URL('../tools/caption-designer/index.html', import.meta.url)), 'utf8');

const SRT = `1
00:00:01,000 --> 00:00:03,000
Hello there friend

2
00:00:03,500 --> 00:00:04,000
Yes
`;

test('presets: GitHub has no plate, GitHub Mono and Black bar use a black underlay', () => {
  const github = CAP.preset('github');
  const mono = CAP.preset('mono');
  const bar = CAP.preset('bar');
  assert.equal(github.font, 'github');
  assert.equal(github.plate, 'none');
  assert.match(CAP.FONTS.github.css, /Segoe UI/);
  assert.equal(mono.font, 'mono');
  assert.equal(mono.plate, 'bar');
  assert.match(CAP.FONTS.mono.css, /Consolas/);
  assert.equal(mono.plateColor, '#0d1117');
  assert.equal(bar.plate, 'bar');
  assert.equal(bar.plateColor, '#000000');
  assert.ok(bar.plateAlpha >= 0.9);
  assert.equal(CAP.preset('marker').plate, 'marker');
  assert.equal(CAP.preset('box').plate, 'box');
  assert.equal(CAP.preset('nope').font, 'github');
});

test('clampStyle keeps a look inside the ranges the page can edit', () => {
  const s = CAP.clampStyle({ font: 'comic', size: 999, plate: 'glow', weight: 650, plateAlpha: 2, words: 0, color: 'zz' });
  assert.equal(s.font, 'github');
  assert.equal(s.size, 140);
  assert.equal(s.plate, 'none');
  assert.equal(s.weight, 700);
  assert.equal(s.plateAlpha, 1);
  assert.equal(s.words, 1);
  assert.equal(s.color, CAP.DEFAULTS.color);
});

test('a look link round-trips every field', () => {
  const s = CAP.preset('mono');
  const back = CAP.fromQuery(CAP.toQuery(s));
  assert.deepEqual(back, s);
  assert.equal(CAP.fromQuery(''), null);
  assert.equal(CAP.fromQuery('?utm=1'), null);
});

test('SRT and VTT cues become words whose times fill the cue', () => {
  const cues = CAP.parseSrt(SRT);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].text, 'Hello there friend');
  assert.equal(cues[0].start, 1);
  assert.equal(cues[0].end, 3);
  const words = CAP.cuesToWords(cues);
  assert.deepEqual(words.map((w) => w.text), ['Hello', 'there', 'friend', 'Yes']);
  assert.equal(words[0].start, 1);
  assert.equal(words[2].end, 3);
  assert.ok(words[1].start >= words[0].end - 1e-9);
  const vtt = CAP.parseSrt('WEBVTT\n\n00:00:00.500 --> 00:00:01.500\n<b>Hi</b> there\n');
  assert.equal(vtt.length, 1);
  assert.equal(vtt[0].text, 'Hi there');
  assert.equal(vtt[0].start, 0.5);
});

test('words per line pick the spoken word', () => {
  const words = CAP.spreadText('one two three four', 4);
  const early = CAP.visibleLine(words, { words: 2 }, 0.2);
  assert.deepEqual(early.words.map((w) => w.text), ['one', 'two']);
  assert.equal(early.active, 0);
  const mid = CAP.visibleLine(words, { words: 2 }, words[1].start + 0.01);
  assert.equal(mid.active, 1);
  const single = CAP.visibleLine(words, { words: 1 }, words[2].start + 0.01);
  assert.deepEqual(single.words.map((w) => w.text), ['three']);
  assert.equal(CAP.visibleLine(words, { words: 2 }, 99), null);
});

test('black bar is full width; marker covers only the spoken word', () => {
  const line = CAP.spreadText('Alpha Beta', 2);
  const bar = CAP.layoutCaption(CAP.preset('bar'), line, 0, 1080, 1920);
  assert.equal(bar.bar.x, 0);
  assert.equal(bar.bar.w, 1080);
  assert.equal(bar.box, null);
  assert.ok(bar.bar.y + bar.bar.h <= 1920);
  const mark = CAP.layoutCaption(CAP.preset('marker'), line, 1, 1080, 1920);
  assert.equal(mark.bar, null);
  assert.ok(mark.box.w < mark.items[0].w + mark.items[1].w);
  assert.ok(Math.abs((mark.box.x + mark.box.w / 2) - (mark.items[1].x + mark.items[1].w / 2)) < 30);
  const github = CAP.layoutCaption(CAP.preset('github'), line, 0, 1080, 1920);
  assert.equal(github.bar, null);
  assert.equal(github.box, null);
});

test('ASS file carries the words, a black bar drawing, and no bar for GitHub', () => {
  const words = CAP.cuesToWords(CAP.parseSrt(SRT));
  const github = CAP.buildAss(CAP.preset('github'), words);
  assert.match(github, /PlayResX: 1080/);
  assert.match(github, /PlayResY: 1920/);
  assert.match(github, /Hello/);
  assert.doesNotMatch(github, /\\p1/);
  const bar = CAP.buildAss(CAP.preset('bar'), words);
  assert.match(bar, /\\p1/);
  assert.match(bar, /Dialogue: 0,/);
  const mono = CAP.buildAss(CAP.preset('mono'), words);
  assert.match(mono, /\\1c&H87E77E&/);
  const spoken = mono.split('\n').filter((line) => line.startsWith('Dialogue: 2,'));
  assert.ok(spoken.length >= 1);
  assert.ok(spoken.some((line) => line.includes('Hello')));
  const hello = spoken.find((line) => line.includes('Hello'));
  const times = hello.match(/Dialogue: 2,([^,]+),([^,]+),/);
  assert.ok(CAP.stamp(times[2]) - CAP.stamp(times[1]) < 1.5);
});

test('page wires the engine, the five looks, and does not download a font', () => {
  assert.match(page, /<script src="engine\.js"><\/script>/);
  assert.ok(page.indexOf('engine.js') < page.indexOf('</head>'));
  for (const id of Object.keys(CAP.PRESETS)) assert.match(page, new RegExp(`data-preset="${id}"`));
  assert.doesNotMatch(page, /fonts\.googleapis|fonts\.gstatic/);
  assert.match(page, /var g=h\.querySelector\("\.theme"\);if\(!g\)/);
  assert.match(page, /href="\.\.\/\.\.\/impressum\.html"/);
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1);
  const desc = page.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length >= 70 && desc.length <= 170, desc.length);
  const title = page.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length >= 15 && title.length <= 70, title.length);
});
