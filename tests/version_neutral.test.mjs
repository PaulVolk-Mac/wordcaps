// 04.12.2026 (A-801/W-73): A stranger saw two versions on the landing page (fact table "1.0.1", trial "1.0.3").
// Pages stay version-neutral until the Gumroad purchase file is also 1.0.3; only the trial download names its file version.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', 'tests', 'coach-kit', 'tools'].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (/\.(html|txt|xml)$/i.test(name)) acc.push(p);
  }
  return acc;
}
const files = walk(root).map(p => [relative(root, p), readFileSync(p, 'utf8')]);

test('no page names the old WordCaps 2 version 1.0.1', () => {
  assert.deepEqual(files.filter(([, t]) => /\b1\.0\.1\b/.test(t)).map(([r]) => r), []);
});

test('no structured data pins a softwareVersion while purchase file and trial differ', () => {
  assert.deepEqual(files.filter(([, t]) => t.includes('"softwareVersion"')).map(([r]) => r), []);
});

test('fact tables say "WordCaps 2" without a version in the header', () => {
  const bad = files.filter(([, t]) => /<th scope="col">WordCaps 2 \((?:v|V)ersion [^)]*\)<\/th>/.test(t)).map(([r]) => r);
  assert.deepEqual(bad, []);
});
