// node --test
// Engine of tools/srt-word-splitter (plain JavaScript inside index.html, no dependencies)
// and the promises the page makes: estimated timing is called estimated, one measurable buy link.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(ROOT, 'tools', 'srt-word-splitter', 'index.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const m = { exports: {} };
new Function('module', js)(m);
const { parse, build, tokens, splitCues, splitSrt } = m.exports;

const srt = (a, b, text) => `1\n${a} --> ${b}\n${text}\n`;
const times = (cues) => cues.map((c) => [c.a, c.b]);
const texts = (cues) => cues.map((c) => c.text);

test('one word per caption, even timing: three equal parts that touch', () => {
  const out = splitCues([{ a: 0, b: 3000, text: 'one two three' }], { n: 1, mode: 'even' });
  assert.deepEqual(texts(out), ['one', 'two', 'three']);
  assert.deepEqual(times(out), [[0, 1000], [1000, 2000], [2000, 3000]]);
});

test('timing by word length: a long word gets more time than a short one', () => {
  // weights: "a" = 1 letter + 2, "elephant" = 8 letters + 2 -> 3 : 10
  const out = splitCues([{ a: 0, b: 1300, text: 'a elephant' }], { n: 1, mode: 'len' });
  assert.deepEqual(times(out), [[0, 300], [300, 1300]]);
});

test('timing by word length is the default', () => {
  const out = splitCues([{ a: 0, b: 1300, text: 'a elephant' }], { n: 1 });
  assert.deepEqual(times(out), [[0, 300], [300, 1300]]);
});

test('two and three words per caption; the rest forms the last caption', () => {
  const cue = [{ a: 0, b: 5000, text: 'one two three four five' }];
  assert.deepEqual(texts(splitCues(cue, { n: 2, mode: 'even' })), ['one two', 'three four', 'five']);
  assert.deepEqual(times(splitCues(cue, { n: 2, mode: 'even' })), [[0, 2000], [2000, 4000], [4000, 5000]]);
  assert.deepEqual(texts(splitCues(cue, { n: 3, mode: 'even' })), ['one two three', 'four five']);
});

test('a caption never runs across the end of a sentence', () => {
  const out = splitCues([{ a: 0, b: 4000, text: 'Hello there. How are you?' }], { n: 3, mode: 'even' });
  assert.deepEqual(texts(out), ['Hello there.', 'How are you?']);
});

test('lines of one subtitle are joined; the last caption ends exactly where the subtitle ended', () => {
  const out = splitCues(parse(srt('00:00:01,000', '00:00:03,333', 'Okay, so this\nis the bar')), { n: 1, mode: 'len' });
  assert.deepEqual(texts(out), ['Okay,', 'so', 'this', 'is', 'the', 'bar']);
  assert.equal(out[0].a, 1000);
  assert.equal(out.at(-1).b, 3333);
  for (let i = 1; i < out.length; i++) assert.equal(out[i].a, out[i - 1].b, 'captions touch, no gap, no overlap');
  for (const c of out) assert.ok(c.b > c.a, 'every caption has a length');
});

test('upper case and punctuation removal (apostrophes and hyphens inside words stay)', () => {
  const out = splitCues([{ a: 0, b: 7000, text: 'Okay, so it\'s a "well-known" thing!' }], { n: 1, upper: true, nopunct: true });
  assert.deepEqual(texts(out), ['OKAY', 'SO', "IT'S", 'A', 'WELL-KNOWN', 'THING']);
});

test('a dash between two words splits them; a lone dash never becomes its own caption', () => {
  assert.deepEqual(tokens('is—well', {}), ['is—', 'well']);
  assert.deepEqual(tokens('- Hello you', {}), ['- Hello', 'you']);
  assert.deepEqual(tokens('- Hello you', { nopunct: true }), ['Hello', 'you']);
  assert.deepEqual(tokens('Wait ...', {}), ['Wait ...']);
  assert.deepEqual(tokens('...', { nopunct: true }), []);
});

test('several subtitles: each one is split inside its own time range, gaps stay', () => {
  const src = '1\n00:00:01,000 --> 00:00:02,000\nHi there\n\n2\n00:00:05,000 --> 00:00:06,000\nBye now\n';
  const out = splitCues(parse(src), { n: 1, mode: 'even' });
  assert.deepEqual(times(out), [[1000, 1500], [1500, 2000], [5000, 5500], [5500, 6000]]);
});

test('a subtitle without length or without words is not split into nonsense', () => {
  assert.deepEqual(splitCues([{ a: 2000, b: 2000, text: 'no time here' }], { n: 1 }), [{ a: 2000, b: 2000, text: 'no time here' }]);
  assert.deepEqual(splitCues([{ a: 0, b: 1000, text: '...' }], { n: 1, nopunct: true }), []);
  // more words than milliseconds: still strictly ordered, never negative
  const out = splitCues([{ a: 0, b: 2, text: 'a b c d' }], { n: 1, mode: 'even' });
  for (const c of out) assert.ok(c.b >= c.a);
  assert.equal(out.at(-1).b, 2);
});

test('splitSrt: SRT in, numbered SRT out, with counts for the status line', () => {
  const r = splitSrt('1\n00:00:01,000 --> 00:00:03,000\nOne two three four\n', 'srt', { n: 2, mode: 'even' });
  assert.equal(r.out, '1\n00:00:01,000 --> 00:00:02,000\nOne two\n\n2\n00:00:02,000 --> 00:00:03,000\nthree four\n');
  assert.equal(r.cuesIn, 1);
  assert.equal(r.n, 2);
  assert.equal(r.words, 4);
  assert.equal(r.shortest, 1000);
});

test('splitSrt: VTT and ASS in and out, tags removed', () => {
  const vtt = 'WEBVTT\n\n00:01.000 --> 00:02.000 align:start\n<v Paul>Hi <b>there</b>\n';
  assert.equal(splitSrt(vtt, 'vtt', { n: 1, mode: 'even' }).out, 'WEBVTT\n\n00:00:01.000 --> 00:00:01.500\nHi\n\n00:00:01.500 --> 00:00:02.000\nthere\n');
  const ass = splitSrt(vtt, 'ass', { n: 1, mode: 'even' }).out;
  assert.match(ass, /Dialogue: 0,0:00:01\.00,0:00:01\.50,Default,,0,0,0,,Hi\n/);
  assert.equal(splitSrt(ass, 'srt', { n: 1 }).n, 2, 'ASS can be read back');
});

test('splitSrt: text that is no subtitle file gives an empty result, not an error', () => {
  const r = splitSrt('hello world', 'srt', { n: 1 });
  assert.equal(r.n, 0);
  assert.equal(r.out, '');
});

test('build keeps working for all three output formats', () => {
  const cues = [{ a: 0, b: 500, text: 'Hi' }];
  assert.equal(build(cues, 'srt'), '1\n00:00:00,000 --> 00:00:00,500\nHi\n');
  assert.ok(build(cues, 'vtt').startsWith('WEBVTT\n\n00:00:00.000 --> 00:00:00.500\nHi'));
  assert.ok(build(cues, 'ass').includes('PlayResX: 1080'));
});

// ---- the page ----
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

test('page: title, address and description name the tool', () => {
  assert.match(html, /<title>[^<]*SRT Word Splitter[^<]*<\/title>/);
  assert.ok(html.includes('<link rel="canonical" href="https://wordcaps.onkeljaulana.com/tools/srt-word-splitter/">'));
  assert.match(html, /<meta name="description" content="[^"]{80,170}">/);
  assert.match(html, /<h1>[^<]*SRT Word Splitter[^<]*<\/h1>/);
});

test('page: says plainly that the timing inside a line is estimated', () => {
  assert.match(main, /estimated/i);
  assert.doesNotMatch(main.replace(/<div class="buy">[\s\S]*?<\/div>/, ''), /frame[- ]accurate|perfect timing/i);
});

test('page: one product box below the tool: free version first, then one measurable WordCaps 2 link', () => {
  assert.equal(main.split('<div class="buy">').length - 1, 1);
  const at = main.indexOf('<div class="buy">');
  assert.ok(at > main.lastIndexOf('</section>'), 'box comes after the tool');
  assert.ok(at < main.indexOf('<details>'), 'box comes before the questions');
  const box = main.slice(at, main.indexOf('</div>', at));
  const anchors = [...box.matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)];
  const links = anchors.map((x) => x[1]);
  const labels = anchors.map((x) => x[2]);
  assert.equal(links.length, 2);
  assert.equal(labels[0], 'Get the free version (Windows, ZIP, 517 MB)');
  assert.equal(labels[1], 'Get WordCaps 2 – $16.49 once');
  for (const l of links) {
    assert.match(l, /rel="noopener"/);
    assert.doesNotMatch(l, /target=/);
  }
  // 05.12.: tool visitors come for something free (see A-506 in tools.test.mjs), so the trial comes first.
  assert.equal(links[0].match(/href="([^"]*)"/)[1], 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip');
  assert.match(box, /Free version: SRT and VTT for the first 30 seconds of every video, or the full video as an MP4 with a small “made with WordCaps” in the picture/);
  const url = new URL(links[1].match(/href="([^"]*)"/)[1].replaceAll('&amp;', '&'));
  assert.equal(url.origin + url.pathname, 'https://volkster45.gumroad.com/l/ofhrrc');
  assert.equal(url.searchParams.get('utm_source'), 'tool_srt-word-splitter');
  assert.equal(url.searchParams.get('utm_medium'), 'box');
  assert.equal(url.searchParams.get('utm_campaign'), 'bruecke');
  assert.equal(url.searchParams.get('referrer'), 'https://tool-srt-word-splitter-box.bruecke.invalid');
  const texts = [...box.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)].map((x) => x[1].replace(/\s+/g, ' ').trim());
  assert.equal(texts[1], 'Get WordCaps 2 – $16.49 once');
  assert.equal(box.split('Get WordCaps 2 – $16.49 once').length - 1, 1);
});

// No visit counter on this page: the commit hook treats the public counter token in a new file as a secret.
test('page: nothing is loaded from other servers', () => {
  const ext = [...html.matchAll(/<(?:script|link|img|iframe)\b[^>]*\s(?:src|href)="(https?:\/\/[^"]+)"/g)].map((x) => x[1])
    .filter((u) => !u.startsWith('https://wordcaps.onkeljaulana.com/'));
  assert.deepEqual(ext, []);
});
