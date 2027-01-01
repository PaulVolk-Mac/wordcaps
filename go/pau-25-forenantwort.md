# PAU-25 Forenantwort zum SRT-Problem, Woche 2

Paul postet den Text selbst. Hier wurde nichts in ein Forum oder auf Reddit geschrieben, kein Konto benutzt und keine Nachricht verschickt. Eine Antwort-URL gibt es noch nicht. Sie kommt als Kommentar auf das Ticket, nachdem Paul gepostet hat. Kein Werbefaden, keine Bewertung, kein Rabattcode.

## Copy-Paste

```
WordCaps 2 is a Windows app for word-by-word subtitles. It runs offline on your PC. One-time purchase, $16.49. The free version does the full video with a small “made with WordCaps” in the picture, the paid version has no watermark.

Free version: https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip
First start (SmartScreen): https://wordcaps.onkeljaulana.com/first-start.html
Short page: https://wordcaps.onkeljaulana.com/go/forum.html
```

## Prüfung der drei Links (10.12.2026)

Diese Prüfung stammt aus der Zeit vor dem neuen Gratis-Angebot (Version 1.4.1). Vor dem Posten die drei Links neu prüfen.

- Trial-ZIP: `https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.2.0/WordCaps2_1.2.0_portable.zip` antwortet 302 und danach 200. Die Datei heißt `WordCaps2_1.2.0_portable.zip`, ist 539633070 Bytes groß und beginnt mit einem ZIP-Header. Die Release `wc2-trial-v1.2.0` heißt „WordCaps 2 free trial (1.2.0, first 30 seconds of any video)“ und sagt im Text: offline, word-by-word auto captions, no watermark, first 30 seconds of any video. Einen Preis in Dollar nennt diese Release nicht.
- `https://wordcaps.onkeljaulana.com/first-start.html` antwortet 200 und sagt „$16.49 once“ sowie „the first 30 seconds of any video, with no watermark“.
- `https://wordcaps.onkeljaulana.com/go/forum.html` antwortet 200 und sagt „Free trial: the first 30 seconds of any video, no watermark.“ und „Get WordCaps 2 – $16.49 once“.

Preis $16.49, Probe der ersten 30 Sekunden und kein Wasserzeichen stehen so auf den beiden Seiten. Die Probe und „no watermark“ stehen auch in der Release. Der Copy-Paste-Text trifft diese drei Angaben.

## Was der Text nicht verspricht

Der Copy-Paste-Text sagt nicht, dass WordCaps eine importierte SRT wortweise einfärbt oder einbrennt. PLAN_90 führt „Vorhandene SRT wortweise einbrennen“ als Funktion, die in der Feature-Liste von `index.html` fehlt. Diese Liste nennt wortweise Auto-Untertitel, Export von SRT und VTT und ein optionales MP4. Die Release-Notiz von `wc2-trial-v1.2.0` nennt keine importierte SRT. „Karaoke“ ist dort der Name eines Looks der eigenen Untertitel.

## Faden-Kandidaten

Nur lesen. Nicht posten.

1. https://www.reddit.com/r/VideoEditors/comments/1tqedx1/best_toolsworkflows_for_automatic_wordbyword/ — Am 28.05.2026 hat jemand schon eine SRT, importiert sie in Premiere und muss die Blöcke von Hand in einzelne Wörter schneiden, um wortweise Untertitel zu bekommen.
2. https://www.reddit.com/r/MotionDesign/comments/1y4js3m/imported_srt_with_a_caption_plugin_text_layers/ — Am 24.11.2026 importiert jemand eine vorhandene SRT nach After Effects, damit pro Wort eine Ebene entsteht, und diese wortweisen Ebenen erscheinen nicht.
3. https://www.reddit.com/r/CapCut/comments/1bceucx/text_templates_dont_function_right_with_imported/ — Am 11.03.2024 soll eine importierte SRT das gesprochene Wort färben, ohne die Auto-Transkription; das ist der Problembeleg im Ticket, der Faden ist älter, und er ist nicht zwingend der Ort der Antwort.
