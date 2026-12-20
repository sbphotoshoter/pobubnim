"""Запуск, закрытие, режим без анимации, параметры Метрики. Никаких запросов к счётчику."""

import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8767"
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", args=["--mute-audio"])
    page = browser.new_page(reduced_motion="reduce")
    page.route("https://mc.yandex.ru/**", lambda r: r.fulfill(body=""))
    page.goto(base + "/raboty.html", wait_until="domcontentloaded")
    page.evaluate(
        "window.events=[];window.ym=(id,cmd,data)=>{if(cmd==='params'&&data.video)events.push(data.video)}"
    )
    card = page.locator('.film[data-src$="/polya.mp4"]').first
    card.hover()
    page.wait_for_timeout(450)
    assert card.locator("video").evaluate("v=>v.paused"), (
        "Превью играет при reduced-motion"
    )
    card.press("Enter")
    page.wait_for_function(
        "document.querySelector('#player video').currentTime > 0.1", timeout=8000
    )
    page.evaluate("document.querySelector('#player video').pause()")
    page.evaluate("document.querySelector('#player video').play()")
    page.wait_for_timeout(250)
    page.keyboard.press("Escape")
    page.wait_for_function(
        "!document.querySelector('#player video').hasAttribute('src')"
    )
    events = page.evaluate("events")
    assert events == [{"polya": {"open": 1}}, {"polya": {"play": 1}}], events
    page.route("**/polya.mp4", lambda r: r.abort())
    card.press("Space")
    page.locator(".player-err").wait_for(timeout=4000)
    assert page.evaluate("events.at(-1)") == {"polya": {"error": 1}}
    print("OK reduced-motion, фактическое воспроизведение, без дублей, Escape, ошибка")
    browser.close()
