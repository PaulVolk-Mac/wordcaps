import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('go/verzeichnis.txt names $16.49 once and contains neither euro nor PH20', () => {
  const text = readFileSync(new URL('../go/verzeichnis.txt', import.meta.url), 'utf8');
  assert.equal(text.split('$16.49').length - 1, 1);
  assert.equal(text.includes('€'), false);
  assert.equal(text.includes('PH20'), false);
});
