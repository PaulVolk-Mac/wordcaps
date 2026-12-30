// PAU-25: the forum reply Paul pastes himself does not promise imported-SRT coloring.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../go/pau-25-forenantwort.md', import.meta.url), 'utf8');

const copy = `WordCaps 2 is a Windows app for word-by-word subtitles. It runs offline on your PC. One-time purchase, $16.49. The free version does the full video with a small “made with WordCaps” in the picture, the paid version has no watermark.

Free version: https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip
First start (SmartScreen): https://wordcaps.onkeljaulana.com/first-start.html
Short page: https://wordcaps.onkeljaulana.com/go/forum.html`;

test('forum reply names the price, the free version and its small mark', () => {
  assert.ok(text.includes(copy));
  assert.equal(copy.split('$16.49').length - 1, 1);
  assert.ok(copy.includes('small “made with WordCaps” in the picture, the paid version has no watermark'));
  assert.equal(copy.toLowerCase().includes('srt'), false);
  assert.equal(copy.toLowerCase().includes('import'), false);
  assert.equal(copy.toLowerCase().includes('karaoke'), false);
  assert.equal(copy.toLowerCase().includes('color'), false);
});

test('the note lists one to three threads and says nothing was posted', () => {
  assert.match(text, /nichts in ein Forum oder auf Reddit geschrieben/);
  assert.equal(text.includes('23.12.2026'), false);
  assert.equal(text.includes('2026-12-23'), false);
  const candidates = text.slice(text.indexOf('## Faden-Kandidaten'));
  const urls = [...candidates.matchAll(/https:\/\/www\.reddit\.com\/r\/[^\s)]+/g)].map((m) => m[0]);
  assert.equal(urls.length, 3);
  assert.deepEqual(urls, [
    'https://www.reddit.com/r/VideoEditors/comments/1tqedx1/best_toolsworkflows_for_automatic_wordbyword/',
    'https://www.reddit.com/r/MotionDesign/comments/1y4js3m/imported_srt_with_a_caption_plugin_text_layers/',
    'https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/',
  ]);
});
