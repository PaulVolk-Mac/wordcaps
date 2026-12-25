"""E2E test for tools/srt-word-splitter (Playwright, Edge headless, file:// – no server).

    python tests/e2e/test_srt_word_splitter.py [--channel msedge|chromium] [--shots <dir>]

Checks at 1280 px and 390 px: title + h1, 0 pageerror / console.error, no horizontal scroll, file drop ->
one caption per word, 2/3 words, even timing, upper case + no punctuation, VTT/ASS output, download,
warning for captions that flash by, Clear, settings survive a reload, tap targets on the phone, screenshots.
External requests are blocked and counted; the page must not make any.
"""
import argparse, os, pathlib, tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PAGE = (ROOT / "tools" / "srt-word-splitter" / "index.html").as_uri()

ap = argparse.ArgumentParser()
ap.add_argument("--channel", default="msedge")
ap.add_argument("--shots", default=str(ROOT / "tests" / "e2e" / "_shots"))
a = ap.parse_args()
os.makedirs(a.shots, exist_ok=True)
ok = fail = 0

SRT = ("1\n00:00:01,000 --> 00:00:03,000\nOkay, so this is\nthe bar.\n\n"
       "2\n00:00:04,000 --> 00:00:06,000\nIt's really good!\n")
FAST = "1\n00:00:01,000 --> 00:00:01,400\none two three four five six\n"


BEACON = "https://static.cloudflareinsights.com/beacon.min.js"

def t(name, cond, info: object = ""):
    global ok, fail
    if cond:
        ok += 1
    else:
        fail += 1
        print("FAIL", name, info)


tmp = pathlib.Path(tempfile.mkdtemp(prefix="wordsplit_e2e_"))
(tmp / "bar review.srt").write_text(SRT, encoding="utf-8")

with sync_playwright() as p:
    b = p.chromium.launch(channel=None if a.channel == "chromium" else a.channel, headless=True)
    for w, h in ((1280, 900), (390, 844)):
        ctx = b.new_context(viewport={"width": w, "height": h}, accept_downloads=True, has_touch=(w == 390))
        pg = ctx.new_page()
        errs, ext = [], []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)

        def route(r):
            # The cookieless visit counter is the one allowed request; it is blocked here and not counted.
            if r.request.url.startswith(BEACON):
                r.abort()
                return
            if r.request.url.startswith("file:"):
                r.continue_()
            else:
                ext.append(r.request.url)
                r.abort()
        pg.route("**/*", route)
        pg.goto(PAGE)
        tag = f"[{w}]"
        out = lambda: pg.input_value("#out")
        scroll_ok = lambda: pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth")

        t(tag + " title", "SRT Word Splitter" in pg.title(), pg.title())
        t(tag + " h1", "SRT Word Splitter" in pg.inner_text("h1"))
        t(tag + " download disabled at start", pg.is_disabled("#dl"))
        t(tag + " no horizontal scroll (empty)", scroll_ok())

        pg.set_input_files("#file", str(tmp / "bar review.srt"))
        pg.wait_for_function("document.getElementById('out').value.length>0")
        o = out()
        t(tag + " file name shown", pg.inner_text("#fname") == "bar review.srt", pg.inner_text("#fname"))
        t(tag + " detected SRT", "SRT detected" in pg.inner_text("#detected"))
        t(tag + " 9 captions", o.count("-->") == 9, o.count("-->"))
        t(tag + " first word alone", o.startswith("1\n00:00:01,000 --> "), o[:60])
        t(tag + " line ends where it ended", "00:00:03,000\nbar.\n" in o, o)
        t(tag + " second line starts at its own time", "\n00:00:04,000 --> " in o)
        t(tag + " stats", "2 subtitles" in pg.inner_text("#stats") and "9 captions" in pg.inner_text("#stats"), pg.inner_text("#stats"))
        t(tag + " message says estimated", "estimated" in pg.inner_text("#msg"), pg.inner_text("#msg"))

        pg.click("#sizes [data-n='3']")
        o = out()
        t(tag + " 3 words", o.count("-->") == 3 and "Okay, so this\n" in o and "is the bar.\n" in o and "It's really good!\n" in o, o)
        t(tag + " tile state", pg.get_attribute("#sizes [data-n='3']", "aria-checked") == "true"
          and pg.get_attribute("#sizes [data-n='1']", "aria-checked") == "false")
        pg.click("#sizes [data-n='2']")
        t(tag + " 2 words", out().count("-->") == 5, out())

        pg.click("#sizes [data-n='1']")
        pg.click("#modes [data-m='even']")
        o = out()
        t(tag + " even timing", "00:00:04,000 --> 00:00:04,667\nIt's\n" in o, o)
        pg.click("#up")
        pg.click("#np")
        o = out()
        t(tag + " upper + no punctuation", "\nOKAY\n" in o and "\nBAR\n" in o and "\nIT'S\n" in o and "GOOD!" not in o, o)
        t(tag + " toggle state", pg.get_attribute("#up", "aria-pressed") == "true")

        pg.click("#fmts [data-f='vtt']")
        t(tag + " vtt", out().startswith("WEBVTT\n\n00:00:01.000 --> "), out()[:50])
        t(tag + " button label", pg.inner_text("#dlt") == "Download .vtt")
        pg.click("#fmts [data-f='ass']")
        t(tag + " ass", "Dialogue: 0,0:00:01.00," in out() and "PlayResY: 1920" in out())
        with pg.expect_download() as dl:
            pg.click("#dl")
        t(tag + " download name", dl.value.suggested_filename == "bar review_words.ass", dl.value.suggested_filename)
        saved = pathlib.Path(dl.value.path()).read_text(encoding="utf-8")
        t(tag + " download = shown text", saved == out())

        pg.reload()
        t(tag + " settings survive reload", pg.get_attribute("#fmts [data-f='ass']", "aria-pressed") == "true"
          and pg.get_attribute("#modes [data-m='even']", "aria-pressed") == "true"
          and pg.get_attribute("#up", "aria-pressed") == "true")
        pg.click("#up")
        pg.click("#np")
        pg.click("#modes [data-m='len']")
        pg.click("#fmts [data-f='srt']")

        pg.fill("#inp", FAST)
        pg.wait_for_function("document.getElementById('msg').textContent.includes('flash')")
        t(tag + " warns about captions that flash by", "2 or 3 words" in pg.inner_text("#msg"), pg.inner_text("#msg"))
        pg.fill("#inp", "just some notes, no subtitles")
        pg.wait_for_function("document.getElementById('detected').textContent==='not recognised'")
        t(tag + " not recognised", pg.is_disabled("#dl") and "No subtitles found" in pg.inner_text("#msg"))
        pg.click("#clr")
        t(tag + " clear", pg.input_value("#inp") == "" and out() == "" and pg.is_disabled("#dl")
          and "Drop a subtitle file" in pg.inner_text("#fname"))

        pg.goto(PAGE + "#demo")
        pg.reload()  # only the hash changed, so the page has to load again to read it
        pg.wait_for_function("document.getElementById('out').value.length>0")
        t(tag + " no horizontal scroll (filled)", scroll_ok())
        if w == 390:
            small = pg.evaluate("""[...document.querySelectorAll('main button, main a, .theme button')]
              .filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.trim().slice(0,20),Math.round(r.width),Math.round(r.height)]})
              .filter(x=>x[2]<44)""")
            t(tag + " tap targets >= 44 px high", not small, small)
        pg.screenshot(path=os.path.join(a.shots, f"srt_word_splitter_{w}.png"), full_page=True)
        t(tag + " no page errors", not errs, errs)
        t(tag + " nothing is requested from outside", not ext, ext)
        ctx.close()
    b.close()

print(f"srt-word-splitter e2e: {ok} OK, {fail} FAIL")
raise SystemExit(1 if fail else 0)
