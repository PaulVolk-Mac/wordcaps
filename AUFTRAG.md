Kundenproblem: „I brought in local captions as a .srt file and put them on my timeline. I wanted to use a text template, but none of them work.“ https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/
Geldzahl: Klick zum Shop https://volkster45.gumroad.com/l/ofhrrc bis 09.01.2027

# AUFTRAG: Kaufpreis auf dem SRT Word Splitter

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten. Stand main `6e12481`.

PLAN_90: #164 erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/164

## Warum das Käufe bringt

Wer eine fertige SRT hat und einzelne Wörter braucht, landet auf dem schon verlinkten Werkzeug https://wordcaps.onkeljaulana.com/tools/srt-word-splitter/ (Link von `index.html` und von `tools/index.html`). Das Werkzeug teilt die Dauer einer Zeile auf die Wörter auf und sagt, dass das eine Schätzung ist. Der Kauf-Link zu `ofhrrc` steht schon im Kasten, der sichtbare Text ist `See WordCaps 2` und nennt keinen Preis. Der Preis 16,49 US-Dollar steht auf den anderen Kauf-Knöpfen. Ohne den Preis im Knopf fehlt der eine Schritt zum Shop auf der Seite, die das SRT-Problem im Browser löst.

Die Windows-App liegt in diesem Repo nicht. „Vorhandene SRT wortweise einbrennen“ ist deshalb nicht dieser Auftrag. Der Text darf nicht behaupten, WordCaps brenne eine importierte SRT wortweise ein. `go/pau-25-forenantwort.md` auf main sagt dasselbe und bleibt unangetastet.

## Ziel

Der zweite Knopf im bestehenden Kaufkasten heißt `Get WordCaps 2 – $16.49 once`. Die Adresse des Links bleibt. Die Probe bleibt der erste Knopf.

## Quelle / Dateien

- `tools/srt-word-splitter/index.html`, der eine `div.buy` nach dem Werkzeug. Der Kauf-Link trägt schon `utm_source=tool_srt-word-splitter`, `utm_medium=box`, `utm_campaign=bruecke`.
- `tests/srt_word_splitter.test.mjs`, der Test `page: one product box below the tool`.
- `tests/guides_wc2.test.mjs` nur als Regel: ein Knopf, der WordCaps nennt und ein Währungszeichen zeigt, muss `$16.49` enthalten. Diese Datei nicht ändern, der bestehende Test muss grün bleiben.
- `PLAN_90.md` nicht anfassen. PR #162 ändert diese Datei.

## Vorgehen

1. In `tools/srt-word-splitter/index.html` nur den sichtbaren Text des `ofhrrc`-Links von `See WordCaps 2` auf `Get WordCaps 2 – $16.49 once` setzen. Die `href` bleibt zeichengleich. Der Probe-Link bleibt der erste der beiden Links. Den Satz, dass die Wortzeit eine Schätzung ist, stehen lassen.
2. In `tests/srt_word_splitter.test.mjs` in demselben Test prüfen, dass der sichtbare Text des zweiten Links genau `Get WordCaps 2 – $16.49 once` ist.
3. Keinen Satz ergänzen, der sagt, die App brenne eine importierte SRT wortweise ein.
4. `node --test` ausführen.

## Grenze

Nur `tools/srt-word-splitter/index.html` und `tests/srt_word_splitter.test.mjs`. Kein zweiter Preis, kein Beacon, kein Token, keine neue Seite, kein Eintrag in `sitemap.xml`, kein Ändern von `go/pau-25-forenantwort.md`, kein Merge, kein Deploy, kein Push auf `main`.

## Erfolgskriterium

`node --test` zeigt keinen fehlgeschlagenen Test. Im Kaufkasten des Splitters steht genau ein Knopf `Get WordCaps 2 – $16.49 once` auf `ofhrrc` mit `utm_campaign=bruecke`. Die Seite sagt weiterhin, dass die Wortzeit geschätzt ist.

## Testbefehl

`node --test`

## Alternative, nicht Teil dieses Auftrags

Ein Dienst, bei dem jemand ein Video schickt und ein MP4 mit eingebrannten Untertiteln plus die SRT zurückbekommt (`PLAN_90.md`, AUFTRAG 3, `go/dienst-entwurf.html`). Preis und Frist sind leer, die Seite bleibt unverlinkt. Das ist ein anderes Angebot als die App.
