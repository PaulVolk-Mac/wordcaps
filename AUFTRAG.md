Kundenproblem: „die automatisch gesetzten Untertitel liegen unter der TikTok-Oberfläche, rechts der Like-Knopf, unten der Beschreibungstext.“ https://www.reddit.com/r/TikTokAutomations/comments/1sgy0w4/how_do_you_keep_automated_captions_inside_the/
Geldzahl: Klick zum Shop https://volkster45.gumroad.com/l/ofhrrc bis 24.12.2026

# AUFTRAG: Kauf-Button im Safe-Zone-Checker

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

## Warum das Käufe bringt

`tools/safe-zone-checker/index.html` ist schon verlinkt und beantwortet genau dieses Problem: Untertitel liegen unter der TikTok-Oberfläche. Die Seite hat eine Probe-ZIP und einen Knopf „See WordCaps Studio“, aber keinen Kauf von WordCaps 2. Wer die verdeckte Fläche sieht, soll in demselben Bildschirm den bestehenden Kauf öffnen können. Belegt vorher, aus `PLAN_90.md`: 0 Käufe, 0 Klicks in 28 Tagen Search Console, 10 Besucher gesamt. Keine neue Seite und kein neuer Zähler. Der Link trägt `utm_campaign=bruecke`, damit ein Klick zum Shop von anderen Links unterscheidbar ist.

`PLAN_90.md`, Abschnitt „Einbrennen in die freie Fläche“, sagt: die App-Liste nennt keine Plattform-Position. Die Seite darf nicht behaupten, WordCaps 2 oder WordCaps Studio lege Untertitel von selbst über die TikTok-Oberfläche.

## Ziel

Im bestehenden Kaufkasten steht ein sichtbarer Knopf zu WordCaps 2 für 16,49 US-Dollar. Der falsche Satz, die App platziere Untertitel über der Oberfläche, ist weg.

## Quelle / Dateien

- `PLAN_90.md`, „Einbrennen in die freie Fläche von TikTok, Reels und Shorts“, und die Forenfrage oben.
- `tools/safe-zone-checker/index.html`, der Kasten ab „Captions that sit in the safe zone by default“ und das `div.buy` direkt darunter.
- `tools/srt-word-splitter/index.html`, das Muster für `utm_source`, `utm_medium=box`, `utm_campaign=bruecke`.
- `tests/guides_wc2.test.mjs`: jede Seite mit `ofhrrc` braucht den Satz `German + English, 9 looks, one video at a time`. Ein Knopf, der WordCaps nennt und einen Preis zeigt, nennt `$16.49` und kein Studio-Preis.
- Neu: `tests/safe-zone-kauf.test.mjs`

## Vorgehen

1. In `tools/safe-zone-checker/index.html` den Satz streichen, WordCaps Studio oder WordCaps 2 lege Untertitel über die TikTok- oder Shorts-Oberfläche. Der Checker bleibt das kostenlose Werkzeug. Kein neuer Preis, keine Bewertung, kein PH20.
2. Im `div.buy` den bestehenden Absatz behalten und den Satz ergänzen: `German + English, 9 looks, one video at a time.`
3. Dort einen Link anlegen. Sichtbarer Text: `Get WordCaps 2 – $16.49 once`. Ziel exakt:

```text
https://volkster45.gumroad.com/l/ofhrrc?utm_source=tool_safe-zone-checker&utm_medium=box&utm_campaign=bruecke&referrer=https%3A%2F%2Ftool-safe-zone-checker-box.bruecke.invalid
```

4. Den Knopf „See WordCaps Studio“ nicht als Kauf stehen lassen. Er öffnet nicht mehr `/?ref=p03` als einzigen nächsten Schritt. Wenn er bleibt, nennt er Studio nicht auf einem Link zu `ofhrrc`.
5. `tests/safe-zone-kauf.test.mjs` liest nur diese HTML-Datei und prüft: der Kauf-Link enthält `volkster45.gumroad.com/l/ofhrrc` und `utm_campaign=bruecke`, der sichtbare Knopftext enthält `$16.49`, die Datei enthält `German + English, 9 looks, one video at a time`, und sie enthält nicht `places them above the TikTok and Shorts interface`.
6. `node --test` ausführen.

## Grenze

Nur `tools/safe-zone-checker/index.html` und `tests/safe-zone-kauf.test.mjs`. Keine neue Seite, kein Eintrag in `sitemap.xml`, kein Betrag außer den schon belegten 16,49 US-Dollar, keine Gesundheitsangabe, kein Merge, kein Deploy.

## Erfolgskriterium

`node --test` zeigt keinen fehlgeschlagenen Test. Die bestehende Seite hat einen Knopf zu `ofhrrc` mit `$16.49` und `utm_campaign=bruecke`. Der Satz, die App platziere Untertitel über der Oberfläche, steht nicht mehr in dieser Datei.

## Testbefehl

`node --test`

## Alternative, nicht Teil dieses Auftrags

Ein Dienst, bei dem jemand ein Video schickt und ein MP4 mit eingebrannten Untertiteln plus die SRT zurückbekommt (`PLAN_90.md`, AUFTRAG 3). Preis und Frist sind leer. Die Seite bleibt unverlinkt. Die Export-Wahl TikTok, Reels oder Shorts in der Windows-App steht in demselben Plan, der Quelltext der App liegt in diesem Repo nicht.
