# AUFTRAG: Kauf-Button direkt unter der Überschrift des TikTok-Ratgebers

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

## Ziel

Wer `tiktok-auto-captions-on-pc.html` öffnet, sieht unter der Überschrift den bestehenden Kauf-Button „Get WordCaps 2 – $16.49 once“, bevor der lange Text über TikTok Studio beginnt. Die englische Startseite bleibt, wie sie nach dem Squash von #141 ist: H1 „Word by word subtitles.“ und derselbe Gumroad-Pfad.

## Warum das Käufe bringt

Die Startseite sagt in den ersten Zeilen, was WordCaps 2 macht, und hat den Kauf-Button. Dieser Ratgeber ist die Seite für die Suche „TikTok auto captions on PC“. Der Kauf-Button steht dort erst nach drei Abschnitten und einer Tabelle. Ein Fremder, der in fünf Sekunden entscheiden will, sieht zuerst nur den kostenlosen Weg.

## Quelle / Dateien

Stand: `main` nach dem Squash von #141, Commit `e3fe9087e30ea7bdafc6e79b64e4591661f4c802`.

- `tiktok-auto-captions-on-pc.html` Zeile 20–21. Die H1 und der erste Absatz stehen vor dem Absatz, der mit `What TikTok says` beginnt. Der Kauf-Button steht erst in `.wc2box`, ungefähr Zeile 37, mit diesem Ziel:

`https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=guide&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Fguide-tiktok-auto-captions-on-pc.bruecke.invalid`

Sichtbarer Text: `Get WordCaps 2 – $16.49 once`

- `tests/seo.test.mjs`: `pick`, `ROOT` und `node:test` sind schon da. Den neuen Test ans Ende der Datei setzen.
- `index.html` H1 und Lead nicht anfassen. Title bleibt `WordCaps 2 – Word by Word Subtitles, Offline on Windows`.

## Vorgehen

1. In `tiktok-auto-captions-on-pc.html` den ersten Absatz von dem folgenden `<p><b>What TikTok says` trennen, falls beide in einer Zeile stehen. Direkt nach dem ersten `</p>` diesen Block einsetzen, vor `What TikTok says`:

```html
<p class="cta-row"><a class="cta" href="https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=guide&amp;utm_campaign=bruecke&amp;referrer=https%3A%2F%2Fguide-tiktok-auto-captions-on-pc.bruecke.invalid">Get WordCaps 2 – $16.49 once</a></p>
```

2. Den späteren Button in `.wc2box` und den Trial-Link dort lassen. Keine zweite, neue URL erfinden.

3. Ans Ende von `tests/seo.test.mjs`:

```javascript
test('tiktok guide shows the buy button before the long note', () => {
  const html = readFileSync(path.join(ROOT, 'tiktok-auto-captions-on-pc.html'), 'utf8');
  const h1 = html.indexOf('</h1>');
  const early = html.slice(h1, h1 + 900);
  assert.match(early, /Get WordCaps 2 – \$16\.49 once/);
  assert.match(early, /href="https:\/\/volkster45\.gumroad\.com\/l\/ofhrrc/);
  assert.ok(early.includes('What TikTok says') && early.indexOf('Get WordCaps 2') < early.indexOf('What TikTok says'));
});
```

4. `node --test` ausführen. Erwartung: alle Tests bestanden, keiner fehlgeschlagen.

## Zwei Wege

1. Empfohlen und dieser Auftrag: denselben Kauf-Button unter die H1 setzen. Preis, Pfad und der spätere Button bleiben.
2. Nicht bauen: eine eigene Unterseite nur für „TikTok auto captions on PC“. Die Suche landet schon auf diesem Ratgeber. Eine zweite URL würde denselben Kauf verdoppeln, ohne die erste Ansicht zu ändern.
3. Alternative, nicht bauen: ein Dienst, bei dem ein Studio ein Reel schickt und ein fertig untertiteltes MP4 zurückbekommt. Das wäre ein neues Produkt für Studios, mit Frist und Preis, den es noch nicht gibt.

## Grenzen

- Nur `tiktok-auto-captions-on-pc.html` (ein Button direkt nach dem ersten Absatz) und der eine Test in `tests/seo.test.mjs`.
- Preis 16,49 US-Dollar, Gumroad-Pfad `https://volkster45.gumroad.com/l/ofhrrc` und der Trial-ZIP bleiben.
- `index.html`, `de/`, `es/` und die anderen Ratgeber nicht anfassen.
- Keine erfundenen Bewertungen, Kundenzahlen oder Zitate.
- Kein Merge, kein Deploy, keine Secrets, nicht auf `main` pushen.

## Erfolgskriterium

- Zwischen `</h1>` und `What TikTok says` steht der Link auf `https://volkster45.gumroad.com/l/ofhrrc` mit dem Text `Get WordCaps 2 – $16.49 once`.
- Der Button in `.wc2box` ist noch da.
- Die H1 von `index.html` enthält weiter `Word by word subtitles.`
- `node --test` ist grün.

## Testbefehl

```bash
node --test
```

Erwartung: keine fehlgeschlagenen Tests. Es gibt kein `npm run build`.
