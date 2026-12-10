// Product-Hunt-Start 09.12.2026: Besucher mit ?r=ph (Link im PH-Eintrag) oder von producthunt.com bekommen
// den Launch-Code PH20 schon in den Kauf-Link eingetragen (Gumroad /l/ofhrrc/PH20) und einen Hinweis.
// Nur im Gültigkeitsfenster des Codes (Freigabe A-758: 09.–16.12.2026), sonst bleibt alles wie es ist.
// Dieselben Fälle laufen gegen die Wurzel und gegen die kanonische Seite en/index.html.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const seiten = [
  ['index.html', readFileSync(new URL('../index.html', import.meta.url), 'utf8')],
  ['en/index.html', readFileSync(new URL('../en/index.html', import.meta.url), 'utf8')],
];

function ersterKauf(html) {
  const m = html.match(/id="get" href="([^"]+)"/);
  assert.ok(m, 'erster Kauf-Link fehlt');
  return m[1].replaceAll('&amp;', '&');
}

function skript(html) {
  const m = html.match(/<script id="phpromo">([\s\S]*?)<\/script>/);
  assert.ok(m, 'Skript phpromo fehlt');
  return m[1];
}

function lauf(html, kauf, { jetzt, search = '', referrer = '' }) {
  const zweit = kauf.includes('utm_content=')
    ? kauf.replace(/utm_content=[^&]+/, 'utm_content=studionote')
    : kauf + '&utm_content=studionote';
  const links = [{ href: kauf }, { href: zweit }];
  const hinweis = { hidden: true };
  const FakeDate = { now: () => jetzt, UTC: Date.UTC };
  const document = {
    referrer,
    querySelectorAll: (sel) => (sel === 'a[href^="https://volkster45.gumroad.com/l/ofhrrc?"]' ? links : []),
    getElementById: (id) => (id === 'phhint' ? hinweis : null),
  };
  vm.runInNewContext(skript(html), { Date: FakeDate, URL, URLSearchParams, location: { search }, document });
  return { links: links.map((l) => l.href), hinweis };
}

const START = Date.UTC(2026, 11, 9, 9, 0);

for (const [datei, html] of seiten) {
  const kauf = ersterKauf(html);

  test(`${datei}: PH-Besucher (?r=ph) am Starttag: Code im Kauf-Link, Hinweis sichtbar, Quelle producthunt`, () => {
    const { links, hinweis } = lauf(html, kauf, { jetzt: START, search: '?r=ph' });
    const inhalt = new URL(kauf).searchParams.get('utm_content');
    for (const l of links) {
      const u = new URL(l);
      assert.equal(u.pathname, '/l/ofhrrc/PH20');
      assert.equal(u.searchParams.get('utm_source'), 'producthunt');
    }
    assert.equal(new URL(links[1]).searchParams.get('utm_content'), 'studionote', 'übrige Marker bleiben');
    if (inhalt) assert.equal(new URL(links[0]).searchParams.get('utm_content'), inhalt, 'utm_content der Seite bleibt');
    assert.equal(hinweis.hidden, false);
  });

  test(`${datei}: Herkunft producthunt.com ohne Marker zählt auch`, () => {
    const { links, hinweis } = lauf(html, kauf, { jetzt: START, referrer: 'https://www.producthunt.com/posts/wordcaps-2' });
    assert.equal(new URL(links[0]).pathname, '/l/ofhrrc/PH20');
    assert.equal(hinweis.hidden, false);
  });

  test(`${datei}: Product Hunt hängt ?ref=producthunt an: zählt auch ohne ?r=ph und ohne Herkunfts-Kopfzeile`, () => {
    for (const search of ['?ref=producthunt', '?ref=ProductHunt', '?r=ph&ref=producthunt']) {
      const { links, hinweis } = lauf(html, kauf, { jetzt: START, search });
      assert.equal(new URL(links[0]).pathname, '/l/ofhrrc/PH20', search);
      assert.equal(hinweis.hidden, false, search);
    }
  });

  test(`${datei}: anderer ?ref-Wert bekommt den Code nicht`, () => {
    const { links, hinweis } = lauf(html, kauf, { jetzt: START, search: '?ref=itch-wc2' });
    assert.equal(links[0], kauf);
    assert.equal(hinweis.hidden, true);
  });

  test(`${datei}: vor dem Start und nach dem Ende: nichts ändern (Code wäre bei Gumroad inaktiv)`, () => {
    for (const jetzt of [Date.UTC(2026, 11, 9, 7, 59), Date.UTC(2026, 11, 16, 0, 0), Date.UTC(2026, 11, 20)]) {
      const { links, hinweis } = lauf(html, kauf, { jetzt, search: '?r=ph' });
      assert.equal(links[0], kauf);
      assert.equal(hinweis.hidden, true);
    }
  });

  test(`${datei}: normale Besucher und fremde Herkunft: nichts ändern`, () => {
    for (const fall of [{ search: '' }, { search: '?r=mail-self' }, { referrer: 'https://www.google.com/' }, { referrer: 'https://producthunt.com.evil.example/' }]) {
      const { links, hinweis } = lauf(html, kauf, { jetzt: START, ...fall });
      assert.equal(links[0], kauf, JSON.stringify(fall));
      assert.equal(hinweis.hidden, true);
    }
  });

  test(`${datei}: Hinweis steht versteckt direkt unter dem ersten Kauf-Knopf`, () => {
    const i = html.indexOf('<p class="phhint" id="phhint" hidden>');
    assert.ok(i > html.indexOf('id="get"'), 'Hinweis fehlt oder steht vor dem Kauf-Knopf');
    assert.ok(i < html.indexOf('<p class="mobilehint">'), 'Hinweis gehört vor den Handy-Hinweis');
    assert.match(html.slice(i, i + 300), /PH20/);
  });
}

test('en/index.html kopiert Hinweis und phpromo unverändert von der Wurzel', () => {
  const [, wurzel] = seiten[0];
  const [, en] = seiten[1];
  const block = (html, re) => {
    const m = html.match(re);
    assert.ok(m, re);
    return m[0];
  };
  assert.equal(
    block(en, /<p class="phhint" id="phhint" hidden>[\s\S]*?<\/p>/),
    block(wurzel, /<p class="phhint" id="phhint" hidden>[\s\S]*?<\/p>/),
  );
  assert.equal(
    block(en, /<script id="phpromo">[\s\S]*?<\/script>/),
    block(wurzel, /<script id="phpromo">[\s\S]*?<\/script>/),
  );
  const quelleStart = en.indexOf('<script id="quelle">');
  const nachQuelle = en.slice(en.indexOf('</script>', quelleStart) + '</script>'.length).trimStart();
  assert.ok(nachQuelle.startsWith('<script id="phpromo">'), 'phpromo steht direkt nach dem Referrer-Skript');
  assert.equal(new URL(ersterKauf(en)).searchParams.get('utm_content'), 'en');
});
