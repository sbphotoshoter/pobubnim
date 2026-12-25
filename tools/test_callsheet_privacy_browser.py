# -*- coding: utf-8 -*-
"""Local, isolated synthetic-data regression for the call-sheet privacy patch.
Run: CHROME_BIN=/path/to/chromium python tools/test_callsheet_privacy_browser.py
No external web requests or OS clipboard; Chromium contexts start empty.
"""
import base64
import functools
import io
import json
import os
import threading
import zipfile
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

from playwright.sync_api import sync_playwright
from pypdf import PdfReader

ROOT=Path(__file__).resolve().parents[1]
KEY="pobubnim-callsheet-v1"
LOGO="pobubnim-callsheet-logo"
PRIVATE="+7 000 000-01-11"
CAST="+7 000 000-02-22"
CONTACT="+7 000 000-03-33"
DATA={
    "v":2,"proj":"Учебная смена A","date":"2026-12-24","day":"1","city":"Москва",
    "lat":"55.7558","lng":"37.6173","tz":"3","client":"Пример",
    "sched":[{"t":"09:00","what":"Сбор группы"},{"t":"18:00","what":"Конец смены"}],
    "locs":[{"name":"Учебный павильон","addr":"Example","time":"10:00","how":""}],
    "crew":[{"who":"Тест Оператор","role":"Оператор-постановщик","phone":PRIVATE,"at":"08:30","st":"ok"},
            {"who":"Тест Продюсер","role":"Продюсер","phone":CONTACT,"at":"08:00","st":"sent"}],
    "cast":[{"who":"Тест Актёр","part":"Герой","phone":CAST,"at":"09:00","ready":"10:00","st":"ok"}],
    "scenes":[{"what":"HIDDEN_SCENE","where":"","note":""}],"on":{"cast":True,"scenes":False,"food":False,"qr":True},
    "txt":{"food":"HIDDEN_TEXT"},"notes":"Учебный текст","contact":"Тест Продюсер","noPhones":False,
    "rev":2,"snap":{"crew":{"demo":{"at":"08:00","role":"HIDDEN_HISTORY"}},"locs":[],"sched":[]},"sentAt":"HIDDEN_SENT"
}
def pack(d):
    return base64.urlsafe_b64encode(json.dumps(d,ensure_ascii=False,separators=(",",":")).encode()).decode().rstrip("=")
def unpack(link):
    fragment=link.split("#s=")[1]
    return json.loads(base64.urlsafe_b64decode(fragment+"="*(-len(fragment)%4)))
def raw(page):
    return page.evaluate("(key)=>localStorage.getItem(key)",KEY)
def set_data(page,d):
    page.evaluate("([key,d])=>localStorage.setItem(key,JSON.stringify(d))",[KEY,d])
    page.reload()
    page.wait_for_function("window.PobubnimCallsheet && PobubnimCallsheet.csv")
def docx_text(page):
    data=page.evaluate("""async()=>{const blob=PobubnimDocx.build(document.getElementById('paper'));return [...new Uint8Array(await blob.arrayBuffer())]}""")
    with zipfile.ZipFile(io.BytesIO(bytes(data))) as z:
        return z.read("word/document.xml").decode()
def pdf_text(page):
    pdf=page.pdf(print_background=True,prefer_css_page_size=True)
    parsed=PdfReader(io.BytesIO(pdf))
    assert 1 <= len(parsed.pages) <= 3
    return "\n".join(p.extract_text() or "" for p in parsed.pages)
def no_private(text):
    assert PRIVATE not in text and CAST not in text
def full_private(text):
    assert PRIVATE in text and CAST in text

def main():
    handler=functools.partial(SimpleHTTPRequestHandler,directory=str(ROOT))
    server=ThreadingHTTPServer(("127.0.0.1",0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}"
    url=origin+"/instrumenty/vyzyvnoj-list.html"
    chrome=os.environ.get("CHROME_BIN")
    launch={"headless":True,"args":["--no-sandbox","--disable-dev-shm-usage"]}
    if chrome:launch["executable_path"]=chrome
    errors=[];blocked=[];tests=[]
    def ok(name): tests.append(name);print("OK",name)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**launch)
        def new_context(viewport=None):
            ctx=browser.new_context(viewport=viewport or {"width":1440,"height":1000},reduced_motion="reduce")
            ctx.route("**/*",lambda r:r.continue_() if r.request.url.startswith(origin+"/") else (blocked.append(r.request.url),r.abort())[1])
            ctx.add_init_script("""Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.__testClipboard=text;}}});""")
            p=ctx.new_page();p.on("pageerror",lambda e:errors.append(str(e)))
            p.goto(url);p.wait_for_function("window.PobubnimCallsheet && PobubnimCallsheet.csv")
            return ctx,p
        ctx,page=new_context()
        set_data(page,DATA)
        assert page.locator("#f-proj").input_value()==DATA["proj"]
        full_private(page.locator("#paper").inner_text())
        full_private(page.evaluate("PobubnimCallsheet.csv()"))
        full_private(docx_text(page));full_private(pdf_text(page))
        ok("ordinary preview, CSV, Word and actual PDF contain team contacts")
        page.locator("#f-nophones").check()
        assert page.locator("#btn-share").inner_text()=="Ссылка для клиента"
        no_private(page.locator("#paper").inner_text())
        assert CONTACT in page.locator("#paper").inner_text()
        no_private(page.evaluate("PobubnimCallsheet.chatText()"))
        no_private(page.evaluate("PobubnimCallsheet.csv()"))
        no_private(docx_text(page));no_private(pdf_text(page))
        ok("client preview, chat, CSV, Word and actual PDF omit non-selected contact numbers")
        if os.environ.get("CALLSHEET_QA_DIR"):
            output=Path(os.environ["CALLSHEET_QA_DIR"])
            output.mkdir(parents=True,exist_ok=True)
            page.locator(".paper-col").screenshot(path=str(output/"client-preview.png"))

        page.locator("#f-contact").select_option("")
        assert CONTACT not in page.locator("#paper").inner_text()
        assert CONTACT not in page.evaluate("PobubnimCallsheet.chatText()")
        page.locator("#f-contact").select_option("Тест Продюсер")
        ok("only explicit day contact is included, not automatic first phone")
        page.locator("#f-proj").fill("Учебная смена свежая")
        page.locator("#btn-share").click()
        link=page.evaluate("window.__testClipboard")
        copied=unpack(link)
        assert copied["proj"]=="Учебная смена свежая"
        no_private(json.dumps(copied,ensure_ascii=False))
        for word in ["HIDDEN_SCENE","HIDDEN_TEXT","HIDDEN_HISTORY","HIDDEN_SENT"]:
            assert word not in json.dumps(copied,ensure_ascii=False)
        assert copied["crew"][1]["phone"]==CONTACT
        assert page.evaluate("PobubnimCallsheet.state().crew[0].phone")==PRIVATE
        ok("real share button exports live redacted copy without changing source draft")
        page.wait_for_timeout(500)
        stored=raw(page)
        with page.expect_download() as dl:
            page.locator("#btn-file-save").click()
        backup=json.loads(Path(dl.value.path()).read_text(encoding="utf-8"))
        assert backup["data"]["crew"][0]["phone"]==PRIVATE and backup["data"]["noPhones"]
        ok("actual private JSON backup retains original contacts and client flag")
        page.locator("#f-nophones").uncheck()
        page.once("dialog",lambda d:d.accept())
        page.locator("#btn-share").click()
        full_link=page.evaluate("window.__testClipboard")
        full_private(json.dumps(unpack(full_link),ensure_ascii=False))
        ok("working share link stays full and requires confirmation")
        fresh,q=new_context()
        q.goto(link);q.wait_for_function("window.PobubnimCallsheet && PobubnimCallsheet.csv")
        assert q.locator("#f-proj").input_value()=="Учебная смена свежая"
        no_private(q.locator("#paper").inner_text())
        no_private(raw(q))
        ok("client link opens in empty profile without hidden contacts")
        second,r=new_context()
        other={**DATA,"proj":"Учебная смена B"}
        set_data(r,other);r.wait_for_timeout(500);old=raw(r)
        r.once("dialog",lambda d:d.dismiss())
        r.goto(link);r.wait_for_timeout(500)
        assert r.locator("#f-proj").input_value()==other["proj"] and raw(r)==old
        ok("same-page received link cancel preserves stored draft")
        r.once("dialog",lambda d:d.accept())
        r.goto(link);r.wait_for_function("window.PobubnimCallsheet && document.getElementById('f-proj').value==='Учебная смена свежая'")
        no_private(raw(r))
        ok("confirmed replacement restores received draft")
        # A separate tab has shared localStorage, and prompts before initial script import.
        set_data(r,other);r.wait_for_timeout(500);old=raw(r)
        t=second.new_page();t.on("pageerror",lambda e:errors.append(str(e)));t.once("dialog",lambda d:d.dismiss())
        t.goto(link);t.wait_for_function("window.PobubnimCallsheet && PobubnimCallsheet.csv")
        assert t.locator("#f-proj").input_value()==other["proj"] and raw(t)==old
        ok("new-tab link cancel preserves existing draft")
        # File import equivalent: decline then accept, with a synthetically captured real backup.
        r.once("dialog",lambda d:d.dismiss())
        r.locator("#f-draft-file").set_input_files({"name":"draft.json","mimeType":"application/json","buffer":json.dumps(backup,ensure_ascii=False).encode()})
        r.wait_for_timeout(600);assert raw(r)==old
        r.once("dialog",lambda d:d.accept())
        r.locator("#f-draft-file").set_input_files({"name":"draft.json","mimeType":"application/json","buffer":json.dumps(backup,ensure_ascii=False).encode()})
        r.wait_for_function("window.PobubnimCallsheet && document.getElementById('f-proj').value==='Учебная смена свежая'")
        assert json.loads(raw(r))["crew"][0]["phone"]==PRIVATE
        ok("real private backup import prompts and restores full contacts only after acceptance")
        mobile,m=new_context({"width":375,"height":850});set_data(m,DATA);m.locator("#f-nophones").check()
        assert m.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth+1")
        m.locator("#btn-share").focus();assert m.evaluate("document.activeElement.id")== "btn-share"
        m.keyboard.press("Enter");no_private(json.dumps(unpack(m.evaluate("window.__testClipboard")),ensure_ascii=False))
        ok("375 px mobile page has no horizontal overflow; keyboard share works")
        assert not errors,errors
        assert not any("metrika" in x or "mc.yandex" in x for x in blocked),blocked
        ok("no JS exceptions and no initiated analytics tracker requests")
        browser.close()
    server.shutdown()
    print(f"{len(tests)} browser regression checks passed")
if __name__=="__main__":main()
