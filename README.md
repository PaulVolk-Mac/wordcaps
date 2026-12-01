# WordCaps 2 – offline word-by-word auto captions for Windows

**WordCaps 2** is a Windows app that adds word-by-word auto captions to your videos (TikTok, YouTube Shorts, Instagram Reels). It runs **offline on your PC**, with **no subscription, no account and no upload of your video**.

- Website & FAQ: https://paulvolk-mac.github.io/wordcaps/
- Buy (Gumroad, $16.49 once; tax, if applicable, is added at checkout): https://volkster45.gumroad.com/l/ofhrrc

## What it does (version 1.0.1)
- Speech recognition runs on your PC (Whisper small). Your video stays on the PC.
- German and English (other languages are not promised).
- Check and fix the lines before you save; dictionary for brand names.
- Line length “normal” or short lines for Shorts (1–3 words).
- Export SRT and VTT, optionally an MP4 with burned-in captions in five looks: Clean, Word by word, Pop-in, Marker, Bar.
- Windows 10/11, 64-bit. No graphics card needed.
- Without a license key: all features, no watermark, no account, videos up to 30 seconds. [Download the free trial](https://github.com/PaulVolk-Mac/wordcaps/releases/download/wc2-trial-v1.0.2/WordCaps2_1.0.2_portable.zip) (ZIP, about 508 MB).
- License activation needs the internet once; afterwards the full version works offline. A license check runs at most every 14 days. Being offline never locks the app.

## Earlier version
WordCaps Studio (sometimes called WordCaps 1) is a separate, earlier app. It remains available on [itch.io](https://jaulana.itch.io/wordcaps) and the previous Gumroad page.

## Guides
- [How to make word-by-word captions (all ways)](https://paulvolk-mac.github.io/wordcaps/how-to-make-word-by-word-captions.html)
- [WordCaps 2 vs CapCut auto captions](https://paulvolk-mac.github.io/wordcaps/wordcaps-vs-capcut.html)
- [CapCut auto captions without Pro: 3 ways](https://paulvolk-mac.github.io/wordcaps/capcut-auto-captions-without-pro.html)
- [Free & offline Submagic alternatives](https://paulvolk-mac.github.io/wordcaps/submagic-alternative.html)
- [Free auto captions for YouTube Shorts](https://paulvolk-mac.github.io/wordcaps/free-auto-captions-youtube-shorts.html)
- [Word-by-word subtitles in DaVinci Resolve (free version)](https://paulvolk-mac.github.io/wordcaps/davinci-resolve-word-by-word-subtitles.html)
- [Word-by-word captions in Premiere Pro](https://paulvolk-mac.github.io/wordcaps/premiere-pro-word-by-word-captions.html)
- [Burn subtitles into a video for free (no watermark)](https://paulvolk-mac.github.io/wordcaps/burn-subtitles-into-video-free.html)
- [Karaoke style captions (highlight each word as it is spoken)](https://paulvolk-mac.github.io/wordcaps/karaoke-style-captions.html)
- [Best offline subtitle generators for Windows (no upload)](https://paulvolk-mac.github.io/wordcaps/offline-subtitle-generator.html)
- [CapCut auto captions not working? 8 fixes](https://paulvolk-mac.github.io/wordcaps/capcut-auto-captions-not-working.html)
- [How to import an SRT file into CapCut](https://paulvolk-mac.github.io/wordcaps/import-srt-into-capcut.html)
- [How to shift subtitle timing (SRT offset): 5 free ways](https://paulvolk-mac.github.io/wordcaps/shift-subtitle-timing.html)
- [AutoSubs stays "Disconnected" in DaVinci Resolve – what works right now](https://paulvolk-mac.github.io/wordcaps/autosubs-disconnected-davinci-resolve.html)
- [Subtitle Edit: word-by-word and karaoke highlight captions](https://paulvolk-mac.github.io/wordcaps/subtitle-edit-word-by-word-karaoke.html)
- [Auto captions for long videos and many files – offline](https://paulvolk-mac.github.io/wordcaps/long-video-batch-auto-captions-offline.html)
- [Auto captions for Instagram Reels: free ways, word by word](https://paulvolk-mac.github.io/wordcaps/auto-captions-instagram-reels.html)
- [Free browser tools: subtitle converter (SRT/VTT/ASS), safe zone checker, timers](https://paulvolk-mac.github.io/wordcaps/tools/)

## About this repository
This repository only hosts the website (GitHub Pages). The current app, WordCaps 2, is closed-source and sold on Gumroad. It is not related to other open-source projects named "wordcaps".

## Free tools: one list for everything

`tools/tools.json` is the single source for the tool overview (`tools/index.html`: search, categories) and for the "More free tools" block at the end of every tool page. Only tools with `"status": "live"` are linked.

- New or changed tool: edit `tools/tools.json`, then run `node scripts/build-tools.mjs`.
- Check before every PR: `node --test` (tools.json matches the pages, generated blocks are current, no dead internal links). No dependencies needed.
