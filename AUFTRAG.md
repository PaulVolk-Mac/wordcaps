# AUFTRAG: Foren-Seite mit Kauf-Button

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten. Quelle: `PLAN_90.md`, Abschnitt AUFTRAG 1 (Woche 8). Stand main `ccacdc3`.

## Ziel

Eine englische Seite `go/forum.html`, die Paul in Forenantworten verlinkt. Sie wiederholt nur Sätze, die schon auf der Startseite und auf `first-start.html` stehen, plus Kauf und Probe.

## Warum das Käufe bringt

Eine Forenantwort mit langem Text wird nicht gelesen. Eine kurze URL mit dem Preis 16,49 US-Dollar und dem Kauf-Button führt auf Gumroad `https://volkster45.gumroad.com/l/ofhrrc`. Das ist der Weg von PLAN_90 Woche 8, nachdem Woche 1 den Product-Hunt-Code auf `/en/` gelegt hat.

## Quelle / Dateien

- `index.html`: H1 „Word by word subtitles.“ und der Lead „WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.“
- `first-start.html` Zeile 40: „WordCaps 2 is not signed with a purchased code-signing certificate and is new, so SmartScreen may warn. That is an unknown-publisher note, not a virus finding.“
- `README.md`: Trial-ZIP `WordCaps2_1.2.0_portable.zip`, Probe der ersten 30 Sekunden, kein Wasserzeichen.
- Kopf wie `first-start.html`: `../style.css`, Logo-Zeile, der Home-Link zeigt auf `../`. Keine Navigation auf „vs CapCut“ oder FAQ. Kein FAQ-JSON von `first-start.html` (dort steht eine gemessene Laufzeit, die auf diese Seite nicht gehört).
- Neu: `go/forum.html`
- Neu: `tests/go-forum.test.mjs`
- `sitemap.xml` nur lesen, nicht ändern.

## Vorgehen

1. `go/forum.html` anlegen. Canonical `https://wordcaps.onkeljaulana.com/go/forum.html`. Sichtbarer Hauptinhalt exakt:

```html
<h1>Word by word subtitles.</h1>
<p>WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.</p>
<p>Free trial: the first 30 seconds of any video, no watermark.</p>
<p>WordCaps 2 is not signed with a purchased code-signing certificate and is new, so SmartScreen may warn. That is an unknown-publisher note, not a virus finding. <a href="../first-start.html">First start: unzip and SmartScreen</a></p>
<p><a href="https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.2.0/WordCaps2_1.2.0_portable.zip">Try free (first 30 sec of any video)</a></p>
<p><a href="https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=forum&amp;utm_campaign=bruecke">Get WordCaps 2 – $16.49 once</a></p>
```

2. Die Seite nicht in `sitemap.xml` eintragen und von keiner bestehenden Navigation aus verlinken.

3. `tests/go-forum.test.mjs` mit genau einem Test. Der Test liest `go/forum.html` und `sitemap.xml` und prüft: die H1 enthält `Word by word subtitles.`, der Kauf-Link enthält `volkster45.gumroad.com/l/ofhrrc`, der sichtbare Button-Text enthält `$16.49`, die Trial-URL enthält `WordCaps2_1.2.0_portable.zip`, und `sitemap.xml` enthält die Zeichenkette `go/forum.html` nicht.

4. `node --test` ausführen.

## Grenzen

Nur `go/forum.html` und `tests/go-forum.test.mjs`. Kein PH20, kein zweiter Preis, keine Bewertung, keine Zahl, die nicht schon in den genannten Dateien steht, kein Eintrag in `sitemap.xml`, kein Merge, kein Deploy, kein Push auf `main`. `PLAN_90.md` nicht anfassen.

## Erfolgskriterium

Ein neuer Test, und er ist grün. `node --test` zeigt keinen fehlgeschlagenen Test. Die Seite nennt den Preis einmal als `$16.49` und verlinkt Gumroad und die Trial-ZIP.

## Testbefehl

`node --test`

Kein `npm run build`. Kein `package.json`.

## Alternative

Ein Dienst, bei dem jemand ein Video schickt und ein MP4 mit eingebrannten Untertiteln plus SRT zurückbekommt. Das ist ein neues Angebot neben der App, Preis und Frist sind leer (PLAN_90, AUFTRAG 3, `go/dienst-entwurf.html`). Diesen Dienst legt dieser Auftrag nicht an.
