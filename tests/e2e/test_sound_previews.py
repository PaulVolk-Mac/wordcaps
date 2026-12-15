"""E2E test for the two sound pack preview pages (Playwright, Edge headless, file:// – no server).

    python tests/e2e/test_sound_previews.py [--channel msedge|chromium] [--shots <dir>]

Checks for tools/seamless-ambience-loops-preview and tools/retro-8bit-sfx-preview at 1280 px and 390 px:
title + one h1, 0 pageerror / console.error, no horizontal scroll, nothing plays on load,
every preview MP3 loads (duration), the buy links point to the real itch.io pages,
"play all" starts and highlights the first card, a card click stops the other player,
a second click pauses. External requests (Cloudflare beacon) are blocked and only counted.
"""
import argparse, os, sys, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
PAGES = {
    "seamless-ambience-loops-preview": {
        "title": "Seamless Ambience Loops", "cards": 7, "itch": "https://jaulana.itch.io/sleep-ambience-loops",
        "all": (70, 72), "card": (19, 21),
    },
    "retro-8bit-sfx-preview": {
        "title": "Retro 8-Bit SFX", "cards": 9, "itch": "https://jaulana.itch.io/retro-8bit-sfx",
        "all": (29, 31), "card": (1, 9),
    },
}

ap = argparse.ArgumentParser()
ap.add_argument("--channel", default="msedge")
ap.add_argument("--shots", default=str(ROOT / "tests" / "e2e" / "_shots"))
a = ap.parse_args()
os.makedirs(a.shots, exist_ok=True)
ok = fail = 0


def t(name, cond, info: object = ""):
    global ok, fail
    if cond:
        ok += 1
    else:
        fail += 1
        print("FAIL", name, info)


with sync_playwright() as p:
    b = p.chromium.launch(channel=None if a.channel == "chromium" else a.channel, headless=True,
                          args=["--autoplay-policy=user-gesture-required"])
    for slug, want in PAGES.items():
        url = (ROOT / "tools" / slug / "index.html").as_uri()
        for w, h in ((1280, 900), (390, 844)):
            n = f"{slug} {w}"
            ctx = b.new_context(viewport={"width": w, "height": h})
            ext = []
            ctx.route("**/*", lambda r: (ext.append(r.request.url), r.abort()) if r.request.url.startswith("http") else r.continue_())
            pg = ctx.new_page()
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
            pg.goto(url)
            pg.wait_for_load_state("load")
            t(f"{n} title", want["title"] in pg.title(), pg.title())
            t(f"{n} one h1", pg.locator("h1").count() == 1)
            t(f"{n} cards", pg.locator(".loop").count() == want["cards"], pg.locator(".loop").count())
            t(f"{n} no h-scroll", pg.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth"))
            t(f"{n} nothing plays on load", pg.evaluate("[...document.querySelectorAll('audio')].every(x => x.paused)"))
            hrefs = pg.eval_on_selector_all("main a[href*='itch.io']", "els => els.map(e => e.getAttribute('href'))")
            t(f"{n} buy links", hrefs == [want["itch"], want["itch"]], hrefs)
            t(f"{n} buy links open normally", pg.eval_on_selector_all("main a[href*='itch.io']",
              "els => els.every(e => e.rel === 'noopener' && !e.target)"))

            if w == 1280:
                # every preview file loads and has the expected length
                durs = pg.evaluate("""async () => Promise.all([...document.querySelectorAll('audio')].map(x => new Promise(res => {
                    if (x.readyState >= 1) return res(x.duration);
                    x.addEventListener('loadedmetadata', () => res(x.duration), {once: true});
                    x.addEventListener('error', () => res(-1), {once: true});
                    x.preload = 'metadata'; x.load();
                })))""")
                t(f"{n} audio count", len(durs) == want["cards"] + 1, len(durs))
                lo, hi = want["all"]
                t(f"{n} play-all length", lo <= durs[0] <= hi, durs[0])
                lo, hi = want["card"]
                t(f"{n} card lengths", all(lo <= d <= hi for d in durs[1:]), durs[1:])
                pg.reload()
                pg.wait_for_load_state("load")

            allbtn = pg.locator("#allBtn button")
            allbtn.click()
            pg.wait_for_function("document.querySelector('#allBtn audio').currentTime > 0.8", timeout=8000)
            t(f"{n} play all runs", not pg.evaluate("document.querySelector('#allBtn audio').paused"))
            t(f"{n} play all label", (allbtn.get_attribute("aria-label") or "").startswith("Pause"), allbtn.get_attribute("aria-label"))
            t(f"{n} first card highlighted", pg.evaluate("document.querySelector('.loop').classList.contains('on')"))
            t(f"{n} progress bar moves", pg.evaluate("parseFloat(document.querySelector('#allBtn .bar i').style.width) > 0"))
            pg.screenshot(path=os.path.join(a.shots, f"{slug}_{w}_playall.png"), full_page=True)

            card = pg.locator(".loop").nth(2)
            card.locator(".play").click()
            pg.wait_for_function("document.querySelectorAll('.loop audio')[2].currentTime > 0.3", timeout=8000)
            t(f"{n} card plays", not pg.evaluate("document.querySelectorAll('.loop audio')[2].paused"))
            t(f"{n} play all stopped", pg.evaluate("document.querySelector('#allBtn audio').paused"))
            t(f"{n} only this card on", pg.evaluate("[...document.querySelectorAll('.loop')].map(c => c.classList.contains('on')).join()")
              == ",".join("true" if i == 2 else "false" for i in range(want["cards"])))
            card.locator(".play").click()
            pg.wait_for_timeout(200)
            t(f"{n} second click pauses", pg.evaluate("document.querySelectorAll('.loop audio')[2].paused"))
            t(f"{n} label back to play", (card.locator(".play").get_attribute("aria-label") or "").startswith("Play"))

            t(f"{n} no errors", errs == [], errs)
            t(f"{n} only the analytics beacon is external", all("cloudflareinsights" in u for u in ext), ext)
            if w == 390:
                pg.screenshot(path=os.path.join(a.shots, f"{slug}_390.png"), full_page=True)
            ctx.close()
    b.close()

print(f"{ok} OK, {fail} FAIL")
sys.exit(1 if fail else 0)
