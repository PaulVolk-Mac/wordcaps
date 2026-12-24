"""E2E test for old subtitle encodings (Playwright, Chrome headless, file:// - no server).

    python tests/e2e/test_srt_to_utf8.py [--channel chrome|msedge|chromium] [--shots <dir>]

1. tools/subtitle-encoding.js in the browser: own sentences in 27 languages, each saved in its old encoding.
2. tools/srt-to-utf-8 at 1280 and 390 px: folder with 200 files, source for all and per file, BOM, ZIP, single file, drop
   (the dropped folder on a local port).
3. tools/subtitle-converter and tools/srt-word-splitter: old files come out right, UTF-8 files show no extra row.
External requests are blocked and counted; the new page must not make any.
"""
import argparse, functools, http.server, os, pathlib, tempfile, threading, zipfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
ap = argparse.ArgumentParser()
ap.add_argument("--channel", default="chrome")
ap.add_argument("--shots", default=str(ROOT / "tests" / "e2e" / "_shots"))
a = ap.parse_args()
os.makedirs(a.shots, exist_ok=True)
ok = fail = 0


BEACON = "https://static.cloudflareinsights.com/beacon.min.js"

def t(name, cond, info: object = ""):
    global ok, fail
    if cond:
        ok += 1
    else:
        fail += 1
        print("FAIL", name, info)


SURE, ASK = True, False  # ASK: the page has to ask for a look
LANG = {
    "en": ("cp1252", SURE, "We met at the café.\nI don’t think it’s a good idea…\n– What do you want from me?"),
    "en-gbp": ("cp1252", SURE, "He owes me £20.\nI don’t think so…"),
    "en-half": ("cp1252", SURE, "It’s 2½ miles from here.\nThat’s £5 a day.\nWhat do you want?"),
    "fr-15": ("iso8859_15", SURE, "Ma sœur a le cœur brisé.\nÇa coûte 100 €.\nOù étais-tu hier soir ?"),
    "es-15": ("iso8859_15", SURE, "¿Dónde está el niño?\nMe debes 100 €."),
    "it-15": ("iso8859_15", SURE, "Perché non è venuto?\nSono 100 €."),
    "fi-15": ("iso8859_15", SURE, "Missä sinä olet?\nKäytkö šakkia?\nSe maksaa 100 €."),
    "et": ("cp1257", SURE, "Unustasin võtmed kööki.\nKas sa nägid punast autot?\nŠokolaad on siin."),
    "sl": ("cp1250", SURE, "Ne vem, kje je moj brat.\nPolicija nas išče.\nKljuče sem pozabil v kuhinji."),
    "de": ("cp1252", SURE, "Warum hörst du mir nie zu?\nWir müssen los, der Zug fährt gleich."),
    "fr": ("cp1252", SURE, "Où étais-tu hier soir ?\nJe t’ai attendu près de la gare…\nÇa ne fait rien, viens là."),
    "es": ("cp1252", SURE, "¿Dónde está el niño?\nMañana salimos temprano.\nNo sé qué decirte."),
    "pt": ("cp1252", SURE, "Não acredito em você.\nAmanhã vamos à praia com as crianças."),
    "it": ("cp1252", SURE, "Perché non è venuto?\nÈ già tardi, andiamo."),
    "nl": ("cp1252", SURE, "Eén ding is zeker.\nHij is niet geïnteresseerd in wat we zijn."),
    "sv": ("cp1252", SURE, "Var är nyckeln?\nJag såg honom på båten i går."),
    "no": ("cp1252", SURE, "Hvor er nøkkelen?\nJeg så ham på båten i går."),
    "fi": ("cp1252", SURE, "Missä avain on?\nNäin hänet eilen laivalla.\nLähdetään täältä."),
    "pl": ("cp1250", SURE, "Gdzie jest klucz?\nWidziałem go wczoraj na łodzi.\nMusimy już iść."),
    "pl-iso": ("iso8859_2", SURE, "Widziałem ją wczoraj, śpiącą na łodzi.\nMusimy już iść, robi się ciemno."),
    "cs": ("cp1250", SURE, "Kde je ten klíč?\nVčera jsem ho viděl na lodi.\nMusíme jít, než přijde déšť."),
    "hu": ("cp1250", SURE, "Hol van a kulcs?\nTegnap láttam őt a hajón.\nMennünk kell, és hűvös van."),
    "ro": ("cp1250", SURE, "L-am văzut ieri pe corabie.\nTrebuie să plecăm, se face întuneric şi ne aşteaptă toţi."),
    "hr": ("cp1250", SURE, "Gdje je ključ?\nJučer sam ga vidio na brodu.\nMoramo ići, čekaju nas."),
    "el": ("cp1253", SURE, "Πού είναι το κλειδί;\nΤον είδα χθες στο πλοίο.\nΆσε με ήσυχο, πρέπει να φύγουμε."),
    "el-iso": ("iso8859_7", SURE, "Πού είναι το κλειδί;\nΤον είδα χθες στο πλοίο.\nΆσε με ήσυχο, πρέπει να φύγουμε."),
    "ru": ("cp1251", SURE, "Где ключ?\nЯ видел его вчера на корабле.\nНам пора идти, уже темнеет."),
    "ru-koi8": ("koi8_r", SURE, "Где ключ?\nЯ видел его вчера на корабле.\nНам пора идти, уже темнеет."),
    "tr": ("cp1254", SURE, "Onu dün gemide gördüm.\nGitmemiz gerekiyor, hava kararıyor, çok geç oldu şimdi."),
    "lt": ("cp1257", SURE, "Kur yra raktas?\nAš jį mačiau vakar laive.\nMums reikia eiti, žmonės mūsų laukia."),
    "he": ("cp1255", SURE, "איפה המפתח?\nראיתי אותו אתמול על הסיפון.\nאני לא יודע מה זה."),
    "ar": ("cp1256", SURE, "أين المفتاح؟\nرأيته أمس على السفينة.\nأنا لا أعرف ما هذا، يجب أن نذهب."),
    "ja": ("cp932", ASK, "鍵はどこですか。\n昨日、船で彼を見ました。\n行かなければなりません。"),
    "zh": ("gb18030", ASK, "钥匙在哪里？\n我昨天在船上看见他了。\n我们得走了。"),
    "zh-tw": ("big5", ASK, "鑰匙在哪裡？\n我昨天在船上看見他了。\n我們得走了。"),
    "ko": ("cp949", ASK, "열쇠가 어디 있어?\n어제 배에서 그를 봤어.\n우리는 가야 해."),
    "th": ("cp874", ASK, "กุญแจอยู่ที่ไหน\nฉันเห็นเขาบนเรือเมื่อวาน"),
}


def srt(text):
    return "".join(f"{i+1}\r\n00:00:{i*4:02d},000 --> 00:00:{i*4+3:02d},000\r\n{z}\r\n\r\n" for i, z in enumerate(text.split("\n")))


tmp = pathlib.Path(tempfile.mkdtemp(prefix="srt_utf8_e2e_"))
lib = tmp / "Shows"
SRC = {}  # path in the ZIP -> expected text


def put(rel, enc, text):
    p = lib / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(srt(text).encode(enc))
    SRC["Shows/" + rel] = (enc, srt(text))


put("Lupin/English.srt", "utf-8", "Where is the key?\nI don’t know.")
put("Dark/English.srt", "utf-8-sig", "Who are you?\nIt’s me.")
for k, (e, _, x) in LANG.items():
    put(f"World/{k}.srt", e, x)
put("Short/yes.el.srt", "cp1253", "Ναι.")
put("Wide/sr.srt", "utf-16", "Где је кључ?")
n = 0
while len(SRC) < 200:
    n += 1
    put(f"Σειρά/Season 1/S01E{n:03d}.el.srt", "cp1253" if n % 2 else "iso8859_7", LANG["el"][2])
(lib / "Lupin" / "cover.jpg").write_bytes(b"\xff\xd8\xff")
(lib / "Lupin" / "vob.sub").write_bytes(b"\x00\x00\x01\xba" * 50)
HAND = {"World/zh.srt": "gb18030"}


def page(b, slug, w=1280, h=900):
    ctx = b.new_context(viewport={"width": w, "height": h}, accept_downloads=True, has_touch=(w == 390), color_scheme="light")
    pg = ctx.new_page()
    pg.errs, pg.ext = [], []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("console", lambda m: pg.errs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)

    def route(r):
        # The cookieless visit counter is the one allowed request; it is blocked here and not counted.
        if r.request.url.startswith(BEACON):
            r.abort()
            return
        if r.request.url.startswith(("file:", "blob:", "data:")):
            r.continue_()
        else:
            pg.ext.append(r.request.url)
            r.abort()
    pg.route("**/*", route)
    pg.goto((ROOT / "tools" / slug / "index.html").as_uri())
    return pg


def download(pg):
    with pg.expect_download() as d:
        pg.click("#dl")
    p = tmp / ("out_" + d.value.suggested_filename)
    d.value.save_as(p)
    return d.value.suggested_filename, p


fits = "document.documentElement.scrollWidth<=window.innerWidth"
with sync_playwright() as p:
    b = p.chromium.launch(channel=None if a.channel == "chromium" else a.channel, headless=True)

    pg = page(b, "srt-to-utf-8")
    for k, (e, sure, x) in LANG.items():
        r = pg.evaluate("a=>decodeSub(new Uint8Array(a))", list(srt(x).encode(e)))
        t(f"decode {k}", r["text"] == srt(x), (r["enc"], r["text"][30:60]))
        t(f"certain {k}", r["sure"] == sure, r)

    # almost only numbers: right letters, but never certain
    r = pg.evaluate("a=>decodeSub(new Uint8Array(a))", list(srt("1974\n100 €").encode("cp1252")))
    t("numbers and one €", "100 €" in r["text"] and not r["sure"], r)
    # 4 MB with 60,000 lines: a second or two, not twenty
    ms = pg.evaluate("()=>{const l=[];for(let i=0;i<60000;i++)l.push(i+'\\n00:00:01,000 --> 00:00:02,000\\nO\\xf9 est la cl\\xe9 '+i+' ?\\n');const b=Uint8Array.from(l.join('\\n'),c=>c.charCodeAt(0)),t=performance.now();readSub('a.srt',b);return performance.now()-t}")
    t("large file is quick", ms < 6000, ms)
    print(f"60,000 lines: {ms:.0f} ms")
    pg.context.close()

    for w, h in ((1280, 900), (390, 844)):
        tag = f"[{w}]"
        pg = page(b, "srt-to-utf-8", w, h)
        t(tag + " nothing listed at the start", pg.is_hidden("#res"))
        t(tag + " no sideways scroll, empty", pg.evaluate(fits))
        pg.screenshot(path=f"{a.shots}/utf8_{w}_start.png")
        pg.screenshot(path=f"{a.shots}/utf8_{w}_page.png", full_page=True)
        pg.set_input_files("#dir", str(lib))
        pg.wait_for_function("document.querySelector('#msg').className==='ok'")
        t(tag + " count", "201 files read, 1 other file ignored" in pg.inner_text("#msg"), pg.inner_text("#msg"))
        rows = pg.locator("#list > li")
        t(tag + " first 100 rows", rows.count() == 100, rows.count())
        doubt = pg.locator("#list > li.doubt")
        first = [rows.nth(i).get_attribute("class") for i in range(8)]
        t(tag + " uncertain files on top", first[:6] == ["doubt"] * 6 and first[6] != "doubt", (first, doubt.count()))
        t(tag + " no sideways scroll, list", pg.evaluate(fits))
        pg.screenshot(path=f"{a.shots}/utf8_{w}_list.png", full_page=False)
        pg.locator("#res").scroll_into_view_if_needed()
        pg.evaluate("document.querySelector('#res').scrollIntoView()")
        pg.screenshot(path=f"{a.shots}/utf8_{w}_list2.png")
        # the short Greek file was read as Western: fix it by hand and see the preview change
        short = pg.locator("#list > li", has_text="yes.el.srt")
        t(tag + " short file guessed wrong", "Ναι" not in short.inner_text(), short.inner_text())
        short.locator("select").select_option("windows-1253")
        t(tag + " short file fixed by hand", "Ναι." in short.inner_text() and "Read as Greek" in short.inner_text(), short.inner_text())
        pg.focus("#more")
        pg.keyboard.press("Enter")
        t(tag + " focus on the first new row", pg.evaluate("document.activeElement===document.querySelectorAll('#list > li')[100]"), pg.evaluate("document.activeElement.tagName"))
        t(tag + " all rows after one more click", rows.count() == 200 or pg.is_visible("#more"), rows.count())
        name, z = download(pg)
        t(tag + " zip name", name == "subtitles_utf-8.zip", name)
        with zipfile.ZipFile(z) as q:
            t(tag + " zip intact", q.testzip() is None)
            t(tag + " same folders and names", sorted(q.namelist()) == sorted(SRC), sorted(set(q.namelist()) ^ set(SRC))[:4])
            for path, (e, text) in SRC.items():
                raw = q.read(path)
                if e.startswith("utf-8"):
                    t(tag + " untouched " + path, raw == (tmp / path).read_bytes())
                elif raw[:3] != b"\xef\xbb\xbf" or raw[3:6] == b"\xef\xbb\xbf" or raw[3:].decode("utf-8") != text:
                    t(tag + " content " + path, False, raw[:60])
            t(tag + " all contents checked", True)
        # one source for all: ISO-8859-7 turns the Greek Ά of windows-1253 into a quote mark
        pg.select_option("#all", "iso-8859-7")
        pg.uncheck("#bom", force=True)
        name, z = download(pg)
        with zipfile.ZipFile(z) as q:
            odd, even = (q.read(f"Shows/Σειρά/Season 1/S01E00{i}.el.srt").decode("utf-8") for i in (1, 2))
            t(tag + " source for all", "’σε με" in odd and "Άσε με" in even, odd[60:])
            t(tag + " BOM off", not even.startswith("\ufeff"))
            t(tag + " UTF-8 file untouched by source for all", q.read("Shows/Lupin/English.srt") == (lib / "Lupin/English.srt").read_bytes())
        pg.click("#clr")
        t(tag + " cleared", pg.is_hidden("#res"))
        # one file comes back as .srt
        pg.set_input_files("#file", str(lib / "World" / "el.srt"))
        pg.wait_for_selector("#list > li")
        t(tag + " no empty more button", pg.is_hidden("#more"))
        t(tag + " button for one file", pg.inner_text("#dlt") == "Download .srt", pg.inner_text("#dlt"))
        pg.check("#bom", force=True)
        name, f = download(pg)
        t(tag + " one file direct", name == "el.srt" and f.read_bytes() == b"\xef\xbb\xbf" + srt(LANG["el"][2]).encode("utf-8"), name)
        pg.click("#clr")
        pg.set_input_files("#file", str(lib / "Lupin" / "English.srt"))
        pg.wait_for_selector("#list > li")
        t(tag + " one good file: nothing to do", pg.is_disabled("#dl") and "UTF-8 already" in pg.inner_text("#sum"), pg.inner_text("#sum"))
        pg.click("#clr")
        # a damaged UTF-8 file: say so instead of "nothing to convert"
        bad = tmp / "damaged.srt"
        bad.write_bytes(srt(LANG["fr"][2]).encode("utf-8") * 3 + "Żółw śpi.".encode("cp1250"))
        pg.set_input_files("#file", str(bad))
        pg.wait_for_selector("#list > li")
        s = pg.inner_text("#sum")
        t(tag + " damaged file: says it is damaged", "damaged" in s and "nothing to convert" not in s, s)
        t(tag + " damaged file: summary fits", pg.evaluate(fits))
        pg.click("#clr")
        # two drops in a row, same name: two different paths in the ZIP
        pg.evaluate("""()=>{for(const x of ['caf\\xe9 one','caf\\xe9 number two']){const d=new DataTransfer();
          d.items.add(new File([Uint8Array.from('1\\n00:00:01,000 --> 00:00:02,000\\n'+x+'\\n',c=>c.charCodeAt(0))],'English.srt'));
          document.dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))}}""")
        pg.wait_for_function("document.querySelectorAll('#list > li').length===2")
        names = pg.locator("#list .nm b").all_inner_texts()
        t(tag + " two drops: different names", sorted(names) == ["English (2).srt", "English.srt"], names)
        pg.click("#clr")
        # drop
        pg.evaluate("""a=>{const d=new DataTransfer();d.items.add(new File([new Uint8Array(a)],'drop.srt'));
          document.dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))}""", list(srt(LANG["ro"][2]).encode("cp1250")))
        pg.wait_for_selector("#list > li")
        t(tag + " drop", "Trebuie să plecăm" in pg.inner_text("#list") and "windows-1250" in pg.inner_text("#list .st2"), pg.inner_text("#list")[:90])
        if w == 390:
            small = pg.evaluate("[...document.querySelectorAll('button,select,.buy a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent.slice(0,30))")
            t(tag + " tap targets", not small, small)
        t(tag + " no page errors", not pg.errs, pg.errs)
        t(tag + " no request leaves the page", not pg.ext, pg.ext)
        pg.context.close()

    # a real folder dropped from the file manager: subfolders and more than 100 files in one folder.
    # Chrome does not open dropped folders on file:// pages, so this part runs on a local port.
    handler = functools.partial(type("Quiet", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *x: None}), directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    pg = b.new_context(viewport={"width": 1280, "height": 900}, accept_downloads=True).new_page()
    pg.goto(f"http://127.0.0.1:{srv.server_port}/tools/srt-to-utf-8/")
    cdp = pg.context.new_cdp_session(pg)
    for ev in ("dragEnter", "dragOver", "drop"):
        cdp.send("Input.dispatchDragEvent", {"type": ev, "x": 400, "y": 240, "data": {"items": [], "files": [str(lib)], "dragOperationsMask": 1}})
    pg.wait_for_function("['ok','bad'].includes(document.querySelector('#msg').className)")
    t("folder dropped", "201 files read, 1 other file ignored" in pg.inner_text("#msg"), pg.inner_text("#msg"))
    if pg.is_visible("#dl"):
        _, z = download(pg)
        with zipfile.ZipFile(z) as q:
            t("folder dropped: same paths", sorted(q.namelist()) == sorted(SRC), sorted(set(q.namelist()) ^ set(SRC))[:4])
    pg.context.close()
    srv.shutdown()

    # stage 1: the two existing tools
    many = [str(lib / "World" / f"{k}.srt") for k in ("fr", "el", "el-iso", "ro", "no")]
    for w in (1280, 390):
        pg = page(b, "subtitle-converter", w)
        pg.locator("#fmts > *", has_text="SRT").first.click()
        pg.set_input_files("#file", str(lib / "Dark" / "English.srt"))
        pg.wait_for_function("document.querySelector('#out').value.includes('Who are you')")
        t(f"[{w}] converter: UTF-8 shows no extra row", pg.is_hidden("#encrow"))
        pg.set_input_files("#file", str(lib / "World" / "el.srt"))
        pg.wait_for_selector("#encrow:not([hidden])")
        t(f"[{w}] converter: says how it read", "Read as Greek (windows-1253)" in pg.inner_text("#encrow"), pg.inner_text("#encrow"))
        t(f"[{w}] converter: text right", "Άσε με ήσυχο" in pg.input_value("#out"))
        pg.screenshot(path=f"{a.shots}/converter_{w}.png")
        pg.select_option("#enc", "iso-8859-7")
        t(f"[{w}] converter: by hand", "’σε με" in pg.input_value("#out") and "ISO-8859-7".lower() in pg.inner_text("#enctx").lower(), pg.inner_text("#enctx"))
        pg.set_input_files("#file", many)
        pg.wait_for_function("document.querySelector('#fname').textContent.startsWith('5 files')")
        t(f"[{w}] converter: 5 files", "5 of 5 files" in pg.inner_text("#enctx"), pg.inner_text("#enctx"))
        _, z = download(pg)
        with zipfile.ZipFile(z) as q:
            for k in ("fr", "el", "el-iso", "ro", "no"):
                got = q.read(k + ".srt").decode("utf-8")
                t(f"[{w}] converter zip {k}", all(x in got for x in LANG[k][2].split("\n")), got[:80])
        # one file read with certainty, one not: the list changes only the second one
        pg.set_input_files("#file", [str(lib / "World" / "fr.srt"), str(lib / "Short" / "yes.el.srt")])
        pg.wait_for_function("document.querySelector('#fname').textContent.startsWith('2 files')")
        t(f"[{w}] converter: says which file the list changes", "changes only yes.el.srt" in pg.inner_text("#enctx"), pg.inner_text("#enctx"))
        t(f"[{w}] converter: fits with two files", pg.evaluate(fits))
        pg.screenshot(path=f"{a.shots}/converter_{w}_mixed.png")
        pg.select_option("#enc", "windows-1253")
        _, z = download(pg)
        with zipfile.ZipFile(z) as q:
            t(f"[{w}] converter: certain file untouched", "Où étais-tu" in q.read("fr.srt").decode("utf-8"), q.read("fr.srt").decode("utf-8")[30:60])
            t(f"[{w}] converter: uncertain file changed", "Ναι." in q.read("yes.el.srt").decode("utf-8"))
        pg.set_input_files("#file", str(lib / "World" / "el.srt"))
        pg.wait_for_function("document.querySelector('#fname').textContent==='el.srt'")
        pg.fill("#inp", srt("typed by hand"))
        t(f"[{w}] converter: row gone after typing", pg.is_hidden("#encrow"))
        t(f"[{w}] converter: fits, no errors", pg.evaluate(fits) and not pg.errs, pg.errs)
        pg.context.close()
        pg = page(b, "srt-word-splitter", w)
        pg.set_input_files("#file", str(lib / "Lupin" / "English.srt"))
        pg.wait_for_function("document.querySelector('#out').value.includes('Where')")
        t(f"[{w}] splitter: UTF-8 shows no extra row", pg.is_hidden("#encrow"))
        pg.set_input_files("#file", str(lib / "Short" / "yes.el.srt"))
        pg.wait_for_selector("#encrow:not([hidden])")
        t(f"[{w}] splitter: asks when unsure", "Probably" in pg.inner_text("#enctx"), pg.inner_text("#enctx"))
        pg.select_option("#enc", "windows-1253")
        t(f"[{w}] splitter: by hand", "Ναι." in pg.input_value("#out"))
        pg.screenshot(path=f"{a.shots}/splitter_{w}.png")
        pg.click("#clr")
        t(f"[{w}] splitter: clear hides the row, fits, no errors", pg.is_hidden("#encrow") and pg.evaluate(fits) and not pg.errs, pg.errs)
        pg.context.close()
    print(f"{ok} ok, {fail} failed, screenshots in {a.shots}", flush=True)
    b.close()
raise SystemExit(1 if fail else 0)
