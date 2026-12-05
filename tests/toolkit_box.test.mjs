// A-565: Coach pages point to the Excel toolkit (separate product, own link, no second "buy" button).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const [file, ref, price, note] of [
  ['coach-kit/index.html', 'coach-kit-seite', '$15.97', 'not the Coach Kit app'],
  ['coach-kit/de/index.html', 'coach-kit-seite-de', '19,00 US$ inkl. USt.', 'nicht die Coach-Kit-App'],
]) {
  test(`${file}: toolkit box`, () => {
    const html = readFileSync(path.join(ROOT, file), 'utf8');
    const box = html.match(/<section id="excel-toolkit">[\s\S]*?<\/section>/);
    assert.ok(box, 'box missing');
    // Gumroad ordnet Kaeufe nur ueber referrer= zu (BESUCHER_BRUECKE.md, Test 27.11.): Bruecken-Schema statt ?ref=
    assert.ok(box[0].includes(`href="https://volkster45.gumroad.com/l/utmjba?utm_source=coach-kit&amp;utm_medium=seite&amp;utm_campaign=bruecke&amp;utm_content=utmjba&amp;referrer=https%3A%2F%2F${ref}.bruecke.invalid"`));
    assert.ok(box[0].includes(price) && box[0].includes(note));
    assert.ok(box[0].includes('Excel for Windows') || box[0].includes('Excel für Windows'));
    assert.ok(!/class="btn"/.test(box[0]), 'the page keeps one main product');
    assert.equal(html.split('/l/utmjba').length - 1, 1);
  });
}
