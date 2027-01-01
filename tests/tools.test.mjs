// node --test
// Checks tools/tools.json against the pages that really exist, the generated
// regions, and every internal link of the site (no dead links, no link to a
// tool that is not live).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { ROOT, MARK, loadData, liveTools, plan, renderList, renderRelated, putRegion, esc, faqItems, renderFaq } from '../scripts/build-tools.mjs';

const data = loadData();
const live = liveTools(data);
const SITE = 'https://wordcaps.onkeljaulana.com/';
const read = (...p) => readFileSync(join(ROOT, ...p), 'utf8');

function htmlFiles(dir = ROOT) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...htmlFiles(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

/** Local file a link points to, or null for external / in-page / data links. */
function target(file, href) {
  let h = href.trim().replace(/&amp;/g, '&');
  if (h.startsWith(SITE)) h = '/' + h.slice(SITE.length);
  else if (/^[a-z][a-z0-9+.-]*:/i.test(h) || h.startsWith('//') || h.startsWith('#')) return null;
  h = h.split('#')[0].split('?')[0];
  if (h === '') return null;
  let p = h.startsWith('/') ? join(ROOT, h) : join(dirname(file), h);
  if (h.endsWith('/') || (existsSync(p) && statSync(p).isDirectory())) p = join(p, 'index.html');
  return p;
}

const links = (html) => [...html.matchAll(/\s(?:href|src|poster)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => m[1] ?? m[2]);
const stripCode = (html) => html.replace(/<script\b(?![^>]*\bsrc=)[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');

test('tools.json: every live tool has a page, every tool page is in tools.json', () => {
  const dirs = readdirSync(join(ROOT, 'tools'), { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(ROOT, 'tools', e.name, 'index.html')))
    .map((e) => e.name)
    .sort();
  assert.deepEqual(live.map((t) => t.slug).sort(), dirs);
});

test('tools.json: fields, categories and related tools are valid', () => {
  const cats = data.categories.map((c) => c.id);
  const slugs = live.map((t) => t.slug);
  assert.equal(new Set(data.tools.map((t) => t.slug)).size, data.tools.length, 'slugs are unique');
  for (const t of data.tools) {
    for (const k of ['slug', 'status', 'name', 'desc', 'tagline', 'icon']) assert.ok(t[k], `${t.slug}: ${k}`);
    assert.ok(t.categories.length >= 1 && t.categories.every((c) => cats.includes(c)), `${t.slug}: categories`);
    assert.ok(t.tagline.length <= 60, `${t.slug}: tagline max 60 characters`);
  }
  for (const t of live) {
    assert.equal(t.related.length, 3, `${t.slug}: exactly 3 related tools`);
    assert.equal(new Set(t.related).size, 3, `${t.slug}: related tools are distinct`);
    assert.ok(!t.related.includes(t.slug), `${t.slug}: does not link to itself`);
    for (const r of t.related) assert.ok(slugs.includes(r), `${t.slug}: related "${r}" is live`);
  }
  for (const c of cats) assert.ok(live.some((t) => t.categories.includes(c)), `category "${c}" has a live tool`);
  for (const s of slugs) assert.ok(live.some((t) => t.related.includes(s)), `"${s}" is linked from another tool`);
});

test('generated regions are up to date (node scripts/build-tools.mjs)', () => {
  const stale = plan().filter((p) => p.current !== p.next).map((p) => relative(ROOT, p.file));
  assert.deepEqual(stale, []);
});

test('overview: one static link per live tool, filter data matches tools.json', () => {
  const html = read('tools', 'index.html');
  const items = [...html.matchAll(/<li data-cats="([^"]*)" data-search="([^"]*)"><a class="tool" href="([^"]*)"/g)];
  assert.deepEqual(items.map((m) => m[3]), live.map((t) => `${t.slug}/`));
  items.forEach((m, i) => {
    assert.equal(m[1], live[i].categories.join(' '));
    assert.ok(m[2].includes(esc(live[i].name.toLowerCase())), 'search text contains the name');
  });
  const chips = [...html.matchAll(/<button type="button" data-cat="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(chips, ['all', ...data.categories.map((c) => c.id)]);
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(ld.itemListElement.map((e) => e.url), live.map((t) => `${data.base}${t.slug}/`));
  assert.match(html, /<label class="sr" for="tq">/);
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  for (const sel of ['.sr{', '#tq{', '.chips button{', '.chips button[aria-pressed=true]{', 'ul.tools li[hidden]{display:none}', '.empty{'])
    assert.ok(css.replace(/,\.empty button/g, '').includes(sel) || css.includes(sel), `styles for ${sel} are present`);
});

test('overview: filter script finds the right tools and never rewrites the address', () => {
  const html = read('tools', 'index.html');
  const src = html.match(/<script data-tools-filter>([\s\S]*?)<\/script>/)[1];
  assert.doesNotMatch(src, /history\.|location\.(href|assign|replace)\s*[=(]/, 'visitor counter must not count twice');
  // Minimal DOM stand-in: enough to run the real script from the page.
  const el = (o = {}) => ({ hidden: false, dataset: {}, attrs: {}, on: {}, value: '', textContent: '',
    setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.on[k] = f; }, focus() {}, ...o });
  const items = [...html.matchAll(/<li data-cats="([^"]*)" data-search="([^"]*)"><a class="tool" href="([^"]*)\/"/g)]
    .map((m) => el({ dataset: { cats: m[1], search: m[2].replace(/&amp;/g, '&') }, slug: m[3] }));
  const chips = ['all', ...data.categories.map((c) => c.id)].map((c) => el({ dataset: { cat: c } }));
  const bar = el({ hidden: true, querySelectorAll: () => chips });
  const ids = { tfilter: bar, tq: el(), tstat: el(), tempty: el({ hidden: true }), tclear: el() };
  const boot = (search) => {
    ids.tq.value = '';
    new Function('document', 'location', src)(
      { getElementById: (id) => ids[id], querySelectorAll: () => items }, { search });
  };
  const shown = () => items.filter((i) => !i.hidden).map((i) => i.slug);
  const type = (v) => { ids.tq.value = v; ids.tq.on.input(); };
  const chip = (c) => chips.find((b) => b.dataset.cat === c).on.click();

  boot('');
  assert.equal(bar.hidden, false, 'filter bar appears once the script runs');
  assert.equal(shown().length, live.length);
  for (const c of data.categories)
    { chip(c.id); assert.deepEqual(shown(), live.filter((t) => t.categories.includes(c.id)).map((t) => t.slug), c.id); }
  chip('all');
  type('srt'); assert.deepEqual(shown(), ['subtitle-converter', 'srt-to-utf-8', 'srt-word-splitter']);
  type('question marks'); assert.deepEqual(shown(), ['srt-to-utf-8']);
  type('  SLEEP   timer '); assert.deepEqual(shown(), ['noise-machine']);
  type('tabata'); assert.deepEqual(shown(), ['hiit-timer']);
  type('nightcore'); chip('video');
  assert.deepEqual(shown(), []); assert.equal(ids.tempty.hidden, false); assert.equal(ids.tstat.textContent, `0 of ${live.length} tools`);
  ids.tclear.on.click();
  assert.equal(shown().length, live.length); assert.equal(ids.tempty.hidden, true);
  assert.equal(chips[0].attrs['aria-pressed'], 'true');
  boot('?cat=audio&q=reverb'); assert.deepEqual(shown(), ['slowed-reverb']);
  boot('?cat=nonsense'); assert.equal(shown().length, live.length);
});

test('tool pages: block with exactly the 3 related tools, between </main> and <footer>', () => {
  for (const t of live) {
    const html = read('tools', t.slug, 'index.html').replace(/\r\n/g, '\n');
    const a = html.indexOf('<!-- related-tools:start');
    const b = html.indexOf(MARK.related[1]);
    assert.ok(a > html.indexOf('</main>') && b > a && b < html.indexOf('<footer'), `${t.slug}: position`);
    const hrefs = [...html.slice(a, b).matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(hrefs, [...t.related.map((r) => `../${r}/`), ...(t.guides || []).map((g) => `../../${g.file}`), '../'], t.slug);
    assert.equal(html.split('<!-- related-tools:start').length, 2, `${t.slug}: block exists once`);
  }
});

test('build helpers: escaping, idempotent regions, unknown related tool fails', () => {
  assert.equal(esc('A & B <"x">'), 'A &amp; B &lt;&quot;x&quot;&gt;');
  assert.ok(renderList(data).includes('HIIT &amp; Tabata Timer'));
  const once = putRegion('<main></main>\n<footer>x</footer>', MARK.related, 'BODY', '<footer');
  assert.equal(putRegion(once, MARK.related, 'BODY', '<footer'), once);
  assert.ok(once.indexOf('BODY') < once.indexOf('<footer'));
  assert.throws(() => renderRelated(data, { slug: 'x', related: ['no-such-tool'] }), /missing or not live/);
  assert.throws(() => renderRelated(data, { slug: 'x', related: [], guides: [{ file: 'no-such-guide.html', title: 'x' }] }), /does not exist/);
  assert.throws(() => renderRelated(data, { slug: 'x', related: [], guides: [{ file: '../index.html', title: 'x' }] }), /does not exist/);
});

test('caption tools link their step-by-step guides; tools without guides stay unchanged', () => {
  for (const t of liveTools(data)) {
    const html = read('tools', t.slug, 'index.html');
    const links = [...html.matchAll(/<li><a href="\.\.\/\.\.\/([a-z0-9-]+\.html)">/g)].map((m) => m[1]);
    assert.deepEqual(links, (t.guides || []).map((g) => g.file), `${t.slug}: guide links`);
    for (const f of links) assert.ok(existsSync(join(ROOT, f)), `${t.slug}: ${f} missing`);
    assert.equal(html.includes('Step-by-step guides'), links.length > 0, `${t.slug}: guide heading`);
  }
  assert.ok(liveTools(data).find((t) => t.slug === 'subtitle-converter').guides.length >= 2);
  assert.ok(liveTools(data).find((t) => t.slug === 'safe-zone-checker').guides.length >= 2);
});

test('link checker: no dead internal links, tool links only to live tools', () => {
  const liveDirs = new Set(live.map((t) => join(ROOT, 'tools', t.slug, 'index.html')));
  const dead = [];
  let checked = 0;
  for (const file of htmlFiles()) {
    for (const href of links(stripCode(readFileSync(file, 'utf8')))) {
      const p = target(file, href);
      if (!p) continue;
      checked++;
      const rel = relative(ROOT, p).split(sep);
      if (!existsSync(p)) dead.push(`${relative(ROOT, file)} -> ${href}`);
      else if (rel[0] === 'tools' && rel.length === 3 && rel[2] === 'index.html' && !liveDirs.has(p))
        dead.push(`${relative(ROOT, file)} -> ${href} (tool is not live)`);
    }
  }
  assert.ok(checked > 100, `only ${checked} links checked`);
  assert.deepEqual(dead, []);
});

test('tool pages: theme switcher is in the HTML header, not injected later (CLS, A-217)', () => {
  for (const t of live) {
    const html = read('tools', t.slug, 'index.html');
    const head = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
    assert.match(head, /<div class="theme" role="group" aria-label="Appearance">/, `${t.slug}: static .theme missing in <header>`);
    for (const m of ['auto', 'light', 'dark']) assert.ok(head.includes(`data-t="${m}"`), `${t.slug}: button ${m} missing`);
    assert.equal((html.match(/class="theme"/g) || []).length, 1, `${t.slug}: exactly one .theme`);
    assert.ok(html.includes('var g=h.querySelector(".theme");if(!g)'), `${t.slug}: script must reuse the static switcher`);
  }
});

test('safe zone checker: platform tabs are in the HTML from the start (CLS, A-217)', () => {
  const html = read('tools', 'safe-zone-checker', 'index.html');
  const m = html.match(/<div class="seg" id="tabs"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(m, 'tabs container missing');
  for (const p of ['tiktok', 'reels', 'shorts', 'combined']) assert.ok(m[1].includes(`data-p="${p}"`), `tab ${p} missing`);
  assert.match(m[1], /data-p="combined" role="radio" aria-checked="true" class="on"/, 'default tab must match cur=combined');
});

test('tool pages: FAQPage JSON-LD in <head> matches the visible FAQ word for word (A-256)', () => {
  let pages = 0;
  for (const t of live) {
    const html = read('tools', t.slug, 'index.html');
    const items = faqItems(html);
    const m = html.match(/<!-- faq-ld:start[^>]*-->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (items.length < 2) { assert.equal(m, null, `${t.slug}: FAQ JSON-LD without visible FAQ`); continue; }
    assert.ok(m, `${t.slug}: visible FAQ but no FAQPage JSON-LD`);
    assert.ok(html.indexOf('faq-ld:start') < html.indexOf('</head>'), `${t.slug}: FAQ JSON-LD not in <head>`);
    const ld = JSON.parse(m[1]);
    assert.equal(ld['@type'], 'FAQPage');
    assert.deepEqual(ld.mainEntity.map((e) => [e.name, e.acceptedAnswer.text]), items.map((i) => [i.q, i.a]));
    pages++;
  }
  assert.ok(pages >= 4, `only ${pages} tool pages with FAQ JSON-LD`);
});

test('build helpers: FAQ skips UI panels and non-questions, decodes entities, never closes the script', () => {
  const html = '<details class="sync"><summary>Fix drift?</summary><p>ui</p></details>' +
    '<details><summary>Good to know</summary><p>x</p></details>' +
    '<details><summary>A &amp; B?</summary><p>Use <b>&lt;/script&gt;</b> safely.</p></details>' +
    '<details><summary>Two?</summary><p>Yes.</p></details>';
  assert.deepEqual(faqItems(html), [{ q: 'A & B?', a: 'Use </script> safely.' }, { q: 'Two?', a: 'Yes.' }]);
  const out = renderFaq(html);
  assert.ok(!out.slice(0, -'</script>'.length).includes('</'), 'answer text must not close the script tag');
  assert.equal(renderFaq('<details><summary>Only one?</summary><p>a</p></details>'), null);
});

test('workout plan generator: engine.js loads in <head>, plan renders before first paint (CLS 0.26 -> 0, A-217)', () => {
  const html = read('tools', 'workout-plan-generator', 'index.html');
  const headEnd = html.indexOf('</head>');
  const tag = '<script src="engine.js"></script>';
  assert.ok(html.indexOf(tag) > 0 && html.indexOf(tag) < headEnd, 'engine.js must be a blocking script in <head>');
  assert.equal(html.split(tag).length - 1, 1, 'engine.js loaded exactly once');
  assert.ok(html.indexOf('cfg=load();save();render();') > headEnd, 'render() still runs in <body>');
});

test('karaoke-style-captions: demo video + screenshot reserve their size (CLS 0.219 -> <0.1, A-217)', () => {
  const html = read('karaoke-style-captions.html');
  assert.match(html, /<video src="demo_wc2_vorher_nachher\.mp4"[^>]*width="270" height="480"/);
  for (const f of ['demo_wc2_vorher_nachher.mp4', 'demo_wc2_vorher_nachher.jpg', 'img/wc2_looks_120.jpg']) assert.ok(existsSync(new URL('../' + f, import.meta.url)), f + ' fehlt');
  assert.match(html, /<img class="wide" src="img\/wc2_looks_120\.jpg" width="1270" height="760"/);
  const css = read('style.css');
  assert.match(css, /\.demo video\{[^}]*aspect-ratio:9\/16/);
  assert.match(css, /img\.wide\{[^}]*height:auto/, 'width/height attributes must not stretch the image');
});

// Lighthouse 19.11.: --dim #8f8f98 had 4.03:1 on the dark tile (#3a2f2b) and 4.41:1 on #2b2b2b (WCAG AA needs 4.5:1).
function lum(hex) {
  const c = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('a11y: dark --dim text reaches 4.5:1 on every dark surface of every tool page', () => {
  const pages = ['tools/index.html', ...readdirSync(join(ROOT, 'tools'), { withFileTypes: true })
    .filter(e => e.isDirectory() && existsSync(join(ROOT, 'tools', e.name, 'index.html')))
    .map(e => `tools/${e.name}/index.html`)];
  for (const p of pages) {
    const dims = [...read(p).matchAll(/color-scheme:dark;[^}]*?--dim:#([0-9a-fA-F]{6})/g)].map(m => m[1]);
    for (const d of dims) for (const bg of ['3a2f2b', '2b2b2b', '262626', '1c1c1c'])
      assert.ok(ratio(d, bg) >= 4.5, `${p}: --dim #${d} on #${bg} = ${ratio(d, bg).toFixed(2)}:1`);
  }
});

test('a11y: light --dim / --ok text reaches 4.5:1 on light tinted surfaces (axe live 20.11., A-256)', () => {
  const pages = ['tools/index.html', ...readdirSync(join(ROOT, 'tools'), { withFileTypes: true })
    .filter(e => e.isDirectory() && existsSync(join(ROOT, 'tools', e.name, 'index.html')))
    .map(e => `tools/${e.name}/index.html`)];
  for (const p of pages) {
    for (const m of read(p).matchAll(/color-scheme:light;[^}]*?--dim:#([0-9a-fA-F]{6})/g))
      for (const bg of ['fcf0eb', 'f4f4f5', 'fafafa'])
        assert.ok(ratio(m[1], bg) >= 4.5, `${p}: light --dim #${m[1]} on #${bg} = ${ratio(m[1], bg).toFixed(2)}:1`);
    for (const m of read(p).matchAll(/color-scheme:light;[^}]*?--ok:#([0-9a-fA-F]{6})/g))
      assert.ok(ratio(m[1], 'e8f0eb') >= 4.5, `${p}: light --ok #${m[1]} on #e8f0eb = ${ratio(m[1], 'e8f0eb').toFixed(2)}:1`);
  }
});

test('a11y: safe zone checker – every button with aria-checked has role="radio"', () => {
  const html = read('tools', 'safe-zone-checker', 'index.html');
  for (const m of html.matchAll(/<button\b[^>]*aria-checked[^>]*>/g))
    assert.match(m[0], /role="radio"/, m[0]);
});

test('home page links the tools overview and every live tool (crawl path for search engines)', () => {
  const html = stripCode(read('index.html'));
  const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.ok(hrefs.includes('tools/'), 'home links tools/');
  for (const t of live) assert.ok(hrefs.includes(`tools/${t.slug}/`), `home links tools/${t.slug}/`);
});

// A-633: the Gumroad connector only reports `referrer`; a bare ?ref= is invisible to the measurement.
const tracked = (product, slug) => `https://volkster45.gumroad.com/l/${product}?utm_source=tool_${slug}&amp;utm_medium=box`
  + `&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Ftool-${slug}-box.bruecke.invalid`;

// A-217 (20.11.): every free tool with a matching paid product shows one plain link to it
// (buyer path from tool traffic; before this only the plan generator had one).
const BUY = {
  'hiit-timer': tracked('ogtgbq', 'hiit-timer'),
  'noise-machine': 'https://jaulana.itch.io/sleep-ambience-loops',
};
test('tool pages: buy link to the matching paid product, inside <main>, opens normally (A-217)', () => {
  for (const [slug, url] of Object.entries(BUY)) {
    const html = read('tools', slug, 'index.html');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const hits = main.split(`href="${url}"`).length - 1;
    assert.equal(hits, 1, `${slug}: expected exactly one link to ${url} inside <main>`);
    const tag = main.slice(main.lastIndexOf('<a ', main.indexOf(`href="${url}"`)), main.indexOf('>', main.indexOf(`href="${url}"`)) + 1);
    assert.match(tag, /rel="noopener"/, `${slug}: buy link needs rel="noopener"`);
    assert.doesNotMatch(tag, /target=/, `${slug}: no new tab`);
    assert.match(html, /\.buy\{/, `${slug}: .buy style missing`);
  }
});

// A-332 (20.11.): buyer path audit. (1) Every guide that sends readers to the itch.io shop
// also offers the second shop (Gumroad) – shift-subtitle-timing.html had itch only.
// (2) The tools overview names the two paid products that match its fitness and audio tools.
test('guides: a page that links the itch.io shop also links the Gumroad shop (A-332)', () => {
  const ITCH = 'href="https://jaulana.itch.io/wordcaps';
  const GUM = 'href="https://volkster45.gumroad.com/l/ofhrrc';
  const guides = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
  let checked = 0;
  for (const f of guides) {
    const html = read(f);
    if (!html.includes(ITCH)) continue;
    checked++;
    assert.ok(html.includes(GUM), `${f}: links itch.io but not Gumroad`);
  }
  assert.ok(checked >= 18, `expected at least 18 pages with a shop link, got ${checked}`);
});

test('tools overview: one link each to the two paid products, inside <main> (A-332)', () => {
  const html = read('tools', 'index.html');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  for (const url of [tracked('ogtgbq', 'overview'), 'https://jaulana.itch.io/sleep-ambience-loops']) {
    const hits = main.split(`href="${url}"`).length - 1;
    assert.equal(hits, 1, `tools overview: expected exactly one link to ${url}`);
    const at = main.indexOf(`href="${url}"`);
    const tag = main.slice(main.lastIndexOf('<a ', at), main.indexOf('>', at) + 1);
    assert.match(tag, /rel="noopener"/, `${url}: needs rel="noopener"`);
    assert.doesNotMatch(tag, /target=/, `${url}: no new tab`);
  }
});

// A-506 (28.11., Paul R-2974): the slowed maker links WordCaps 2 directly; the plan generator has a share image.
// 05.12.: the two caption tools no longer sell the Caption Style Pack (7 days, ~150 visits, 0 box clicks;
// visitors come for something free). Their box offers the free WordCaps 2 trial, pinned to its release tag.
const TRIAL_ZIP = 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip';
const BUY_A506 = {
  'subtitle-converter': TRIAL_ZIP,
  'safe-zone-checker': TRIAL_ZIP,
  'srt-to-utf-8': TRIAL_ZIP,
  'srt-word-splitter': TRIAL_ZIP, // 05.12.: trial first, the tracked WordCaps 2 link stays next to it
  'slowed-reverb': tracked('ofhrrc', 'slowed-reverb'),
};
test('tool pages: A-506 shop link inside <main>, once, opens normally', () => {
  for (const [slug, url] of Object.entries(BUY_A506)) {
    const html = read('tools', slug, 'index.html');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.equal(main.split(`href="${url}"`).length - 1, 1, `${slug}: expected exactly one link to ${url} inside <main>`);
    const at = main.indexOf(`href="${url}"`);
    const tag = main.slice(main.lastIndexOf('<a ', at), main.indexOf('>', at) + 1);
    assert.match(tag, /rel="noopener"/, `${slug}: buy link needs rel="noopener"`);
    assert.doesNotMatch(tag, /target=/, `${slug}: no new tab`);
    if (slug !== 'slowed-reverb') assert.match(html, /\.buy\{/, `${slug}: .buy style missing`); // slowed: button in the existing banner
  }
});

// A-585 (29.11.): the protein calculator and the teleprompter get a product box below the tool.
// The Pomodoro page stays without one - no product fits it (Paul 29.11.).
// utm_source=tool_<slug>; the Gumroad connector only reports `referrer`, so Gumroad links carry both (A-519).
const BUY_A585 = {
  'protein-cost-calculator': 'https://volkster45.gumroad.com/l/ogtgbq',
  'teleprompter': 'https://volkster45.gumroad.com/l/ofhrrc',
  'caption-designer': 'https://volkster45.gumroad.com/l/ofhrrc',
};
test('tool pages: A-585 product box below the tool, tracked per tool, one per page', () => {
  for (const [slug, product] of Object.entries(BUY_A585)) {
    const html = read('tools', slug, 'index.html');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    assert.equal(main.split('<div class="buy">').length - 1, 1, `${slug}: expected exactly one product box`);
    const at = main.indexOf('<div class="buy">');
    assert.ok(at > main.lastIndexOf('</section>'), `${slug}: box must come after the tool`);
    assert.ok(at < main.indexOf('<details'), `${slug}: box must come before the explanations`);
    const box = main.slice(at, main.indexOf('</div>', at));
    const links = [...box.matchAll(/<a ([^>]*)>/g)].map((m) => m[1]);
    // 05.12.: the teleprompter box offers the free WordCaps 2 trial first (pinned release link), then the product link.
    const trial = slug === 'teleprompter' || slug === 'caption-designer' ? 1 : 0;
    assert.equal(links.length, 1 + trial, `${slug}: exactly one product link in the box` + (trial ? ' plus the trial link' : ''));
    if (trial) assert.match(links[0], /href="https:\/\/github\.com\/PaulVolk-Mac\/wordcaps\/releases\/download\/wc2-trial-v1\.4\.1\/WordCaps2_1\.4\.1_portable\.zip" rel="noopener"/, `${slug}: trial link first`);
    const buy = links[trial];
    assert.match(buy, /rel="noopener"/, `${slug}: needs rel="noopener"`);
    assert.doesNotMatch(buy, /target=/, `${slug}: no new tab`);
    const url = new URL(buy.match(/href="([^"]*)"/)[1].replaceAll('&amp;', '&'));
    assert.equal(url.origin + url.pathname, product, `${slug}: wrong product`);
    assert.equal(url.searchParams.get('utm_source'), `tool_${slug}`);
    if (url.hostname.endsWith('gumroad.com')) {
      assert.equal(url.searchParams.get('utm_medium'), 'box');
      assert.equal(url.searchParams.get('utm_campaign'), 'bruecke');
      assert.equal(url.searchParams.get('referrer'), `https://tool-${slug}-box.bruecke.invalid`);
    }
    assert.match(html, /\.buy\{/, `${slug}: .buy style missing`);
    if (slug === 'teleprompter' || slug === 'caption-designer') {
      assert.match(html, /gumroad\.com\/l\/ofhrrc/, `${slug}: WordCaps 2 buy link missing`);
    } else {
      assert.doesNotMatch(html, /gumroad\.com\/l\/ofhrrc/, `${slug}: unexpected WordCaps 2 link`);
    }
  }
});

test('pomodoro page: no product box and no shop link (Paul 29.11.)', () => {
  const html = read('tools', 'pomodoro-noise', 'index.html');
  assert.doesNotMatch(html, /class="buy"|gumroad\.com\/l\/|itch\.io\/sleep-ambience-loops/);
});

test('plan generator: og:image is a 1200x630 JPEG that exists, large twitter card (A-506)', () => {
  const html = read('tools', 'workout-plan-generator', 'index.html');
  assert.ok(html.includes('<meta property="og:image" content="https://wordcaps.onkeljaulana.com/tools/workout-plan-generator/og.jpg">'), 'og:image tag');
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), 'twitter card');
  const buf = readFileSync(join(ROOT, 'tools', 'workout-plan-generator', 'og.jpg'));
  let i = 2, size = null;
  while (i < buf.length - 9) {
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xc3) { size = [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)]; break; }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  assert.deepEqual(size, [1200, 630]);
});

test('every Gumroad link on a tool page is measurable per page (A-633)', () => {
  const pages = [['overview', ['tools', 'index.html']], ...readdirSync(join(ROOT, 'tools'), { withFileTypes: true })
    .filter((d) => d.isDirectory()).map((d) => [d.name, ['tools', d.name, 'index.html']])];
  const found = [];
  for (const [slug, path] of pages) {
    for (const m of read(...path).matchAll(/href="(https:\/\/volkster45\.gumroad\.com\/l\/[^"]*)"/g)) {
      const url = new URL(m[1].replaceAll('&amp;', '&'));
      assert.equal(url.searchParams.get('referrer'), `https://tool-${slug}-box.bruecke.invalid`, `${slug}: link without referrer tag`);
      assert.equal(url.searchParams.get('utm_source'), `tool_${slug}`, slug);
      assert.equal(url.searchParams.get('utm_medium'), 'box', slug);
      assert.equal(url.searchParams.get('utm_campaign'), 'bruecke', slug);
      found.push(slug);
    }
  }
  assert.deepEqual(found.sort(), ['caption-designer', 'hiit-timer', 'overview', 'protein-cost-calculator',
    'safe-zone-checker', 'slowed-reverb', 'srt-to-utf-8', 'srt-word-splitter', 'subtitle-converter', 'teleprompter', 'workout-plan-generator']);
});

// 05.12.: teleprompter visitors record videos and come for something free, so the box offers the free version first
// (same order as the SRT Word Splitter), then the measurable WordCaps 2 link.
test('teleprompter box: free version first, then one measurable WordCaps 2 link', async () => {
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../tools/teleprompter/index.html', import.meta.url), 'utf8');
  const box = (page.match(/<div class="buy">[\s\S]*?<\/div>/) || [''])[0];
  const links = box.match(/<a [^>]*>/g) || [];
  assert.equal(links.length, 2);
  assert.equal(links[0].match(/href="([^"]*)"/)[1], 'https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip');
  assert.match(links[1], /gumroad\.com\/l\/ofhrrc\?utm_source=tool_teleprompter&amp;utm_medium=box/);
  assert.match(box, /Free version: the full video with a small “made with WordCaps” in the picture, no account\./);
  assert.match(box, /Get the free version \(Windows, ZIP, 517 MB\)/);
});
