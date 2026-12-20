# -*- coding: utf-8 -*-
"""Ежедневная сводка по сайту pobubnim.ru в личку Савелия.

Источники: Яндекс.Метрика (счётчик 111935483) + Яндекс.Вебмастер
(хост под рабочим аккаунтом). Только stdlib.

Секреты НЕ в репо: OAuth-токен Яндекса читается из
  C:/Users/User/.pobubnim/yandex_oauth.txt
(токен со скоупами metrika:read + webmaster:verify + webmaster:hostinfo).
Отправка в ТГ — через готовый бот монолита:
  C:/src/monolith_assistant/scripts/notify_founder.py, метод send_message.
Отметки об отправке — в ~/.pobubnim/daily, без текста сообщений.

Запуск:
  python tools/daily_stats.py            показать сводку за вчера в консоли
  python tools/daily_stats.py --send     собрать и отправить в ТГ
  python tools/daily_stats.py --today    период "сегодня" вместо "вчера"
  python tools/daily_stats.py --days 7   период за последние N дней (по сегодня)

Планировщик Windows: задача PobubnimDailyStats, ежедневно 09:00 (--send).
"""

from __future__ import annotations

import argparse
import importlib.util
from html import escape
import re
import json
import sys
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

if sys.stdout and hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

MSK = timezone(timedelta(hours=3))
STATE = Path.home() / ".pobubnim" / "daily"
PATHS = {
    urllib.parse.urlsplit(u).path
    for u in re.findall(
        r"<loc>(.*?)</loc>",
        (Path(__file__).resolve().parents[1] / "sitemap.xml").read_text("utf-8"),
    )
}

COUNTER = 111935483
HOST_NEW = "https:pobubnim.ru:443"
TOKEN_FILE = Path.home() / ".pobubnim" / "yandex_oauth.txt"
NOTIFY = Path("C:/src/monolith_assistant/scripts/notify_founder.py")

TRAFFIC_RU = {
    "organic": "поиск",
    "direct": "прямые заходы",
    "internal": "внутренние",
    "referral": "ссылки с сайтов",
    "social": "соцсети",
    "ad": "реклама",
    "recommend": "рекомендательные",
    "messenger": "мессенджеры",
    "email": "почта",
    "saved": "сохранённые страницы",
    "undefined": "не определён",
}


def token() -> str:
    return TOKEN_FILE.read_text(encoding="utf-8").strip()


PAUSES = (5, 20, 60, 120, 180)  # сеть здесь падает волнами по несколько минут
NET_WAIT_MIN = 40  # сколько минут ждать окна сети перед сбором (задача в 09:00)


def wait_for_network(minutes: int = NET_WAIT_MIN) -> bool:
    """Ждёт, пока API Метрики начнёт отвечать. Сеть на машине падает волнами,
    и утренний запуск не должен молча пропадать из-за провала."""
    import time

    deadline = time.time() + minutes * 60
    probe = urllib.request.Request(
        "https://api-metrika.yandex.net/management/v1/counters?per_page=1",
        headers={"Authorization": "OAuth " + token()},
    )
    while True:
        try:
            with urllib.request.urlopen(probe, timeout=20):
                return True
        except urllib.error.HTTPError:
            return True  # сервис отвечает, дальше разберёмся по месту
        except Exception:
            if time.time() > deadline:
                return False
            time.sleep(60)


def api(url: str, params: dict | None = None) -> dict:
    if params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params, doseq=True)
    req = urllib.request.Request(url, headers={"Authorization": "OAuth " + token()})
    last: Exception | None = None
    for attempt in range(len(PAUSES) + 1):
        try:
            with urllib.request.urlopen(req, timeout=45) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError:
            raise  # ошибка запроса, повторять бессмысленно
        except Exception as e:  # сетевой транзиент — ждём окно
            last = e
            if attempt < len(PAUSES):
                import time

                time.sleep(PAUSES[attempt])
    raise last  # type: ignore[misc]


def metrika(params: dict) -> dict:
    base = {"ids": COUNTER, "accuracy": "full"}
    base.update(params)
    return api("https://api-metrika.yandex.net/stat/v1/data", base)


def fmt_time(sec: float) -> str:
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def clean_path(value: str) -> str:
    path = urllib.parse.urlsplit(value or "/").path
    return path if path in PATHS else "другая страница"


def week_text(indicators, end):
    def series(field):
        return {
            x["date"][:10]: int(x["value"])
            for x in indicators.get(field, [])
            if x.get("value") is not None and x["date"][:10] <= end
        }

    shows, clicks = series("TOTAL_SHOWS"), series("TOTAL_CLICKS")
    days = sorted(shows.keys() & clicks.keys())[-7:]
    if not days:
        return "Поиск · полных данных пока нет."
    a, b = sum(shows[d] for d in days), sum(clicks[d] for d in days)

    def short(d):
        return date.fromisoformat(d).strftime("%d.%m")

    return (
        f"{short(days[0])}–{short(days[-1])} · дней с данными {len(days)}\n"
        f"Показы {a} · клики {b} · CTR " + (f"{100 * b / a:.2f}%" if a else "—")
    )


def search(end):
    uid = api("https://api.webmaster.yandex.net/v4/user")["user_id"]
    base = f"https://api.webmaster.yandex.net/v4/user/{uid}/hosts/{HOST_NEW}"
    in_search = set()
    for offset in range(0, 10000, 100):
        batch = api(
            base + "/search-urls/in-search/samples", {"limit": 100, "offset": offset}
        )
        in_search.update(e["url"] for e in batch["samples"])
        if offset + 100 >= batch["count"]:
            break
    history = api(
        base + "/search-queries/all/history",
        {
            "query_indicator": ["TOTAL_SHOWS", "TOTAL_CLICKS"],
            "date_from": (date.fromisoformat(end) - timedelta(days=20)).isoformat(),
            "date_to": end,
        },
    )
    canonical = {"https://pobubnim.ru" + path for path in PATHS}
    extra = len(in_search - canonical)
    return (
        f"В поиске из карты сайта <b>{len(canonical & in_search)} из {len(PATHS)}</b>\n"
        + (f"Других адресов в поиске {extra}\n" if extra else "")
        + week_text(history["indicators"], end)
    )


def collect(d1: str, d2: str, label: str) -> str:
    def stat(metrics, **opts):
        return metrika({"metrics": metrics, "date1": d1, "date2": d2, **opts})

    def breakdown(dim, field, title):
        rows = stat(field, dimensions=dim, sort="-" + field, limit=5)["data"]
        result = ["", f"<b>{title}</b>"]
        for row in rows:
            val = row["dimensions"][0]
            text = (
                TRAFFIC_RU.get(val.get("id"), "другой источник")
                if dim == "ym:s:trafficSource"
                else clean_path(val.get("name"))
            )
            result.append(f"· {escape(text)} — {int(row['metrics'][0])}")
        return result

    report = stat(
        "ym:s:visits,ym:s:users,ym:s:pageviews,ym:s:avgVisitDurationSeconds,ym:s:bounceRate"
    )
    visits, users, views, avg, bounce = report["totals"]
    lines = [
        f"📊 <b>ПОБУБНИМ · {escape(label)}</b>",
        f"Визиты <b>{int(visits)}</b> · посетители {int(users)} · просмотры {int(views)}",
    ]
    if visits:
        lines.append(f"На сайте {fmt_time(avg)} · отказы {bounce:.0f}%")
        goal_ids = (
            632611641,
            601892176,
            604632008,
            601891988,
            601892095,
            601892119,
            632597330,
            601892126,
        )
        try:
            values = stat(",".join(f"ym:s:goal{g}visits" for g in goal_ids))["totals"]
            contact, opened, tried, sent, tg, vk, phone, channel = map(int, values)
            lines += [
                "",
                "<b>Визиты с действиями</b>",
                f"Связь любым способом <b>{contact}</b> ({100 * contact / visits:.1f}%)",
                f"Кнопка заявки {opened} · попытка {tried} · отправлено <b>{sent}</b>",
                f"Личка Telegram {tg} · VK {vk} · номер {phone} · канал {channel}",
            ]
        except (OSError, ValueError, TypeError, KeyError):
            lines.append("Нет ответа по целям связи.")
        for dim, field, title in (
            ("ym:s:trafficSource", "ym:s:visits", "Источники"),
            ("ym:s:startURLPath", "ym:s:visits", "Страницы входа"),
            ("ym:pv:URLPath", "ym:pv:pageviews", "Просмотры страниц"),
        ):
            try:
                lines += breakdown(dim, field, title)
            except (OSError, ValueError, KeyError, TypeError):
                lines.append(title + " · данные недоступны")
        try:
            glist = api(
                f"https://api-metrika.yandex.net/management/v1/counter/{COUNTER}/goals"
            )["goals"]
            other = [
                g
                for g in glist
                if g["id"] not in goal_ids and not g["name"].startswith("Автоцель")
            ]
            hits = []
            for ix in range(0, len(other), 18):
                chunk = other[ix : ix + 18]
                values = stat(",".join(f"ym:s:goal{g['id']}reaches" for g in chunk))[
                    "totals"
                ]
                for goal, count in zip(chunk, values, strict=True):
                    if count:
                        hits.append(f"· {escape(goal['name'][:60])} — {int(count)}")
            if hits:
                lines += ["", "<b>Действия в инструментах и уроках</b>", *hits[:12]]
        except (OSError, ValueError, KeyError, TypeError):
            lines.append("Детали по инструментам недоступны.")
        try:
            rows = stat(
                "ym:s:visits",
                dimensions="ym:s:paramsLevel2,ym:s:paramsLevel3",
                filters="ym:s:paramsLevel1=='lesson'",
                sort="-ym:s:visits",
                limit=4,
            )["data"]
            if rows:
                lines += ["", "<b>Доски уроков · визиты</b>"]
                for row in rows:
                    board, control = [
                        escape((v.get("name") or "—")[:32]) for v in row["dimensions"]
                    ]
                    lines.append(f"· {board} › {control} — {int(row['metrics'][0])}")
        except (OSError, ValueError, TypeError, KeyError):
            lines.append("Детали уроков недоступны.")
        if d2 >= "2026-12-20":
            try:
                rows = stat(
                    "ym:s:visits",
                    dimensions="ym:s:paramsLevel3",
                    filters="ym:s:paramsLevel1=='video'",
                )["data"]
                video = {r["dimensions"][0]["name"]: int(r["metrics"][0]) for r in rows}
                if video:
                    lines += [
                        "",
                        "<b>Видео · визиты</b>",
                        f"Старт {video.get('play', 0)} · половина {video.get('half', 0)} · конец {video.get('end', 0)}",
                        f"К заявке из плеера {video.get('brief', 0)}",
                        f"Ошибки фильмов {video.get('error', 0)} · превью {video.get('preview_error', 0)}",
                    ]
            except (OSError, ValueError, KeyError, TypeError):
                lines.append("Статистика видео недоступна.")
    lines += ["", "<b>Поиск Яндекса</b>"]
    try:
        lines.append(search(d2))
    except (OSError, ValueError, KeyError, TypeError):
        lines.append("Вебмастер временно недоступен.")
    lines += [
        "",
        f'<a href="https://metrika.yandex.ru/dashboard?id={COUNTER}">Метрика</a> · '
        f'<a href="https://webmaster.yandex.ru/site/{HOST_NEW}/">Вебмастер</a> · '
        '<a href="https://pobubnim.ru/admin.html">Заявки</a>',
    ]
    return "\n".join(lines)


def deliver(text: str) -> int:
    # Только штатный канал личной сводки. Не писать текст или конфигурацию в журнал.
    if len(text) > 4096:
        raise ValueError("Сводка длиннее лимита")
    spec = importlib.util.spec_from_file_location("founder_notify", NOTIFY)
    sender = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(sender)
    config = json.loads(sender.CONFIG.read_text("utf-8-sig"))
    chat = str(config.get("founder_chat_id") or sender.FOUNDER_DEFAULT)
    if not chat.isdecimal():
        raise ValueError("Ожидается личный чат")
    result = sender.send_message(config["bot_token"], chat, text)
    if result["chat"]["type"] != "private" or str(result["chat"]["id"]) != chat:
        raise ValueError("Не совпадает получатель")
    return int(result["message_id"])


def log(event):
    with (STATE / "runs.log").open("a", encoding="utf-8") as file:
        print(datetime.now(MSK).isoformat(timespec="seconds"), event, file=file)


def publish(key, make_report):
    STATE.mkdir(parents=True, exist_ok=True)
    receipt = STATE / (key + ".json")
    if receipt.exists():
        log(key + " already sent")
        return
    log(key + " start")
    try:
        text = make_report()
        msg_id = deliver(text)
        receipt.write_text(
            json.dumps({"day": key, "message_id": msg_id}), encoding="utf-8"
        )
        log(f"{key} sent message_id={msg_id}")
    except Exception as error:
        log(f"{key} failed {type(error).__name__} {getattr(error, 'code', '')}")
        raise


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--send", action="store_true")
    period = parser.add_mutually_exclusive_group()
    period.add_argument("--days", type=int)
    period.add_argument("--today", action="store_true")
    args = parser.parse_args()
    today = datetime.now(MSK).date()
    end = today if args.today or args.days is not None else today - timedelta(days=1)
    start = end - timedelta(days=max(1, args.days or 1) - 1)
    label = (
        end.strftime("%d.%m.%Y") if start == end else f"{start:%d.%m} — {end:%d.%m.%Y}"
    )

    def make_report():
        if not wait_for_network():
            raise TimeoutError("Нет подключения")
        return collect(start.isoformat(), end.isoformat(), label)

    if not args.send:
        print(make_report())
        return
    key = (
        end.isoformat()
        if not args.today and args.days is None
        else f"manual-{start}-{end}"
    )
    try:
        publish(key, make_report)
    except Exception as error:
        if sys.stderr:
            print(
                "Сбой сводки",
                type(error).__name__,
                getattr(error, "code", ""),
                file=sys.stderr,
            )
        sys.exit(1)


if __name__ == "__main__":
    main()
