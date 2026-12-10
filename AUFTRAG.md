# AUFTRAG: Verzeichnistext mit Preis und Kauf-Link

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten. Quelle: `PLAN_90.md`, Abschnitt AUFTRAG 2 (Woche 4). Stand main `360cdcf`. AUFTRAG 1 ist erledigt: https://github.com/PaulVolk-Mac/wordcaps/pull/152 (Squash `6b35f818`).

## Ziel

Eine Textdatei `go/verzeichnis.txt`, die Paul in Woche 4 unverändert in ein Software-Verzeichnis einfügt. Sie enthält nur Sätze, die schon in `README.md` und `index.html` stehen, plus den einen Preis.

## Warum das Käufe bringt

Ein Verzeichniseintrag ohne Preis und ohne Link endet nicht auf der Kaufseite. Dieser Text nennt 16,49 US-Dollar einmal, die Seite `https://wordcaps.onkeljaulana.com/en/` und den Gumroad-Pfad `https://volkster45.gumroad.com/l/ofhrrc`. Paul kopiert ihn, statt einen neuen Werbetext zu schreiben.

## Quelle / Dateien

- `README.md`: Preis, Probe der ersten 30 Sekunden, offline, Sprachen Deutsch und Englisch, Windows 10/11, Gumroad-Pfad.
- `index.html`: Lead „WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.“
- Neu: `go/verzeichnis.txt`
- Neu: `tests/go-verzeichnis.test.mjs`

## Vorgehen

1. `go/verzeichnis.txt` anlegen. Inhalt exakt diese Zeilen und sonst nichts:

```text
WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.
Offline on Windows 10/11. German and English. One-time purchase, no subscription.
$16.49 once. Free trial: the first 30 seconds of any video, no watermark.
https://wordcaps.onkeljaulana.com/en/
https://volkster45.gumroad.com/l/ofhrrc
```

2. `tests/go-verzeichnis.test.mjs` mit genau einem Test. Der Test liest `go/verzeichnis.txt` und prüft: die Zeichenkette `$16.49` kommt genau einmal vor, `€` kommt nicht vor, `PH20` kommt nicht vor.

3. `node --test` ausführen. Die Datei nicht in `sitemap.xml` eintragen und von keiner Navigation aus verlinken.

## Grenzen

Nur `go/verzeichnis.txt` und `tests/go-verzeichnis.test.mjs`. Kein zusätzlicher Satz, kein Konkurrenzpreis, keine Bewertung, keine Kundenstimme, kein PH20, kein Eintrag in `sitemap.xml`. `PLAN_90.md` nicht anfassen. Kein Merge, kein Deploy, kein Push auf `main`.

## Erfolgskriterium

`$16.49` steht in `go/verzeichnis.txt` genau einmal. Der neue Test ist grün. `node --test` zeigt keinen fehlgeschlagenen Test.

## Testbefehl

`node --test`

Kein `npm run build`. Kein `package.json`.

## Alternative

Ein Dienst, bei dem jemand ein Video schickt und ein MP4 mit eingebrannten Untertiteln plus die SRT zurückbekommt. Das ist ein neues Angebot neben der App (PLAN_90 AUFTRAG 3, `go/dienst-entwurf.html`). Preiszeile und Fristzeile bleiben leer. Diesen Dienst legt dieser Auftrag nicht an.
