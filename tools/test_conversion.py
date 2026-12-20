"""Проверка заявок в Chrome с перехватом базы и счётчика. Аргументы URL и папка кадров."""

from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8767"
out = Path(sys.argv[2]) if len(sys.argv) > 2 else None


def check(browser, width):
    small = width < 500
    p = browser.new_page(
        viewport={"width": width, "height": 812 if small else 920},
        is_mobile=small,
        has_touch=small,
        reduced_motion="reduce",
    )
    p.set_default_timeout(6500)
    errors = []
    posts = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("**://mc.yandex.ru/**", lambda r: r.fulfill(body=""))

    def intercept(route):
        if route.request.method == "POST":
            posts.append(route.request.post_data_json["p"])
        route.fulfill(
            json={"ok": True, "id": 1}, headers={"Access-Control-Allow-Origin": "*"}
        )

    p.route("**/*supabase.co/**", intercept)

    def visit(path):
        p.goto(base + path, wait_until="domcontentloaded", timeout=30000)
        p.evaluate("window.hits=[];window.ym=(id,cmd,arg)=>hits.push([cmd,arg])")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), path

    def snap(key):
        if out:
            p.wait_for_timeout(350)
            p.screenshot(path=out / f"{key}-{width}.jpg", quality=86)

    visit("/raboty.html?utm_source=telegram&utm_medium=social")
    first = p.locator('.film[data-src$="/evergo.mp4"]').first
    first.click()
    p.locator("#player[open]").wait_for()
    p.wait_for_function(
        "document.querySelector('#player video').currentTime > .1", timeout=15000
    )
    btn = p.locator("#player .player-brief")
    assert (
        btn.bounding_box()["y"] + btn.bounding_box()["height"]
        < p.viewport_size["height"]
    )
    snap("player")
    btn.click()
    p.locator("#lead[open]").wait_for()
    assert p.locator("#lf-what").input_value() == "Рекламный ролик"
    assert "EverGO" in p.locator("#lf-desc").input_value()
    assert p.evaluate(
        "hits.filter(([c,e])=>c==='params'&&e.video?.evergo?.brief).length===1"
    )
    assert p.evaluate("hits.filter(([c,e])=>e==='lead_open').length===1")
    assert not p.locator("#lf-consent").is_checked()
    assert p.locator("#lead").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    snap("lead")
    p.keyboard.press("Escape")
    p.locator('.film[data-src$="/wedding-de.mp4"]').first.click()
    btn.click()
    assert p.locator("#lf-what").input_value() == "Свадебное кино"
    assert "Дмитрий" in p.locator("#lf-desc").input_value()
    p.locator("#lf-contact").fill("@test_only")
    p.locator("#lf-desc").fill("Тест только в памяти браузера")
    p.locator("#lf-consent").check()
    p.locator("#lf-contact").press("Enter")
    p.locator("#lead[data-sent]").wait_for()
    assert len(posts) == 1
    assert posts[0]["service"] == "Свадебное кино"
    assert posts[0]["source"]["last"]["utm_source"] == "telegram"
    assert not p.locator("#lf-consent").is_checked()
    assert p.locator("#lf-contact").input_value() == ""
    p.keyboard.press("Escape")
    first.click()
    btn.click()
    p.wait_for_timeout(2650)
    assert p.locator("#lead").is_visible()
    assert not p.locator("#lf-tg").is_visible()
    for path, topic in [
        ("muzykalnyj-klip", "Музыкальный клип"),
        ("svadebnoe-kino", "Свадебное кино"),
    ]:
        visit("/services/" + path + ".html")
        snap(path)
        p.locator(".svc-hero [data-lead]").first.click()
        assert p.locator("#lf-what").input_value() == topic
    for city, name in [("aprelevka", "Апрелевке"), ("obninsk", "Обнинске")]:
        visit("/videograf-" + city + ".html")
        action = p.locator(".proof-action")
        action.evaluate(
            "e=>e.closest('section').scrollIntoView({block:'center',behavior:'instant'})"
        )
        snap(city)
        action.click()
        assert name in p.locator("#lf-desc").input_value()
        p.locator("#lf-desc").fill("Мой проект")
        p.keyboard.press("Escape")
        action.click()
        assert p.locator("#lf-desc").input_value() == "Мой проект"
    visit("/ceny.html")
    buttons = p.locator(".price-act [data-lead]")
    assert buttons.count() == 19
    for i in range(buttons.count()):
        trigger = buttons.nth(i)
        if i == 0:
            trigger.evaluate(
                "e=>e.closest('.price-item').scrollIntoView({block:'center',behavior:'instant'})"
            )
            snap("prices")
        trigger.click()
        assert p.locator("#lf-what").input_value() == trigger.get_attribute("data-lead")
        assert p.locator("#lf-desc").input_value() == trigger.get_attribute(
            "data-lead-note"
        )
        p.keyboard.press("Escape")
    assert len(posts) == 1
    visit("/zakazy-sami.html")
    p.locator('a[href$="#download"]').first.click()
    p.locator("#download").wait_for()
    assert p.locator("#download a[download]").count() == 2
    snap("install")
    assert not errors, errors
    print(
        width, "OK · плеер, тема, метрики, отправка в тест, услуги, города и загрузки"
    )
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", args=["--mute-audio"])
        for size in (375, 1440):
            check(browser, size)
        browser.close()
