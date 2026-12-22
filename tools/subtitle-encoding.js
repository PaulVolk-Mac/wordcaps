// Bytes of a subtitle file -> text. Shared by /tools/subtitle-converter/, /tools/srt-word-splitter/ and
// /tools/srt-to-utf-8/. Plain TextDecoder, no library, no network. Tests: tests/subtitle_encoding.test.mjs,
// tests/e2e/test_srt_to_utf8.py (real Chrome; Node 24 reads bytes 80-9F of windows-1252 wrongly).
//   decodeSub(bytes)                  -> {text, enc, sure, broken}   enc is found automatically
//   decodeSub(bytes, 'windows-1253')  -> read with this encoding, whatever the file looks like
// text never starts with a BOM. broken = characters this encoding cannot explain.
"use strict";
const SUB_WEST = ['windows-1252', 'iso-8859-15'];
const SUB_LANGS = [ // [encodings, letters outside a-z, frequent words]
  [SUB_WEST, 'éèêëïöüñçàâäáæœ£½¼¾', 'the you to and is it that what of in for me my be this have not we are do'],
  [SUB_WEST, 'äöüß', 'ich du nicht und das ist wir für über können müssen schön'],
  [SUB_WEST, 'àâçéèêëîïôùûüÿœæ', 'je tu pas et le est vous ça été très où même là à'],
  [SUB_WEST, 'áéíóúñü¿¡', 'que no es la por qué está sí más aquí él también'],
  [SUB_WEST, 'ãõáéíóúâêôçàü', 'não que é você eu está uma isso então também aqui'],
  [SUB_WEST, 'àèéìòùîó', 'che non è di sono perché più così già può cosa'],
  [SUB_WEST, 'åäöé', 'jag du är inte det att och på för vad här när ett'],
  [SUB_WEST, 'æøåéòóôü', 'jeg du er ikke det og på for hva hvad så når være ikke'],
  [SUB_WEST, 'äöåšž', 'minä sinä ei se on että mitä hän tämä älä mutta'],
  [SUB_WEST, 'áéíóúýþæöð', 'ég þú ekki það að er og við hann þetta'],
  [SUB_WEST, 'éëïöüèêáóíúàç', 'ik je niet het een dat en is van wat we zijn maar hij'],
  [['windows-1250', 'iso-8859-2'], 'ąćęłńóśźż', 'nie to się że jest co mnie jak już tak być ale'],
  [['windows-1250', 'iso-8859-2'], 'áčďéěíňóřšťúůýž', 'to je se ne že co jsem jak když tady už být není'],
  [['windows-1250', 'iso-8859-2'], 'áäčďéíľĺňóôŕšťúýž', 'je to sa nie že čo som ako keď už byť tu'],
  [['windows-1250', 'iso-8859-2'], 'áéíóöőúüű', 'nem hogy az és egy ez van mit csak már még én kell'],
  [['windows-1250', 'iso-8859-2'], 'ăâîşţ', 'nu să că este în şi mai ce te asta ţi dacă'],
  [['windows-1250', 'iso-8859-2'], 'čćđšž', 'je da ne to što sam si se nije ću kako šta više'],
  [['windows-1250', 'iso-8859-2'], 'čšž', 'je ne da se in ki sem si kaj bi na smo za ni kje'],
  [['windows-1253', 'iso-8859-7'], 'αβγδεζηθικλμνξοπρσςτυφχψωάέήίόύώϊϋΐΰ', 'και να το δεν είναι θα με που τι για σου μου από'],
  [['windows-1251', 'koi8-r'], 'абвгдеёжзийклмнопрстуфхцчшщъыьэюяіїєґўјљњћђџ', 'и не что я на ты это в с да как он так но се да це та'],
  [['windows-1254'], 'çğıöşüâî', 'bir bu ne ve için ben sen değil var mı çok evet hayır şey'],
  [['windows-1255'], 'אבגדהוזחטיךכלםמןנסעףפץצקרשת', 'לא את אני זה של על מה הוא לי אתה כן יש'],
  [['windows-1256'], 'ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىيپچژگکی،؟', 'لا في من ما هذا أن على هل أنا يا إلى نعم'],
  [['windows-1257'], 'ąčęėįšųūž', 'ir tai kad ne aš tu jis yra ką man bet kaip'],
  [['windows-1257'], 'āčēģīķļņšūž', 'un es tu ir ka tas ko nav par man jā bet'],
  [SUB_WEST, 'õäöüšž', 'ma sa ei on ja see et ta mis kas me te siis aga nii mul oli pole'],
  [['windows-1257'], 'õäöüšž', 'ma sa ei on ja see et ta mis kas me te siis aga nii mul oli pole'],
  [['windows-874'], Array.from({ length: 91 }, (_, i) => String.fromCharCode(0xE01 + i)).join(''), ''],
].map(([encs, abc, words]) => ({ encs, abc: new Set(abc), words: new Set(words.split(' ')), dense: /[α-яא-یก-๛]/.test(abc) }));
const SUB_NEUTRAL = new Set('“”„‘’‚–—…«»‹›♪♫°·´`€£©®™§½¼¾\u00a0\u00ad\u200e\u200f');
/** Pairs no language writes. They give away a neighbouring table: £20 read as Ł20, 100 € as 100 Ђ, 2½ as 2œ or 2ľ,
    sœur as s½ur, 100 € as 100 ¤, don´t as donŽt. */
const SUB_ODD = /[ŁЈ] ?\d|\d ?[Ђ¤]|¤ ?\d|\d[œŒŸĽľźž˝]|(?<![\p{L}\d])[œŒŸ](?!\p{L})|(?<=\p{L})[½¼¾]|(?<!\d)[½¼¾](?=\p{L})|(?<=\p{Ll})Ž/gu;
// [encoding, name shown to people]. The first entry means "find it".
const SUB_CHOICES = [['', 'Detect automatically'], ['windows-1252', 'Western European'], ['iso-8859-15', 'Western European'],
  ['windows-1250', 'Central European'], ['iso-8859-2', 'Central European'],
  ['windows-1253', 'Greek'], ['iso-8859-7', 'Greek'], ['windows-1251', 'Cyrillic'], ['koi8-r', 'Cyrillic'],
  ['windows-1254', 'Turkish'], ['windows-1257', 'Baltic'], ['windows-1255', 'Hebrew'], ['windows-1256', 'Arabic'],
  ['windows-874', 'Thai'], ['shift_jis', 'Japanese'], ['gb18030', 'Chinese, simplified'], ['big5', 'Chinese, traditional'], ['euc-kr', 'Korean']];
/** "Greek (windows-1253)" */
function encName(enc) {
  if (/^utf-/.test(enc)) return enc.toUpperCase().replace(/^UTF-16.*/, 'UTF-16');
  const c = SUB_CHOICES.find((x) => x[0] === enc);
  return (c ? c[1] : 'Unknown') + ' (' + enc + ')';
}
/** Characters a wrong guess leaves behind: replacement signs and invisible control codes. */
const brokenIn = (t) => (t.match(/[\ufffd\x80-\x9f]/g) || []).length;
/** Only the lines with bytes above 7F say something about the encoding; 12,000 bytes of them are plenty. */
function subSample(b) {
  const out = []; let from = 0, high = false;
  for (let i = 0; i <= b.length && out.length < 12000; i++) {
    if (i < b.length && b[i] !== 10) { if (b[i] > 127) high = true; continue; }
    if (high) for (let k = from; k <= Math.min(i, b.length - 1, from + 2000); k++) out.push(b[k]);
    from = i + 1; high = false;
  }
  return new Uint8Array(out);
}
/** Counts once per encoding: letters above 7F, words, and signs that this is the wrong twin:
    KOI8-R read as windows-1251 swaps capitals (гДЕ), windows-1253 read as ISO-8859-7 turns Ά into ’ (’σε). */
function subStats(text) {
  const t = text.toLowerCase(), chars = new Map(), words = new Map(); let high = 0, low = 0, total = 0;
  for (const c of t) {
    if (c > '\x7f') { high++; chars.set(c, (chars.get(c) || 0) + 1); } else if (c >= 'a' && c <= 'z') low++;
  }
  for (const w of t.match(/\p{L}+/gu) || []) { total++; words.set(w, (words.get(w) || 0) + 1); }
  return { text, chars, words, total, high, low, odd: (text.match(SUB_ODD) || []).length, swaps: (text.match(/(?<=\p{Ll}\p{Lu}{0,20})\p{Lu}|(?<!\p{L})’\p{Ll}/gu) || []).length };
}
const SUB_ASIAN = [['shift_jis', /[ぁ-んァ-ヶ]/g], ['euc-kr', /[이다는을를가의에은지고하어나아그요니]/g],
  ['gb18030', /[的我是不了你在他有这们一个]/g], ['big5', /[的我是不了你在他有這們一個]/g]];
function subAsian(s, dec) {
  let top = '', most = 0.12;
  for (const [enc, frequent] of SUB_ASIAN) {
    const t = dec(enc, undefined, s), all = (t.match(/[^\x00-\x7f]/g) || []).length, lost = (t.match(/\ufffd/g) || []).length;
    const share = (t.match(frequent) || []).length / (all || 1);
    if (all > 5 && lost < all * 0.02 && share > most) { top = enc; most = share; }
  }
  return top;
}
function decodeSub(bytes, force) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dec = (e, o, x) => new TextDecoder(e, o).decode(x || b);
  const done = (enc, sure, x) => { const text = dec(enc, undefined, x); return { text, enc, sure, broken: brokenIn(text) }; };
  if (b[0] === 0xFF && b[1] === 0xFE) return done('utf-16le', true);
  if (b[0] === 0xFE && b[1] === 0xFF) return done('utf-16be', true);
  if (force) return done(force, true, b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF ? b.subarray(3) : b);
  // UTF-16 without a BOM: every second byte of the numbers and timestamps is 0.
  let even = 0, odd = 0; const head = Math.min(b.length, 200);
  for (let i = 0; i < head; i++) if (b[i] === 0) { if (i % 2) odd++; else even++; }
  if (odd > head * 0.3 && !even) return done('utf-16le', true);
  if (even > head * 0.3 && !odd) return done('utf-16be', true);
  try { return { text: dec('utf-8', { fatal: true }), enc: 'utf-8', sure: true, broken: 0 }; } catch (e) { /* not clean UTF-8 */ }
  const s = subSample(b);
  // Mostly UTF-8 with a few damaged bytes (two files glued together, a cut line) is still UTF-8.
  const u = dec('utf-8', undefined, s), lost = (u.match(/\ufffd/g) || []).length, kept = (u.match(/[^\x00-\x7f\ufffd]/g) || []).length;
  if (kept > 4 * lost) return done('utf-8', false);
  const cache = {}, res = [];
  for (const L of SUB_LANGS) for (const enc of L.encs) {
    const c = cache[enc] ??= subStats(dec(enc, undefined, s));
    let good = 0, bad = 0, hit = 0;
    for (const [ch, n] of c.chars) if (L.abc.has(ch)) good += n; else if (!SUB_NEUTRAL.has(ch)) bad += n;
    for (const w of L.words) hit += c.words.get(w) || 0;
    // ISO-8859-15 has € where windows-1252 has ¤. Without a number next to it, it may just as well be a ¤ around a song line.
    if (enc === 'iso-8859-15') bad += (c.text.match(/(?<!\d\s?)€(?!\s?\d)/g) || []).length;
    bad += c.odd + (L.dense ? c.swaps : 0);
    const wrong = bad;
    // Greek, Cyrillic, Hebrew, Arabic and Thai lines are almost only special letters; a lone è is not Greek.
    if (L.dense && c.high < c.low * 0.5) bad += 9 + 9 * good;
    res.push({ enc, wrong, L, s: (good - 3 * bad) / (good + bad || 1) + 4 * hit / (c.total || 1) });
  }
  res.sort((x, y) => y.s - x.s || x.wrong - y.wrong);
  let best = res[0];
  // Same language in two encodings (windows-1253 / ISO-8859-7): they differ in one or two letters. The one that explains more wins.
  const twin = res.find((r) => r.L === best.L && r !== best);
  let twinClear = true;
  if (twin && cache[twin.enc].text !== cache[best.enc].text) {
    twinClear = twin.wrong !== best.wrong || best.s - twin.s > 0.15;
    if (twin.wrong < best.wrong) best = twin;
  }
  const next = res.find((r) => cache[r.enc].text !== cache[best.enc].text && !best.L.encs.includes(r.enc));
  // Chinese, Japanese, Korean and Thai are only suggested, never called certain.
  if (best.s < 0.9 || best.wrong || best.enc === 'windows-874') { const e = subAsian(s, dec); if (e) return done(e, false); }
  const r = done(best.enc, best.enc !== 'windows-874' && best.s > 0.5 && twinClear && (!next || best.s - next.s > 0.15));
  // A letter or two of Greek or Cyrillic prove nothing.
  const hits = [...cache[best.enc].chars].reduce((n, [ch, k]) => n + (best.L.abc.has(ch) ? k : 0), 0);
  if (r.broken || (best.L.dense && hits < 5)) r.sure = false;
  return r;
}
if (typeof module !== 'undefined') module.exports = { decodeSub, encName, brokenIn, SUB_CHOICES };
