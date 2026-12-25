// A-1046: the English page shows a real Bar-look frame with an English caption line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('en/index.html shows the English Bar-look frame', () => {
  const html = readFileSync(new URL('../en/index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('../img/wc2_bar_look_en.jpg'));
  assert.ok(html.includes('This view is honestly amazing.'));
  assert.ok(existsSync(new URL('../img/wc2_bar_look_en.jpg', import.meta.url)));
  assert.ok(!html.includes('Meine Leiste'));
});
