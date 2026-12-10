# PLAN_90 — Der erste Kauf von WordCaps 2

Stand dieser Datei: 10.12.2026. Sprache: Deutsch. Dies ist ein Plan, keine Umsetzung.

Jede Messzahl trägt eines der beiden Wörter **belegt** oder **Ziel**. **Belegt** heißt: die Zahl steht im Auftragstext oder in einer hier genannten Datei oder einem hier genannten Abruf, mit der genannten Quelle. **Ziel** heißt: gewollte Zahl, kein Ist und keine Prognose. Wochennummern (Woche 1 bis Woche 12) und PR-Nummern sind Verweise, keine Messwerte. Ziffern in Web-Adressen sind Adressen. Der Codename PH20 steht so in `index.html` und in `tests/ph_promo.test.mjs`; er ist nicht die Einblendungszahl 20. Steht eine registrierte Zahl später noch einmal, gilt dieselbe Markierung wie in der Tabelle.

Kaufseite, auf die sich „Kauf“ immer bezieht: https://volkster45.gumroad.com/l/ofhrrc

## Ziel

WordCaps 2 bekommt den ersten echten Kauf. Die App ist der einmalige Kauf auf der genannten Gumroad-Seite. Der Preis **16,49 US-Dollar** ist **belegt** (`README.md`, `index.html`). Steuer, falls sie anfällt, kommt laut `README.md` an der Kasse dazu. Diesen Plan postet niemand, er mergt nichts und er deployed nichts.

## Zahlenregister

| Zahl | Markierung | Was sie ist | Quelle |
| --- | --- | --- | --- |
| 982 Läufe | belegt | Der Auftrag zu dieser Datei nennt 982 Läufe, daraus 10 Besucher und 0 Käufe. Zeitraum und Messstelle der Läufe nennt er nicht. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 10 Besucher | belegt | Gesamt aus demselben Satz, nicht als Wochenwert ausgewiesen. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 0 Käufe | belegt | Kein Kauf von WordCaps 2. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 28 Tage | belegt | Fenster der Search-Console-Zahl. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 0 Klicks | belegt | Search Console in diesen 28 Tagen. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 20 Einblendungen | belegt | Search Console in diesen 28 Tagen. Steht nicht in `README.md` und nicht in `AUFTRAG.md`. | Auftrag zu PLAN_90, außerhalb des Repos |
| 4 Downloads | belegt | itch, Stand 09.12., aus demselben Auftrag. Die Zahl steht nicht in `README.md`. Die README sagt nur, dass WordCaps Studio die ältere App auf itch.io bleibt. | Auftrag zu PLAN_90; App-Zuordnung `README.md` |
| 16,49 US-Dollar | belegt | Einmalpreis von WordCaps 2. | `README.md`, `index.html` |
| 30 Sekunden | belegt | Länge der freien Probe je Video. | `README.md`, `index.html` |
| 1.2.0 | belegt | Version, die README und die Trial-ZIP nennen. | `README.md` |
| 09.12.2026, 09:00 UTC | belegt | Zeitpunkt, an dem der Test den Code PH20 gelten lässt. | `tests/ph_promo.test.mjs` |
| 16.12.2026, 00:00 UTC | belegt | Zeitpunkt, an dem derselbe Test den Code nicht mehr gelten lässt. | `tests/ph_promo.test.mjs` |
| 10.12.2026 | belegt | Datum dieser Datei und des Abrufs von paulvolk-mac.github.io. | diese Datei |
| 200, 301 | belegt | HTTP-Status bei diesem Abruf, siehe Randnotiz. | Abruf an diesem Tag |
| 10 und 11 | belegt | Windows-Versionen, die die README nennt (Windows 10/11). | `README.md` |
| 1 Kauf | Ziel | Der erste echte Kauf auf der Gumroad-Seite. Ausgang belegt: 0 Käufe. | dieser Plan |
| 10 × 1 Besucher pro Woche | Ziel | Besucher pro Woche in Woche 12 = 10 × 1. Die 10 sind die belegte Gesamtzahl, kein Wochen-Ist. Das × 1 setzt dieselbe Zahl als Wochenziel. | dieser Plan |
| 1 Live-URL je Woche | Ziel | Pro Woche genau ein öffentliches Ergebnis. Zwölf Wochen, also zwölf URLs, wenn jede Woche erfüllt ist. | dieser Plan |
| 1 bezahlter Dienst-Auftrag | Ziel | Nur für den Zusatzdienst weiter unten. Eine Ausgangszahl dafür ist nicht belegt. | dieser Plan |
| 0 Währungszeichen | Ziel | Erfolg von AUFTRAG 3: der Dienst-Entwurf nennt keinen Betrag. | dieser Plan |
| 1 neuer Test | Ziel | Erfolg von AUFTRAG 1. | dieser Plan |
| 1 Vorkommen von `$16.49` | Ziel | Erfolg von AUFTRAG 2. | dieser Plan |

Andere Besucher-, Klick-, Download-, Umsatz- oder Bewertungswerte stehen hier nicht, weil sie nicht belegt sind. `AUFTRAG.md` auf main nach #142 ist der Auftrag zum Kauf-Button der TikTok-Seite. Diese Basiszahlen stehen dort nicht, und sie stehen nicht in `README.md`.

## Was die Basis für den Weg bedeutet

982 Läufe ergaben 10 Besucher und 0 Käufe (**belegt**). In 28 Tagen zeigte die Search Console 20 Einblendungen und 0 Klicks (**belegt**). Neue Ratgeberseiten sind deshalb kein Kanal dieses Plans. Die 4 itch-Downloads (**belegt**, Stand 09.12.) bleiben bei der älteren App und werden nicht als Käufe von WordCaps 2 gezählt.

Die Startseite sagt das Angebot schon: wortweise Untertitel, offline auf Windows, kein Abo, Kauf-Button „Get WordCaps 2 – $16.49 once“, Probe der ersten 30 Sekunden (`index.html`, `README.md`). `first-start.html` erklärt Entpacken und den SmartScreen-Hinweis und sagt zum Umfang: ein Video zur Zeit.

## Zwei Ideen, die dieser Plan nicht als neu plant

Der Auftrag zu dieser Datei nimmt zwei Ideen aus dem Neu-Bereich: Whisper-Halluzinationsschutz und Satz-SRT mit Lesetempo. `README.md` und `index.html` beschreiben sie nicht. Dieser Plan behauptet nicht, dass Version 1.2.0 sie enthält. Er setzt sie nicht als Wochenziel und nicht als Auftrag.

Die öffentliche Feature-Liste in `index.html` nennt bereits: Erkennung auf dem PC, Deutsch und Englisch geprüft, weitere Sprachen nur als Beta, Wörterbuch, SRT- und VTT-Export, optionales MP4 mit den dort aufgezählten Looks, eigene Schrift, Korrektur vor dem Speichern, Probe ohne Wasserzeichen. Das wiederholt dieser Plan nicht als neu.

## Offene Pull Requests, gelesen am 10.12.2026

Keine davon ist ein Wochenziel. Keine wird durch diesen Plan gemergt.

- https://github.com/PaulVolk-Mac/wordcaps/pull/7 — offen. Der Text beschreibt eine andere Preisanzeige und ein Style-Pack. README und `index.html` heute: WordCaps 2, 16,49 US-Dollar (**belegt**). Nicht mergen.
- https://github.com/PaulVolk-Mac/wordcaps/pull/31 — Entwurf. Drei freie Werkzeuge (Pomodoro, Proteinrechner, Teleprompter), wartet auf Pauls UI-Freigabe. Kein Kaufpfad für Untertitel.
- https://github.com/PaulVolk-Mac/wordcaps/pull/32 — Entwurf. Dieselbe UI-Linie für schon öffentliche Werkzeuge, darunter Untertitel-Konverter und Safe-Zone-Checker. Kein App-Release.
- https://github.com/PaulVolk-Mac/wordcaps/pull/36 — Entwurf. Playwright-Tests der Werkzeuge. Keine Nutzeränderung.
- https://github.com/PaulVolk-Mac/wordcaps/pull/57 — Entwurf. HIIT-Timer als installierbare Seite. Kein Kaufpfad.
- https://github.com/PaulVolk-Mac/wordcaps/pull/58 — Entwurf. Noise-Machine mit Fokus-Timer. Kein Kaufpfad.
- https://github.com/PaulVolk-Mac/wordcaps/pull/139 — Entwurf. Nur `sitemap.xml`-Daten. Kein Kanal.
- https://github.com/PaulVolk-Mac/wordcaps/pull/142 — auf main gemergt (`cd2eefd`). In `tiktok-auto-captions-on-pc.html` steht der Kauf-Button vor „What TikTok says“. `AUFTRAG.md` nennt unter „Zwei Wege“ eine Alternative, die dieser Auftrag nicht baut: ein Studio schickt ein Reel und bekommt ein fertig untertiteltes MP4 zurück, Frist und Preis gibt es noch nicht. Daraus kommt der MVP weiter unten, ohne einen Betrag. Dieser Plan ändert die TikTok-Seite nicht noch einmal.
- https://github.com/PaulVolk-Mac/wordcaps/pull/150 — [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/150 (Squash `ccacdc3`). `phhint` und `phpromo` liegen auf main auch in `en/index.html`.
- https://github.com/PaulVolk-Mac/wordcaps/pull/152 — [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/152 (Squash `6b35f818`). `go/forum.html` liegt auf main.
- https://github.com/PaulVolk-Mac/wordcaps/pull/157 — [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/157 (Squash `616fecc`). `go/verzeichnis.txt` liegt auf main. Die Datei steht nicht in `sitemap.xml`.

## Randnotiz: paulvolk-mac.github.io

Kein eigener Plan und keine eigene Messzahl.

Abruf am 10.12.2026:

- `https://paulvolk-mac.github.io/` antwortete HTTP 200 (**belegt**) mit einer Meta-Refresh-Weiterleitung auf `https://paulvolk-mac.github.io/wordcaps/`. Der Titel dieser Wurzel nennt WordCaps Studio.
- `https://paulvolk-mac.github.io/wordcaps` ohne Schrägstrich antwortete HTTP 301 (**belegt**) auf `https://paulvolk-mac.github.io/wordcaps/`.
- `https://paulvolk-mac.github.io/wordcaps/` lieferte die WordCaps-2-Startseite. Das Canonical zeigt auf `https://wordcaps.onkeljaulana.com/en/`.

Die Wurzel ist eine Weiterleitung. Die Projektadresse ist eine zweite Auslieferung derselben Seite, keine zweite Marke. Jede URL dieses Plans nutzt `https://wordcaps.onkeljaulana.com/`.

## Wochen 1 bis 12

Jede Woche hat genau ein live-fähiges Ergebnis: eine öffentliche URL (Beitrag, Eintrag, Video oder Seite). Wer etwas öffentlich macht, ist Paul. Ein Agent postet nicht. Fällt das geplante Ergebnis aus, gilt das in der Woche genannte Ersatz-Ergebnis, wieder genau eine URL.

Start von Woche 1: der Tag, an dem Paul sie öffnet. Die Product-Hunt-Frist hängt nicht an diesem Start, sondern am Test.

### Woche 1 — Product Hunt, solange der Code gilt

Live-Ergebnis: eine öffentliche Product-Hunt-URL von WordCaps 2.

Der Code PH20 ist im Repo vorbereitet, nicht als belegter Live-Eintrag. `index.html` blendet den Hinweis nur für Besucher von Product Hunt ein und nennt „until Dec 16“ (**belegt**, Wortlaut der Seite). `tests/ph_promo.test.mjs` lässt den Code am 09.12.2026 um 09:00 UTC gelten und am 16.12.2026 um 00:00 UTC nicht mehr (**belegt**). Die Zeichenkette `producthunt.com/posts/wordcaps-2` im Test ist ein Prüfwert, kein Beleg, dass der Eintrag existiert.

Paul stellt den Eintrag ein oder schreibt die URL auf, wenn er schon öffentlich ist. [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/150. #150 liegt auf main (`ccacdc3`), `en/index.html` enthält `phpromo`. Im Code-Fenster zeigt der Link auf `https://wordcaps.onkeljaulana.com/en/?r=ph`. Die Root-Seite nennt im Canonical `https://wordcaps.onkeljaulana.com/en/` (**belegt**, `index.html`) und leitet nicht dorthin um. Nach dem im Test geprüften Ende zeigt der Link auf `https://wordcaps.onkeljaulana.com/en/?r=ph`: dort trägt `quelle` den Ort `ph` in den Gumroad-Parameter `referrer`, und der Pfad bleibt ohne PH20.

Wer: Paul. Messzahl: 1 öffentliche URL (**Ziel**).

Ist das Code-Fenster beim Start von Woche 1 schon zu, ist das Live-Ergebnis dieser Woche stattdessen die Forenantwort aus Woche 2, und Product Hunt rutscht auf die nächste freie Woche ohne Code.

### Woche 2 — Eine Forenantwort zum SRT-Problem

Live-Ergebnis: eine öffentliche Antwort-URL.

Paul antwortet in einem aktuellen Faden, in dem jemand wortweise Untertitel aus einer vorhandenen SRT will und die Vorlage das nicht hergibt. Problembeleg, nicht zwingend der Ort der Antwort: https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/ — der Beitrag beschreibt, dass eine importierte SRT die Textvorlagen nicht wortweise färbt, und dass die automatische Transkription nicht genutzt werden soll.

Die Antwort nennt nur belegte Tatsachen: offline auf Windows, 16,49 US-Dollar einmal, Probe der ersten 30 Sekunden, kein Wasserzeichen. Link auf die Trial-ZIP aus der README und auf `first-start.html` wegen SmartScreen. Kein Werbefaden, keine Bewertung, kein Rabattcode nach dem Test-Ende.

Wer: Paul. Messzahl: 1 Antwort-URL (**Ziel**).

### Woche 3 — Ein YouTube-Video

Live-Ergebnis: eine öffentliche Video-URL.

Inhalt, alles schon auf der Seite: ZIP öffnen, `first-start.html` (Entpacken, SmartScreen: More info, dann Run anyway), Probe an einem eigenen Clip nur so weit, wie die 30 Sekunden reichen, Kauf-Link in der Beschreibung auf die Gumroad-Seite. Keine Aufrufzahl als Ist.

Wer: Paul. Messzahl: 1 Video-URL (**Ziel**).

### Woche 4 — Ein Verzeichniseintrag

Live-Ergebnis: eine öffentliche Eintrags-URL in einem Software-Verzeichnis, das Paul an diesem Tag auswählt.

Text nur aus AUFTRAG 2, der vor dem Eintrag im Repo liegen soll. Vor dem Anlegen prüft Paul den Namen im gewählten Verzeichnis. Diese Datei belegt weder einen vorhandenen Eintrag noch eine Lücke.

Wer: Paul. Messzahl: 1 Eintrags-URL (**Ziel**).

### Woche 5 — Eine Forenantwort zu zwei Sprechern

Live-Ergebnis: eine öffentliche Antwort-URL, anderer Faden als Woche 2.

Problembeleg: https://www.reddit.com/r/premiere/comments/1kassjr/stylized_captions_per_speaker/ — die Frage ist, wie automatische Untertitel je nach Sprecher anders aussehen. Die Antwort beschreibt den heutigen Stand (ein Look für das Video, Korrektur vor dem Speichern). Sie verspricht die Zwei-Farben-Funktion nicht als fertig. Woche 10 zeigt nur die SRT-Funktion. Die Zwei-Farben-Funktion bleibt Vorschlag, bis eine Release-Notiz sie nennt und die ZIP sie enthält.

Wer: Paul. Messzahl: 1 Antwort-URL (**Ziel**).

### Woche 6 — Microsoft Store

Live-Ergebnis: die öffentliche Store-URL der App.

Paul reicht die vorhandene Windows-App ein. Der SmartScreen-Satz bleibt der aus `first-start.html`; der Store-Text erfindet keinen Prüfstatus. Gebühren und Prüfdauer stehen hier nicht, weil sie nicht belegt sind.

Ist die Produktseite am Ende der Woche noch nicht öffentlich, ist das Live-Ergebnis dieser Woche die URL der Einreichungsbestätigung, die Paul öffnen kann. Die öffentliche Produkt-URL löst sie ab, sobald sie da ist. Es gibt kein zweites Thema in dieser Woche.

Wer: Paul. Messzahl: 1 URL (**Ziel**).

### Woche 7 — Eine Creator-Community

Live-Ergebnis: eine öffentliche Antwort-URL in `r/TikTokAutomations` oder `r/SocialMediaMarketing`. Die Fäden stehen im Abschnitt Funktionen: https://www.reddit.com/r/TikTokAutomations/comments/1sgy0w4/how_do_you_keep_automated_captions_inside_the/ und https://www.reddit.com/r/SocialMediaMarketing/comments/1tctz6v/how_do_you_edit_tiktok_videos_more_professionally/. Paul antwortet auf eine konkrete Untertitel-Frage. Dieselbe Antwort geht nicht am selben Tag in beide Communities.

Wer: Paul. Messzahl: 1 Beitrags-URL (**Ziel**).

### Woche 8 — Die Foren-Seite ist live

Live-Ergebnis: `https://wordcaps.onkeljaulana.com/go/forum.html` antwortet öffentlich.

Das ist AUFTRAG 1. [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/152 (Squash `6b35f818`). `go/forum.html` liegt auf main und steht nicht in `sitemap.xml`. Ab dann klebt Paul diese URL in spätere Antworten statt eines langen Textes.

Wer: Paul mergt. Messzahl: 1 URL (**Ziel**).

### Woche 9 — Ein deutsches YouTube-Video

Live-Ergebnis: eine öffentliche Video-URL.

Dieselbe Demo wie Woche 3, gesprochen auf Deutsch, Beschreibung verlinkt `https://wordcaps.onkeljaulana.com/de/` und die Gumroad-Seite. Die deutsche Startseite ist in `sitemap.xml` schon geführt. Keine neue Ratgeber-URL.

Wer: Paul. Messzahl: 1 Video-URL (**Ziel**).

### Woche 10 — Eine Release-Notiz, nur zur SRT-Funktion

Live-Ergebnis: eine öffentliche URL der Release-Notiz auf `wordcaps.onkeljaulana.com`, erst wenn die Trial- oder Kauf-ZIP die Funktion wirklich enthält.

Die Notiz sagt: eine vorhandene SRT kann wortweise eingebrannt werden, und eine Cue mit mehreren Wörtern ohne Wortzeiten ist eine Schätzung innerhalb der Cue, keine gehörte Wortgrenze. Die Versionsziffer ist die der ZIP, keine hier erfundene Nummer. Die zwei anderen Funktionen aus dem nächsten Abschnitt stehen in dieser Notiz nicht, solange sie nicht in derselben ZIP sind.

Gibt es diese ZIP in der Woche nicht, ist das Live-Ergebnis eine weitere Forenantwort nach der Regel von Woche 2. Die Funktion bleibt dann Vorschlag.

Wer: Paul. Messzahl: 1 URL (**Ziel**).

### Woche 11 — Der Dienst, oder eine Community-Antwort

Live-Ergebnis: eine öffentliche Angebots-URL, nur nachdem Paul die Preisfrage im MVP-Abschnitt beantwortet hat. Ohne seinen Betrag und ohne seine Frist geht der Entwurf nicht online.

Ersatz, wenn Preis oder Frist leer sind: eine Community-Antwort nach der Regel von Woche 7. Der Entwurf aus AUFTRAG 3 bleibt unverlinkt.

Wer: Paul. Messzahl: 1 URL (**Ziel**). Käufe des Dienstes sind ein eigenes Ziel (1 Auftrag), nicht der App-Kauf.

### Woche 12 — Nachfassen und den Kauf zählen

Live-Ergebnis: eine öffentliche Nachfass-URL unter dem eigenen Beitrag aus Woche 1 bis 7, unter dem Paul die meisten Antworten sieht. Er zählt die Antworten an diesem Tag selbst. Eine gespeicherte Antwortzahl aus der Zeit davor ist nicht belegt.

Am selben Tag prüft Paul die Gumroad-Seite des Produkts `ofhrrc`. Messzahl des Plans: Käufe (**Ziel** 1, **belegt** vorher 0). Zweite Messzahl: Besucher dieser Woche (**Ziel** 10, siehe Register). Beide Zahlen schreibt Paul neben die Woche, auch wenn sie darunter liegen. Diese Datei trägt sie nicht im Voraus ein.

Wer: Paul. Das Live-Ergebnis bleibt die eine Nachfass-URL (**Ziel**).

## Drei Funktionen, die ein echtes Problem treffen

Jede Funktion fehlt in der Feature-Liste von `index.html`. Der Auftrag nimmt Whisper-Halluzinationsschutz und Satz-SRT mit Lesetempo aus dem Neu-Bereich. `README.md` und `index.html` beschreiben sie nicht, und dieser Plan führt sie nicht als vorhandene Funktion. Keine Trefferquote, kein Preis und kein Lieferdatum außer der Woche, die nur die erste Funktion als Notiz vorsieht.

### 1. Vorhandene SRT wortweise einbrennen

Problem: Wer den Text schon korrigiert hat, will ihn nicht neu erkennen lassen, und die wortweise Vorlage hängt an der automatischen Erkennung.

Quelle, Forenfrage: https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/

Der Beitrag: eine lokale SRT liegt in der Timeline, die Textvorlagen färben nicht das gesprochene Wort, sondern die ganze Zeile oder lassen den Text verschwinden. Der Autor will die Auto-Transkripte nicht nutzen. Eine spätere Antwort in dem Faden: Vorlagen funktionieren nicht mit externen SRT-Dateien.

Umsetzung in WordCaps, klein: SRT laden, mit einem vorhandenen Look einbrennen. Hat jede Cue ein Wort, gelten deren Zeiten. Hat eine Cue mehrere Wörter ohne eigene Zeiten, verteilt die Funktion die Cue-Dauer gleichmäßig und zeigt das als Schätzung. Die Seite `import-srt-into-capcut.html` erklärt den Import in CapCut, nicht in WordCaps.

### 2. Zwei Sprecher, zwei Farben, von Hand gesetzt

Problem: In Interviews sehen alle Zeilen gleich aus, und man sieht nicht, wer spricht.

Quellen:

- Forenfrage: https://www.reddit.com/r/premiere/comments/1kassjr/stylized_captions_per_speaker/ — automatische Untertitel sollen je nach Sprecher anders aussehen.
- Konkurrenz, Hilfe: https://care.submagic.co/en/article/how-to-use-submagic-step-by-step-guide-pafx7o/ — beim Erzeugen wählt man die Anzahl der Sprecher, damit die Untertitel sich anpassen.
- Dieselbe Produktseite https://www.submagic.co/auto-subtitle-generator sagt, die Erkennung trennt Sprecher im Transkript, und die SRT enthält Text und Zeiten ohne Sprechernamen.

Umsetzung in WordCaps, klein: der Nutzer markiert Zeilen als Sprecher A oder B, zwei Farben aus den vorhandenen Farbwahlen, nur im eingebrannten Bild. Keine automatische Sprechererkennung, weil dafür keine Trefferzahl belegt ist. Namen in der SRT nur, wenn der Nutzer sie tippt.

### 3. Einbrennen in die freie Fläche von TikTok, Reels und Shorts

Problem: Eingebrannte Untertitel verschwinden unter den Knöpfen und der Beschreibung.

Quellen, Forenfragen:

- https://www.reddit.com/r/TikTokAutomations/comments/1sgy0w4/how_do_you_keep_automated_captions_inside_the/ — die automatisch gesetzten Untertitel liegen unter der TikTok-Oberfläche, rechts der Like-Knopf, unten der Beschreibungstext.
- https://www.reddit.com/r/SocialMediaMarketing/comments/1tctz6v/how_do_you_edit_tiktok_videos_more_professionally/ — Untertitel und Bild liegen unter der Oberfläche. Die Frage sucht eine Vorschau der verdeckten Fläche. Die Antworten nennen höher gesetzte Untertitel, Abstand zum unteren und rechten Rand und eine gedachte freie Fläche.
- https://www.reddit.com/r/CapCut/comments/16svfc8/safe_text_zone/ — die Frage nach einem Rand für Untertitel in der Desktop-App.

Der Browser-Checker `tools/safe-zone-checker/` ist ein separates Werkzeug. Die App-Liste nennt keine Plattform-Position. Die Funktion: beim MP4-Export eine Wahl TikTok, Reels oder Shorts, die den Text in die freie Fläche legt, mit denselben Rändern, die der Checker schon zeichnet. Diese Datei wiederholt die Pixel nicht.

Zusatz, nur als Notiz, nicht als vierte Wochen-Funktion: https://www.submagic.co/auto-subtitle-generator beschreibt, die Füllwörter um, ah und hmm in den Untertiteln in einem Schritt zu entfernen. Der Abschnitt spricht von den Untertiteln. Eine WordCaps-Variante wäre ein Schalter, der solche Wörter nur im Untertitel ausblendet. Die Wortliste legt Paul fest. Kein Auftrag in diesem Plan.

## MVP: ein Video untertiteln, als Dienst

Quelle der Idee: `AUFTRAG.md`, Abschnitt „Zwei Wege“, die Alternative, die dieser Auftrag nicht baut. Dieselbe Stelle sagt, Frist und Preis gibt es noch nicht. Der gemergte PR dazu ist https://github.com/PaulVolk-Mac/wordcaps/pull/142.

Vorschlag, den Paul erst live stellt, wenn er die zwei Leerstellen gefüllt hat:

- Ein Video, passend zu `first-start.html` („one video at a time“). Sprache Deutsch oder Englisch, die geprüften Sprachen aus der README.
- Paul macht es auf seinem PC mit WordCaps 2. Er schickt ein MP4 mit eingebrannten Untertiteln und die SRT zurück.
- Die Datei geht an Paul. Das ist ein anderer Vorgang als die App: die App lädt das Video nicht hoch (`README.md`). Der Dienst muss diesen Satz auf der Seite tragen, sonst verspricht er „kein Upload“ für einen Weg, der eine Datei braucht. Paul schickt die Datei nicht an einen anderen Untertitel-Dienst.
- Preis: Frage an Paul, hier leer. Kein Betrag in dieser Datei.
- Frist: Frage an Paul, hier leer.

Frage an Paul, wörtlich zu beantworten, bevor Woche 11 live geht: Welchen Betrag nennst du für dieses eine Video, und welche Frist nennst du?

Messzahl: 1 bezahlter Auftrag dieses Dienstes (**Ziel**). Das ist nicht der App-Kauf. Der App-Kauf bleibt das Ziel 1 Kauf auf `ofhrrc`.

## Kanäle, ohne SEO

Keine neuen Ratgeber, keine Sitemap-Pflege, keine Search-Console-Zielzahl. Pro Kanal: was, wer, welche Zahl.

### Reddit- und Forenantworten

Was: eine Antwort auf eine konkrete Frage, mit der Trial-ZIP, `first-start.html` und dem Satz zum Preis 16,49 US-Dollar einmal. Die Foren-Seite aus Woche 8 ersetzt den Langtext, sobald sie live ist. Wer: Paul. Zahl: Antwort-URLs, **Ziel** 1 pro Woche, die das vorsieht. Ein Ist dieser URLs ist nicht belegt.

### Product Hunt

Was: ein Eintrag. [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/150. Im Code-Fenster ist der Link `https://wordcaps.onkeljaulana.com/en/?r=ph`, weil `en/index.html` auf main `phpromo` enthält. Nach dem Test-Ende derselbe `/en/`-Link ohne PH20: `quelle` trägt den Ort `ph` in den Gumroad-Parameter `referrer`. Wer: Paul. Zahl: 1 Eintrags-URL (**Ziel**). Ein vorhandener Eintrag ist in den gelesenen Quellen nicht belegt.

### Microsoft Store

Was: die bestehende Windows-App einreichen, Store-Text mit dem SmartScreen-Satz aus `first-start.html`. Wer: Paul. Zahl: 1 öffentliche Produkt-URL (**Ziel**). Eine Store-URL ist nicht belegt.

### YouTube-Tutorials

Was: ein englisches und ein deutsches Video, Ablauf wie Woche 3 und Woche 9, Kauf-Link in der Beschreibung. Wer: Paul. Zahl: Video-URLs, **Ziel** 1 je Video-Woche. Aufrufe sind kein Ist und kein Ziel, weil keine Zahl belegt ist.

### Creator-Communities

Was: dieselbe Antwortregel wie in Foren, ein Ort pro Woche, nur auf eine vorliegende Frage. Wer: Paul. Zahl: 1 Beitrags-URL je solcher Woche (**Ziel**).

### Verzeichnisse

Was: ein Eintrag mit dem Text aus AUFTRAG 2, Website-Link auf `https://wordcaps.onkeljaulana.com/en/`. [x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/157 (Squash `616fecc`). `go/verzeichnis.txt` liegt auf main. Den Eintrag selbst stellt Paul ein. Wer: Paul. Zahl: 1 Eintrags-URL (**Ziel**).

## Grenzen

- Dieser Branch ändert nur `PLAN_90.md`.
- Kein Merge, kein Deploy, kein Posten, kein Store-Eintrag, kein Product-Hunt-Klick durch den Agenten.
- Keine Zahl ohne **belegt** oder **Ziel**.
- Kein Testimonial, kein Rabatt außer dem bereits im Repo liegenden PH20 im genannten Zeitfenster, kein Konkurrenzpreis.
- Die offenen PRs bleiben unangetastet.

## AUFTRAG 1

[x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/152

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

### Ziel

Eine englische Seite, die Paul in Forenantworten verlinkt. Sie wiederholt nur Sätze, die schon auf der Startseite und auf `first-start.html` stehen, plus Kauf und Probe.

### Quelle / Dateien

- `index.html`, die H1, der Lead und der Kauf-Button.
- `first-start.html`, der SmartScreen-Absatz und die Trial-Zeile.
- `README.md`, die Trial-ZIP.
- Neu: `go/forum.html`
- Neu: `tests/go-forum.test.mjs`

### Vorgehen

1. `go/forum.html` anlegen. Kopf, Stylesheet `../style.css` und Logo-Zeile wie `first-start.html`, nur die Links mit `../` auf Home. Sichtbarer Hauptinhalt exakt:

```html
<h1>Word by word subtitles.</h1>
<p>WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.</p>
<p>Free trial: the first 30 seconds of any video, no watermark.</p>
<p>WordCaps 2 is not signed with a purchased code-signing certificate and is new, so SmartScreen may warn. That is an unknown-publisher note, not a virus finding. <a href="../first-start.html">First start: unzip and SmartScreen</a></p>
<p><a href="https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.2.0/WordCaps2_1.2.0_portable.zip">Try free (first 30 sec of any video)</a></p>
<p><a href="https://volkster45.gumroad.com/l/ofhrrc?utm_source=wordcaps&amp;utm_medium=forum&amp;utm_campaign=bruecke">Get WordCaps 2 – $16.49 once</a></p>
```

2. Canonical: `https://wordcaps.onkeljaulana.com/go/forum.html`. Die Seite nicht in `sitemap.xml` eintragen und von keiner bestehenden Navigation aus verlinken.

3. `tests/go-forum.test.mjs` mit genau einem Test anlegen. Der Test liest `go/forum.html` und `sitemap.xml` und prüft: die H1 enthält `Word by word subtitles.`, der Kauf-Link enthält `volkster45.gumroad.com/l/ofhrrc`, der sichtbare Button-Text enthält `$16.49`, die Trial-URL enthält `WordCaps2_1.2.0_portable.zip`, und `sitemap.xml` enthält die Zeichenkette `go/forum.html` nicht.

4. `node --test` ausführen.

### Grenze

Nur `go/forum.html` und `tests/go-forum.test.mjs`. Kein PH20, kein zweiter Preis, keine Bewertung, kein Eintrag in `sitemap.xml`, kein Merge.

### Erfolg an einer Zahl

**Ziel:** 1 neuer Test, und er ist grün. `node --test` zeigt keinen fehlgeschlagenen Test.

## AUFTRAG 2

[x] erledigt https://github.com/PaulVolk-Mac/wordcaps/pull/157

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

### Ziel

Ein fester Verzeichnistext, den Paul in Woche 4 unverändert einfügt. Er enthält nur belegte Sätze und den einen Preis.

### Quelle / Dateien

- `README.md` (Preis, Probe, Offline, Sprachen Deutsch und Englisch, Gumroad-Pfad).
- `index.html` (Lead).
- Neu: `go/verzeichnis.txt`
- Neu: `tests/go-verzeichnis.test.mjs`

### Vorgehen

1. `go/verzeichnis.txt` anlegen, Inhalt exakt diese Zeilen und sonst nichts:

```text
WordCaps 2 is a Windows app for word by word subtitles. It adds auto captions to your TikToks, Shorts and Reels on your own PC – no upload, no account, no monthly fee.
Offline on Windows 10/11. German and English. One-time purchase, no subscription.
$16.49 once. Free trial: the first 30 seconds of any video, no watermark.
https://wordcaps.onkeljaulana.com/en/
https://volkster45.gumroad.com/l/ofhrrc
```

2. Einen Test anlegen, der die Datei liest und prüft: die Zeichenkette `$16.49` kommt genau einmal vor, `€` kommt nicht vor, `PH20` kommt nicht vor.

3. `node --test` ausführen. Die Datei nicht in `sitemap.xml` und nicht in eine Navigation.

### Grenze

Nur `go/verzeichnis.txt` und `tests/go-verzeichnis.test.mjs`. Kein zusätzlicher Satz, kein Konkurrenzpreis, kein Merge.

### Erfolg an einer Zahl

**Ziel:** 1 Vorkommen von `$16.49` in `go/verzeichnis.txt`, und der neue Test ist grün.

## AUFTRAG 3

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

### Ziel

Ein unverlinkter Entwurf des Zusatzdienstes, mit leerer Preiszeile und leerer Fristzeile. Paul füllt beide, bevor irgendetwas davon öffentlich wird.

### Quelle / Dateien

- `AUFTRAG.md`, Abschnitt „Zwei Wege“ (die Alternative, Preis und Frist gibt es nicht). Der gemergte PR ist https://github.com/PaulVolk-Mac/wordcaps/pull/142.
- `README.md` (die App lädt das Video nicht hoch; Deutsch und Englisch sind geprüft).
- `first-start.html` (ein Video zur Zeit).
- Neu: `go/dienst-entwurf.html`
- Neu: `tests/go-dienst.test.mjs`

### Vorgehen

1. `go/dienst-entwurf.html` anlegen. Kein Stylesheet nötig. Sichtbarer Text exakt:

```html
<h1>One video, captioned</h1>
<p>I caption one video (German or English) with WordCaps 2 and return an MP4 with burned-in captions plus the SRT file. You send the video file to me. This service is separate from the offline app: the file comes to me, and I do not send it to another caption service.</p>
<p>Price:</p>
<p>Deadline:</p>
```

Die Zeilen `Price:` und `Deadline:` bleiben leer.

2. Nicht in `sitemap.xml`, nicht in eine Navigation, kein Canonical auf eine öffentliche Kampagne. Ein HTML-Kommentar in der ersten Zeile: `nicht verlinken, solange Price und Deadline leer sind`.

3. Ein Test prüft: die Datei enthält `Price:` und `Deadline:`, die Anzahl der Zeichen `$` ist 0, die Anzahl der Zeichen `€` ist 0, und `sitemap.xml` enthält `dienst-entwurf` nicht.

4. `node --test` ausführen.

### Grenze

Nur `go/dienst-entwurf.html` und `tests/go-dienst.test.mjs`. Kein Betrag, keine Frist, keine Bewertung, kein Merge, keine Verlinkung.

### Erfolg an einer Zahl

**Ziel:** 0 Währungszeichen (`$` und `€`) in `go/dienst-entwurf.html`, und der neue Test ist grün.
