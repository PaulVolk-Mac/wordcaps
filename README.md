# WordCaps 2 – offline word-by-word auto captions for Windows

**WordCaps 2** is a Windows app that adds word-by-word auto captions to your videos (TikTok, YouTube Shorts, Instagram Reels). It runs **offline on your PC**, with **no subscription, no account and no upload of your video**.

In short: an offline auto caption generator for Windows that burns word-by-word captions into your video. It is a **one-time purchase** ($16.49), and the free version does full videos with a small “made with WordCaps” in the picture.

- Website & FAQ: https://wordcaps.onkeljaulana.com/
- Buy (Gumroad, $16.49 once; tax, if applicable, is added at checkout): https://volkster45.gumroad.com/l/ofhrrc

## What it does (version 1.4.1)
- Speech recognition runs on your PC (Whisper small). Your video stays on the PC.
- German and English are the tested languages. Spanish, French, Italian, Portuguese, Dutch, Polish and Turkish are in beta and less tested.
- Check and fix the lines before you save; dictionary for brand names.
- Line length “normal” or short lines for Shorts (1–3 words).
- Export SRT and VTT, optionally an MP4 with burned-in captions in nine looks: Clean, Word by word, Pop-in, Marker, Pill, Neon, Karaoke, Box, Bar.
- Six bold fonts (Inter Black, Inter Tight and Anton ship with the app), 7 colors for the spoken word, optional emojis above the caption.
- Look Studio: your own font file (.ttf or .otf), colors, outline, shadow, background bar, size and position; save your looks.
- Windows 10/11, 64-bit. No graphics card needed.
- Without a license key the app saves the full video in full resolution, with a small “made with WordCaps” in the picture and no account. SRT and VTT files cover the first 30 seconds. The $16.49 version has no watermark and saves SRT and VTT for the whole video. [Download the free version](https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.4.1/WordCaps2_1.4.1_portable.zip) (ZIP, about 517 MB).
- License activation needs the internet once; afterwards the full version works offline. A license check runs at most every 14 days. Being offline never locks the app.

## Quick facts
| | |
|---|---|
| Platform | Windows 10/11, 64-bit |
| Price | $16.49, one-time purchase, no subscription (tax, if applicable, is added at checkout) |
| Free version | Full videos as MP4 with a small “made with WordCaps” in the picture, SRT and VTT for the first 30 seconds |
| Works offline | Yes. Speech recognition runs on your PC; the license key needs the internet once to activate |
| Languages | English and German (tested); seven more in beta |
| Output | MP4 with burned-in word-by-word captions, SRT, VTT |
| Caption looks | Nine presets |

## Earlier version
WordCaps Studio (sometimes called WordCaps 1) is a separate, earlier app. It remains available on [itch.io](https://jaulana.itch.io/wordcaps).

## Guides
- [How to make word-by-word captions (all ways)](https://wordcaps.onkeljaulana.com/how-to-make-word-by-word-captions.html)
- [WordCaps 2 vs CapCut auto captions](https://wordcaps.onkeljaulana.com/wordcaps-vs-capcut.html)
- [CapCut auto captions without Pro: 3 ways](https://wordcaps.onkeljaulana.com/capcut-auto-captions-without-pro.html)
- [Free & offline Submagic alternatives](https://wordcaps.onkeljaulana.com/submagic-alternative.html)
- [Free auto captions for YouTube Shorts](https://wordcaps.onkeljaulana.com/free-auto-captions-youtube-shorts.html)
- [Word-by-word subtitles in DaVinci Resolve (free version)](https://wordcaps.onkeljaulana.com/davinci-resolve-word-by-word-subtitles.html)
- [Word-by-word captions in Premiere Pro](https://wordcaps.onkeljaulana.com/premiere-pro-word-by-word-captions.html)
- [Burn subtitles into a video for free (no watermark)](https://wordcaps.onkeljaulana.com/burn-subtitles-into-video-free.html)
- [Karaoke style captions (highlight each word as it is spoken)](https://wordcaps.onkeljaulana.com/karaoke-style-captions.html)
- [Best offline subtitle generators for Windows (no upload)](https://wordcaps.onkeljaulana.com/offline-subtitle-generator.html)
- [CapCut auto captions not working? 8 fixes](https://wordcaps.onkeljaulana.com/capcut-auto-captions-not-working.html)
- [How to import an SRT file into CapCut](https://wordcaps.onkeljaulana.com/import-srt-into-capcut.html)
- [How to shift subtitle timing (SRT offset): 5 free ways](https://wordcaps.onkeljaulana.com/shift-subtitle-timing.html)
- [AutoSubs stays "Disconnected" in DaVinci Resolve – what works right now](https://wordcaps.onkeljaulana.com/autosubs-disconnected-davinci-resolve.html)
- [Subtitle Edit: word-by-word and karaoke highlight captions](https://wordcaps.onkeljaulana.com/subtitle-edit-word-by-word-karaoke.html)
- [Auto captions for long videos and many files – offline](https://wordcaps.onkeljaulana.com/long-video-batch-auto-captions-offline.html)
- [Auto captions for Instagram Reels: free ways, word by word](https://wordcaps.onkeljaulana.com/auto-captions-instagram-reels.html)
- [Free browser tools: subtitle converter (SRT/VTT/ASS), safe zone checker, timers](https://wordcaps.onkeljaulana.com/tools/)

## About this repository
This repository only hosts the website (GitHub Pages). The current app, WordCaps 2, is closed-source and sold on Gumroad. It is not related to other open-source projects named "wordcaps".

## Free tools: one list for everything

`tools/tools.json` is the single source for the tool overview (`tools/index.html`: search, categories) and for the "More free tools" block at the end of every tool page. Only tools with `"status": "live"` are linked.

- New or changed tool: edit `tools/tools.json`, then run `node scripts/build-tools.mjs`.
- Check before every PR: `node --test` (tools.json matches the pages, generated blocks are current, no dead internal links). No dependencies needed.
