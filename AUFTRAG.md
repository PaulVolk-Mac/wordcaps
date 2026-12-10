# AUFTRAG: Suchphrase im sichtbaren Hero der englischen Startseite

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

## Ziel

Ein Fremder, der nach „word by word subtitles“ kommt, liest diese Wörter in den ersten fünf Sekunden auf der englischen Startseite und sieht daneben den bestehenden Kauf-Button. Title und Description sagen das nach #140 schon. Die sichtbare Überschrift sagt es noch nicht.

## Warum das Käufe bringt

Die Suche und der Seitentitel versprechen „Word by Word Subtitles“. Die erste Überschrift sagt „Word-by-word auto captions.“ Wer die Wörter aus seiner Suche nicht sofort wiederfindet, bleibt nicht bis zum Kauf. Der Button und der Preis 16,49 US-Dollar sind schon da. Dieser Auftrag rückt nur die Suchphrase in die Überschrift und den Lead.

## Quelle / Dateien

Stand: `main` nach dem Squash von #140, Commit `a1d2e1ad08711b7939358a937e6eaff5bc44bb6f`.

- `index.html` Zeile 52, die `<h1>` im Hero:
  `Word-by-word auto captions.<br><em>Offline on Windows.</em> No subscription.`
- `index.html` Zeile 53, `<p class="lead">`:
  `WordCaps 2 is a Windows app that adds word-by-word auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.`
- `tests/seo.test.mjs` ab Zeile 139. `LEAD_TERMS['index.html'].text` ist leer. Das Feld `text` prüft FAQ-`<summary>` und JSON-LD-Fragnamen, nicht den Hero. Die Phrase gehört nicht in dieses Array.

Title (Zeile 4) und Description (Zeile 5) bleiben:

- Title: `WordCaps 2 – Word by Word Subtitles, Offline on Windows` (55 Zeichen, Grenze 15–70)
- Description beginnt mit `Word by word subtitles:` und bleibt zwischen 70 und 170 Zeichen

Kauf-Button, nicht anfassen:

`https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=seite&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Fwordcaps-seite.bruecke.invalid`

Sichtbarer Text des Buttons: `Get WordCaps 2 – $16.49 once`

## Vorgehen

1. In `index.html` die H1 auf diesen Text setzen, die zweite Zeile behalten:

```html
<h1>Word by word subtitles.<br><em>Offline on Windows.</em> No subscription.</h1>
```

2. Den Lead auf diesen Text setzen:

```html
<p class="lead">WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.</p>
```

3. In `tests/seo.test.mjs` direkt nach der `LEAD_TERMS`-Schleife diesen Test ergänzen. `pick` und `ROOT` gibt es in derselben Datei schon.

```javascript
test('index.html hero shows word by word subtitles and the buy button', () => {
  const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const h1 = pick(html, /<h1>([\s\S]*?)<\/h1>/i).toLowerCase();
  const lead = pick(html, /<p class="lead">([\s\S]*?)<\/p>/i).toLowerCase();
  assert.ok(`${h1}\n${lead}`.includes('word by word subtitles'), 'hero');
  assert.match(html, /href="https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc/);
  assert.match(html, /Get WordCaps 2 – \$16\.49 once/);
});
```

4. `node --test` ausführen. Erwartung: alle Tests bestanden, keiner fehlgeschlagen.

## Grenzen

- Nur `index.html` (H1 und Lead) und der eine neue Test in `tests/seo.test.mjs`.
- Title, Description, Open Graph, `de/`, `es/`, Preis, Gumroad-Pfad und Trial-Link bleiben.
- Keine erfundenen Bewertungen, Kundenzahlen oder Zitate.
- Kein Merge, kein Deploy, keine Secrets.
- Die alte Überschrift „Word-by-word auto captions“ darf im restlichen Seitentext stehen. Sie muss aus H1 und Lead weg, damit die Suchphrase dort die erste Aussage ist.

## Erfolgskriterium

- Die H1 enthält `Word by word subtitles.` und weiter `Offline on Windows.`
- Der Lead enthält `word by word subtitles`.
- Der Kauf-Button zeigt weiter auf `https://volkster45.gumroad.com/l/ofhrrc` und nennt `$16.49`.
- `node --test` ist grün.
- Title bleibt 55 Zeichen und enthält `Word by Word Subtitles`.

## Testbefehl

```bash
node --test
```

Erwartung: keine fehlgeschlagenen Tests. Es gibt kein `npm run build`.
