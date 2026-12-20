"""Chrome + Playwright. Реальные видео и постеры, счётчик заблокирован. Аргументы URL и папка кадров."""

from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8767"
shots = Path(sys.argv[2]) if len(sys.argv) > 2 else None
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--mute-audio"])

    def tab(mobile):
        p = browser.new_page(
            viewport=dict(width=375 if mobile else 1440, height=820 if mobile else 900),
            is_mobile=mobile,
            has_touch=mobile,
            reduced_motion="no-preference",
        )
        p.route("**://mc.yandex.ru/**", lambda r: r.fulfill(body=""))
        return p

    def snap(p, name):
        if shots:
            p.wait_for_timeout(400)
            p.screenshot(path=shots / (name + ".jpg"), quality=83)

    for mobile in [False, True]:
        p = tab(mobile)
        p.goto(base + "/raboty.html", wait_until="domcontentloaded")
        cards = p.locator(".film[data-src]")
        assert cards.count() == 42
        errors = []
        for i in range(42) if not mobile else [0, 1, 29, 41]:
            c = cards.nth(i)
            try:
                c.evaluate("c=>c.scrollIntoView({block:'center',behavior:'instant'})")
                if not mobile:
                    c.hover(timeout=4000)
                c.locator("video").evaluate("""v=>new Promise((yes,no)=>{
                  let n=0; const t=setInterval(()=>{
                    if(v.currentTime>0 && !v.paused && v.videoWidth && v.closest('.playing') &&
                       v.parentNode.querySelector('img').naturalWidth){clearInterval(t);yes(true)}
                    else if(++n>150){clearInterval(t);no('preview')}
                  },60)
                })""")
                if i == 1:
                    snap(p, "cards-" + str(mobile))
                if mobile:
                    c.tap(timeout=4000)
                else:
                    c.press("Enter")
                p.wait_for_function(
                    """()=>{const v=document.querySelector('#player video');
                  return v.poster && !v.paused && v.videoWidth && v.currentTime>0.08 && v.duration>0 }""",
                    timeout=18000,
                )
                assert p.locator("#player video").evaluate("v=>v.src") == c.evaluate(
                    "c=>new URL(c.dataset.src, location.href).href"
                )
                if i in (1, 29):
                    snap(p, "play-" + str(mobile) + "-" + str(i))
            except Exception as e:
                errors.append((i, c.get_attribute("data-src"), str(e)[:100]))
            finally:
                p.keyboard.press("Escape")
                p.wait_for_function(
                    "!document.querySelector('#player video').hasAttribute('src')",
                    timeout=3000,
                )
                p.mouse.move(1, 1)
        print("phone" if mobile else "desktop", "errors", errors, flush=True)
        assert not errors
        for path in ["", "services/reklamnyj-rolik.html", "videograf-aprelevka.html"]:
            p.goto(base + "/" + path, wait_until="domcontentloaded")
            if not path.startswith("services"):
                p.wait_for_function(
                    "document.querySelector('.hero video').currentTime>0.01",
                    timeout=13000,
                )
            else:
                v = p.locator("figure video").first
                v.evaluate(
                    "v=>{v.muted=true;v.scrollIntoView({block:'center',behavior:'instant'});return v.play()}"
                )
                p.wait_for_function(
                    "document.querySelector('figure video').currentTime>0.1"
                )
            snap(p, (path.split("/")[-1] or "home") + str(mobile))
        p.close()
    browser.close()
