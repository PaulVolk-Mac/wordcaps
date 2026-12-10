# AUFTRAG: Product-Hunt-Code PH20 auf der kanonischen Seite /en/

Auftrag, keine Umsetzung in dieser Datei. Der Bau ändert nur die zwei Dateien unten.

## Ziel

Wer im Fenster 09.12.2026 08:00 UTC bis 16.12.2026 00:00 UTC die kanonische Seite `en/index.html` mit `?r=ph`, `?ref=producthunt` oder Herkunft `producthunt.com` öffnet, bekommt denselben Kauf-Link wie auf der Wurzel: Pfad `/l/ofhrrc/PH20`, `utm_source=producthunt`, und den bestehenden Hinweis unter dem ersten Knopf. Außerhalb des Fensters oder ohne diesen Marker bleibt der Link der normale Gumroad-Pfad und der Hinweis versteckt.

## Warum das Käufe bringt

Die Wurzel `index.html` kanonisiert auf `https://wordcaps.onkeljaulana.com/en/`. Der Code PH20 und der Hinweis stehen nur in der Wurzel. Wer die kanonische Adresse öffnet, zahlt den vollen Preis, obwohl der Code bei Gumroad noch gilt. Der Hinweistext bleibt der vorhandene Satz, kein neuer Rabatt-Text.

## Quelle / Dateien

Stand: `main` nach dem Squash von #142, Commit `cd2eefde64978dd57206b28774b9ce43824a6f44`.

- `index.html`: Absatz `phhint` direkt unter `#get` und Skript `id="phpromo"` am Ende. Beides unverändert kopieren. Fenster im Skript: `Date.UTC(2026,11,9,8,0)` bis `Date.UTC(2026,11,16,0,0)`. Hinweiswortlaut: „Product Hunt launch: 20 % off with code PH20 until Dec 16 – already applied when you click “Get WordCaps 2”.”
- `en/index.html`: derselbe Absatz direkt unter dem ersten `#get` und vor `.mobilehint`. Dasselbe Skript direkt nach dem vorhandenen Referrer-Skript. Die Kauf-Links dort tragen zusätzlich `utm_content=en`. Der normale Pfad bleibt `https://volkster45.gumroad.com/l/ofhrrc`.
- `tests/ph_promo.test.mjs`: liest bisher nur `index.html`. Dieselben Fälle auch gegen `en/index.html` laufen lassen. Außerhalb des Fensters ist der Vergleichswert der echte Link aus `en/index.html`, inklusive `utm_content=en`.

## Grenzen

Nur `en/index.html` und `tests/ph_promo.test.mjs`. `index.html`, `de/`, `es/`, `tiktok-auto-captions-on-pc.html` und `PLAN_90.md` nicht anfassen. `PLAN_90.md` gehört zu PR #149. Das Datumsfenster nicht verschieben. Keinen neuen Preis, keinen neuen Rabatt-Satz, keine Bewertung, keine Zahl, keine Kundenstimme. Kein Deploy, kein Merge, kein Push auf `main`.

## Erfolgskriterium

Im Fenster setzt `?r=ph` auf `en/index.html` den Pfad `/l/ofhrrc/PH20`, `utm_source=producthunt`, und zeigt den Hinweis. `utm_content=en` bleibt. Ohne Marker und nach dem 16.12.2026 00:00 UTC bleibt der normale Gumroad-Pfad, der Hinweis bleibt `hidden`. `node --test` ist grün, 0 fehlgeschlagen.

## Testbefehl

`node --test`

Kein `npm run build`. Kein `package.json`.

## Alternative, nicht dieser Auftrag

Ein Dienst, bei dem ein Studio ein Reel schickt und ein fertig untertiteltes MP4 zurückbekommt. Das wäre ein neues Produkt mit Frist und Preis, den es noch nicht gibt. Nicht bauen.
