// node --test
// tools/subtitle-encoding.js (bytes -> text) and the engine of tools/srt-to-utf-8 (plain JavaScript inside index.html).
// Node 24 reads the bytes 80-9F of windows-1252 wrongly, so the samples here avoid them.
// tests/e2e/test_srt_to_utf8.py checks the full set of languages in a real Chrome.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8');
const load = (js, ...globals) => { const m = { exports: {} }; new Function('module', ...globals.map((g) => g[0]), js)(m, ...globals.map((g) => g[1])); return m.exports; };
const enc = load(read('tools', 'subtitle-encoding.js'));
const { decodeSub, encName, SUB_CHOICES } = enc;
const html = read('tools', 'srt-to-utf-8', 'index.html');
const { zip, crc32, safePath, freePath, previewLines, readSub, toUtf8, order } =
  load(html.split('<script>')[1].split('</script>')[0], ['decodeSub', decodeSub]);

/** Text -> bytes in an old encoding, by turning the decoder around. */
function encode(text, name) {
  const table = new Map();
  for (let i = 0; i < 256; i++) table.set(new TextDecoder(name).decode(new Uint8Array([i])), i);
  return Uint8Array.from([...text], (c) => { assert.ok(table.has(c), `${name} has no ${c}`); return table.get(c); });
}
const utf8 = (s) => new TextEncoder().encode(s);
const srt = (...lines) => lines.map((l, i) => `${i + 1}\r\n00:00:0${i},000 --> 00:00:0${i},900\r\n${l}\r\n\r\n`).join('');
const GREEK = srt('Πού είναι το κλειδί;', 'Τον είδα χθες στο πλοίο.', 'Άσε με ήσυχο, δεν είναι ώρα.');
const BOM = [0xef, 0xbb, 0xbf];

test('finds the encoding and keeps numbers, times and line ends', () => {
  for (const [name, text] of [
    ['windows-1253', GREEK], ['iso-8859-7', GREEK],
    ['windows-1252', srt('Où étais-tu hier soir ?', 'Je ne sais pas, ça ne fait rien.')],
    ['windows-1252', srt('Warum hörst du mir nie zu?', 'Wir müssen los, grüß deine Mutter.')],
    ['windows-1250', srt('Trebuie să plecăm, se face întuneric şi ne aşteaptă toţi.')],
    ['windows-1250', srt('Musimy już iść, robi się ciemno.', 'Widziałem go wczoraj na łodzi.')],
    ['iso-8859-2', srt('Musimy już iść, śpiącą widziałem.', 'Robi się ciemno, nie wiem jak to jest.')],
    ['windows-1251', srt('Где ключ?', 'Я видел его вчера на корабле.', 'Нам пора, это не шутка.')],
    ['koi8-r', srt('Где ключ?', 'Я видел его вчера на корабле.', 'Нам пора, это не шутка.')],
    ['windows-1254', srt('Teşekkürler, bu çok güzel.', 'Hayır, ben değil. Şimdi gel.')],
  ]) {
    const r = decodeSub(encode(text, name));
    assert.equal(r.text, text, name);
    assert.equal(r.enc, name);
    assert.equal(r.sure, true, `${name} is certain`);
  }
});

test('ISO-8859-7 and windows-1253 by hand: Ά is right with the matching one, wrong with the other', () => {
  for (const [name, other] of [['windows-1253', 'iso-8859-7'], ['iso-8859-7', 'windows-1253']]) {
    const bytes = encode(GREEK, name);
    assert.equal(readSub('a.srt', bytes, name).text, GREEK);
    const wrong = readSub('a.srt', bytes, other).text;
    assert.notEqual(wrong, GREEK);
    assert.ok(!wrong.includes('Άσε'), 'only Ά differs, so the preview has to show it');
    assert.ok(wrong.includes('Πού είναι'));
  }
});

test('UTF-8 and UTF-16: clean UTF-8 is never guessed at, a BOM never ends up in the text', () => {
  const plain = decodeSub(utf8(GREEK));
  assert.deepEqual([plain.text, plain.enc, plain.sure], [GREEK, 'utf-8', true]);
  assert.equal(decodeSub(new Uint8Array([...BOM, ...utf8(GREEK)])).text, GREEK);
  assert.equal(decodeSub(utf8('Where is the key?')).enc, 'utf-8');
  assert.equal(decodeSub(new Uint8Array()).text, '');
  const le = new Uint8Array(new Uint16Array([...GREEK].map((c) => c.charCodeAt(0))).buffer);
  assert.deepEqual([decodeSub(le).text, decodeSub(le).enc], [GREEK, 'utf-16le'], 'without a BOM');
  const withBom = decodeSub(new Uint8Array([0xff, 0xfe, ...le]));
  assert.equal(withBom.text, GREEK);
  assert.equal(encName(withBom.enc), 'UTF-16');
});

test('UTF-8 with a few damaged bytes stays UTF-8 and is reported, not re-read as something else', () => {
  const bytes = new Uint8Array([...utf8(GREEK), 0xe9, 0x0a]);
  const f = readSub('a.srt', bytes);
  assert.deepEqual([f.enc, f.broken, f.doubt, f.keep], ['utf-8', 1, true, true]);
  assert.equal(toUtf8(f, true), bytes);
});

test('wrong or unknown source is never called certain', () => {
  const sjis = Uint8Array.from([0x8c, 0xae, 0x82, 0xcd, 0x82, 0xc7, 0x82, 0xb1, 0x82, 0xc5, 0x82, 0xb7, 0x82, 0xa9]); // 鍵はどこですか
  const r = decodeSub(sjis);
  assert.deepEqual([r.enc, r.text, r.sure], ['shift_jis', '鍵はどこですか', false]);
  assert.equal(decodeSub(encode('Ναι.', 'windows-1253')).sure, false, 'three letters prove nothing');
  assert.equal(readSub('a.srt', Uint8Array.from([0x47, 0xff, 0xfe, 0x47]), 'windows-1253').doubt, true, 'characters the table does not have');
});

test('every choice in the list is an encoding the browser knows', () => {
  for (const [name] of SUB_CHOICES.slice(1)) assert.equal(new TextDecoder(name).encoding, name);
  assert.equal(encName('windows-1253'), 'Greek (windows-1253)');
});

test('BOM: exactly one when switched on, none when off, also if the source had one', () => {
  const old = readSub('a.srt', encode(GREEK, 'windows-1253'));
  const count = (b) => { let n = 0; while (BOM.every((x, i) => b[n * 3 + i] === x)) n++; return n; };
  assert.equal(count(toUtf8(old, true)), 1);
  assert.equal(count(toUtf8(old, false)), 0);
  const u16 = readSub('b.srt', new Uint8Array([0xff, 0xfe, ...new Uint8Array(new Uint16Array([...('\ufeff' + GREEK)].map((c) => c.charCodeAt(0))).buffer)]));
  assert.equal(count(toUtf8(u16, true)), 1);
  assert.equal(count(toUtf8(u16, false)), 0);
  assert.equal(new TextDecoder().decode(toUtf8(old, true)), GREEK);
});

test('UTF-8 files come out byte for byte, with and without BOM', () => {
  for (const bytes of [utf8(GREEK), new Uint8Array([...BOM, ...utf8(GREEK)]), utf8('1\n00:00:01,000 --> 00:00:02,000\nHi\n')]) {
    const f = readSub('x.srt', bytes);
    assert.equal(f.kind, 'ok');
    for (const bom of [true, false]) assert.deepEqual(toUtf8(f, bom), bytes);
  }
});

/** Reads a stored ZIP back through its central directory. */
function unzip(u) {
  const v = new DataView(u.buffer), end = u.length - 22, out = [];
  assert.equal(v.getUint32(end, true), 0x06054b50);
  let p = v.getUint32(end + 16, true);
  for (let i = 0; i < v.getUint16(end + 10, true); i++) {
    const n = v.getUint16(p + 28, true), len = v.getUint32(p + 24, true), at = v.getUint32(p + 42, true);
    const bytes = u.slice(at + 30 + n, at + 30 + n + len);
    assert.equal(crc32(bytes), v.getUint32(p + 16, true));
    out.push([new TextDecoder().decode(u.slice(p + 46, p + 46 + n)), bytes]);
    p += 46 + n;
  }
  return out;
}

test('200 files with English.srt in two folders: same folders, same names, right content', () => {
  const taken = new Set(), files = [];
  const add = (path, bytes) => files.push(readSub(freePath(safePath(path), taken), bytes));
  add('Shows/A/English.srt', utf8(srt('Hello from A')));
  add('Shows/B/English.srt', utf8(srt('Hello from B')));
  for (let i = 0; i < 198; i++) add(`Shows/Σειρά/S01E${i}.el.srt`, encode(GREEK, i % 2 ? 'windows-1253' : 'iso-8859-7'));
  const out = unzip(zip(files.map((f) => ({ path: f.path, bytes: toUtf8(f, true) }))));
  assert.deepEqual(out.map((x) => x[0]), files.map((f) => f.path));
  assert.equal(out.length, 200);
  const text = (i) => new TextDecoder().decode(out[i][1]);
  assert.deepEqual([out[0][0], out[1][0]], ['Shows/A/English.srt', 'Shows/B/English.srt']);
  assert.ok(text(0).includes('from A') && text(1).includes('from B'));
  for (let i = 2; i < 200; i++) assert.equal(text(i), GREEK, out[i][0]);
});

test('paths: same name in the same folder gets a number, nothing leaves the ZIP folder', () => {
  const taken = new Set();
  assert.deepEqual(['a/English.srt', 'b/English.srt', 'a/english.srt', 'a/x.en.srt', 'a/x.en.srt'].map((p) => freePath(p, taken)),
    ['a/English.srt', 'b/English.srt', 'a/english (2).srt', 'a/x.en.srt', 'a/x.en (2).srt']);
  assert.equal(safePath('/../..\\a/./b.srt'), 'a/b.srt');
});

test('preview shows spoken lines with special letters first; doubtful files come first', () => {
  assert.deepEqual(previewLines(srt('OK.', '<i>Hello</i> there', 'Größe zählt')), ['Größe zählt', 'OK.']);
  assert.deepEqual(previewLines('[Script Info]\nTitle: x\n[Events]\nDialogue: 0,0:00:01.00,0:00:02.00,Default,,0,0,0,,{\\an8}Hi, you\\Nthere\n'), ['Hi, you there']);
  const f = [readSub('ok.srt', utf8('1\nx')), readSub('old.srt', encode(GREEK, 'windows-1253')), readSub('short.srt', encode('Ναι.', 'windows-1253')), readSub('v.sub', new Uint8Array([0, 0, 1, 0xba, 0, 0, 0, 0]))];
  assert.deepEqual(order(f).map((x) => x.path), ['short.srt', 'old.srt', 'ok.srt', 'v.sub']);
  assert.equal(f[3].kind, 'skip');
});

test('page: names the search phrases, loads nothing from other servers, one product box', () => {
  assert.match(html, /<title>SRT to UTF-8 Converter[^<]*Question Marks[^<]*<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]*question marks[^"]*Convert SRT to UTF-8 online[^"]*">/i);
  const ext = [...html.matchAll(/<(?:script|link|img|iframe)\b[^>]*\s(?:src|href)="(https?:\/\/[^"]+)"/g)].map((x) => x[1]).filter((u) => !u.startsWith('https://wordcaps.onkeljaulana.com/'));
  assert.deepEqual(ext, []);
  assert.doesNotMatch(html + read('tools', 'subtitle-encoding.js'), /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket/, 'files stay on the device');
  assert.equal(html.split('<div class="buy">').length - 1, 1);
});

test('subtitle converter and word splitter read bytes, not text, and link the folder tool', () => {
  for (const slug of ['subtitle-converter', 'srt-word-splitter']) {
    const page = read('tools', slug, 'index.html');
    assert.ok(page.includes('<script src="../subtitle-encoding.js"></script>'), slug);
    assert.doesNotMatch(page, /\bf\.text\(\)/, `${slug}: f.text() breaks every file that is not UTF-8`);
    assert.match(page, /id="encrow" hidden/, `${slug}: the row stays hidden for UTF-8 files`);
  }
  assert.ok(read('tools', 'subtitle-converter', 'index.html').includes('href="../srt-to-utf-8/"'));
});
