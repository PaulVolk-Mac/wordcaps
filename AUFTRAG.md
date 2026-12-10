Kundenproblem: „I brought in local captions as a .srt file and put them on my timeline. I wanted to use a text template, but none of them work. They either make the captions disappear entirely, or the animations that should highlight a specific word as it's spoken and leave the rest white just turn the whole body of text to the highlighted color. […] I don't want to use the auto generate transcript feature.“ https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/
Geldzahl: Besucher von https://wordcaps.onkeljaulana.com/en/ bis 24.12.2026

# AUFTRAG: Besucherzählung auf den Kaufseiten

Auftrag, keine Umsetzung in dieser Datei. Quelle: `PLAN_90.md` im offenen PR https://github.com/PaulVolk-Mac/wordcaps/pull/162, Abschnitt AUFTRAG 0. Stand main `a129193` (Kauf-Button aus #160).

PLAN_90: #160 erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/160

## Warum das Käufe bringt

Die kanonische Kaufseite ist `https://wordcaps.onkeljaulana.com/en/`. Product Hunt zeigt auf `/en/?r=ph`. `en/index.html`, `de/index.html` und `es/index.html` haben auf main `a129193` kein Cloudflare-Beacon. `index.html` und `impressum.html` haben es schon, cookielos, und das Impressum sagt das. Ohne Zählung auf `/en/` bleibt die belegte Gesamtzahl 10 Besucher eine Zahl ohne Messstelle. Ein Klick zum Shop `ofhrrc` ist dann nicht einer Seite zuordenbar. Keine neue Ratgeberseite.

## Ziel

Dieselbe cookielose Zählung wie auf `index.html` steht auf den drei schon verlinkten Startseiten. `MESSUNG.md` hält die Wochenzeile, ohne eine Besucherzahl zu erfinden.

## Quelle / Dateien

- `index.html`: das vorhandene Script `static.cloudflareinsights.com/beacon.min.js`. Den Token von dort kopieren, nicht neu erfinden, und ihn nicht in `AUFTRAG.md`, `MESSUNG.md` oder den PR-Text schreiben.
- `impressum.html`: der Satz zu Cloudflare Web Analytics, keine Cookies, kein Fingerprinting.
- `en/index.html`, `de/index.html`, `es/index.html`: Beacon fehlt.
- Neu: `MESSUNG.md`
- Neu: `tests/messung.test.mjs`
- `PLAN_90.md` nicht anfassen. PR #162 ändert diese Datei.

## Vorgehen

1. In `en/index.html`, `de/index.html` und `es/index.html` dasselbe Beacon-Script wie in `index.html` vor `</body>` setzen. Kein zweites Skript, kein anderes Konto, kein Cookie, kein neues Werkzeug.
2. Fehlt im Footer einer dieser drei Seiten der Hinweis auf die Zählung, den vorhandenen Satz aus `impressum.html` übernehmen. Keinen neuen Datenschutztext schreiben.
3. `MESSUNG.md` mit genau diesen Zeilen und sonst nichts:

```text
2026-12-10 | Besucher Woche: Quelle fehlt | Klicks ofhrrc: Quelle fehlt | Käufe: 0 | Beacon: index.html hatte es, en/index.html de/index.html es/index.html bekommen es in diesem Auftrag
```

Die 0 bei Käufen ist die belegte Zahl aus `PLAN_90.md`. Keine andere Zahl. „Quelle fehlt“ bleibt stehen, solange niemand das Cloudflare-Dashboard exportiert. Zugangsdaten nicht lesen und nicht erfragen.

4. `tests/messung.test.mjs` liest `index.html`, die drei Startseiten und `MESSUNG.md`. Der Test prüft: jede der drei Startseiten enthält `static.cloudflareinsights.com/beacon.min.js`, das Token in jeder Datei ist dasselbe wie in `index.html`, `MESSUNG.md` enthält `Quelle fehlt` und `Käufe: 0`, und `MESSUNG.md` enthält das Token nicht.
5. `node --test` ausführen.

## Grenze

Nur `en/index.html`, `de/index.html`, `es/index.html`, `MESSUNG.md` und `tests/messung.test.mjs`. Keine neue Seite, kein Eintrag in `sitemap.xml`, kein Deploy, kein Push auf `main`, kein zweiter Analytics-Anbieter, keine erfundene Besucherzahl, keine Zugangsdaten. `PLAN_90.md` nicht ändern.

## Erfolgskriterium

`node --test` zeigt keinen fehlgeschlagenen Test. Die drei Startseiten tragen dasselbe Beacon wie `index.html`. `MESSUNG.md` nennt für die Woche „Quelle fehlt“ und erfindet keine Besucherzahl.

## Testbefehl

`node --test`

## Alternative, nicht Teil dieses Auftrags

Ein Dienst, bei dem jemand ein Video schickt und ein MP4 mit eingebrannten Untertiteln plus die SRT zurückbekommt (`PLAN_90.md`, AUFTRAG 3, `go/dienst-entwurf.html`). Preis und Frist sind leer, die Seite bleibt unverlinkt. Die App-Funktion „vorhandene SRT wortweise einbrennen“ ist der Feature-Schritt danach, nicht dieser Auftrag: erst die Messstelle, dann eine weitere Seite.
