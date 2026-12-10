// Directory listing text: one dollar price, no euro sign, no promo code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

test('verzeichnis text names $16.49 once and skips euro and PH20', () => {
  const text = readFileSync(`${root}/go/verzeichnis.txt`, 'utf8');
  assert.equal([...text.matchAll(/\$16\.49/g)].length, 1);
  assert.equal(text.includes('€'), false);
  assert.equal(text.includes('PH20'), false);
});
