"""Проверка всех ссылок на видео и обложки по карте сайта. --live проверяет опубликованные страницы."""

import argparse
import concurrent.futures
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://pobubnim.ru/"
FILMS = "https://sbphotoshoter.github.io/pobubnim-films/film/"
ASSET = re.compile(
    r"(?:https?://[\w.-]+(?:/pobubnim-films)?/|/?)(?:assets/(?:video/preview|video|img/film|img|film)/|film/)[\w.-]+(?:\.mp4|\.webp)"
)


def read(url):
    with urlopen(url, timeout=20) as r:
        return r.read().decode("utf-8").replace("\r\n", "\n")


def inspect(page, live):
    path = urlsplit(page).path.strip("/") or "index.html"
    if not path.endswith(".html"):
        path += "/index.html"
    local = (ROOT / path).read_text("utf-8")
    html = read(page) if live else local
    urls = {
        urljoin(page, s)
        for s in ASSET.findall(html)
        if s.endswith(".mp4") or "/film/" in s or "-poster" in s
    }
    for block in re.findall(
        r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S
    ):
        json.loads(block)
    return dict(
        path=path,
        same=local == html,
        urls=sorted(urls),
        analytics="analytics.js" in html,
        cards=html.count('class="film" data-src'),
        video=html.count("<video"),
        title=re.findall("<title>(.*?)</title>", html, re.S)[:1],
    )


def check(url):
    try:
        mp4 = url.endswith(".mp4")
        req = Request(url, headers={"Range": "bytes=0-63"} if mp4 else {})
        with urlopen(req, timeout=16) as r:
            data = r.read(64)
            if mp4:
                assert (
                    r.status == 206
                    and r.headers.get_content_type() == "video/mp4"
                    and b"ftyp" in data
                )
                size = int(r.headers["Content-Range"].split("/")[-1])
            else:
                assert r.status == 200 and data[8:12] == b"WEBP"
                size = int(r.headers.get("Content-Length", 0))
        if mp4:
            with urlopen(
                Request(url, headers={"Range": f"bytes={size - 64}-{size - 1}"}),
                timeout=16,
            ) as r:
                assert (
                    r.status == 206
                    and r.headers["Content-Range"].startswith(f"bytes {size - 64}-")
                    and len(r.read(64)) == 64
                )
        return dict(url=url, ok=True, size=size)
    except Exception as e:
        return dict(url=url, ok=False, error=str(e) or type(e).__name__)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true")
    parser.add_argument(
        "--remote",
        action="store_true",
        help="Проверить также полные фильмы из локальной разметки по сети",
    )
    parser.add_argument("--out", type=Path)
    args = parser.parse_args()
    xml = (
        read(SITE + "sitemap.xml")
        if args.live
        else (ROOT / "sitemap.xml").read_text("utf-8")
    )
    pages = [el.text for el in ElementTree.fromstring(xml).findall(".//{*}loc")]
    with concurrent.futures.ThreadPoolExecutor(5) as pool:
        report = list(pool.map(lambda p: inspect(p, args.live), pages))
        urls = sorted({u for p in report for u in p["urls"]})
        if args.live:
            checks = list(pool.map(check, urls))
        else:
            checks = [
                dict(
                    url=u,
                    ok=(ROOT / urlsplit(u).path.lstrip("/")).is_file()
                    if u.startswith(SITE)
                    else u.startswith(FILMS) and not u.endswith("-loop.mp4"),
                )
                for u in urls
            ]
            if args.remote:
                urls_remote = [u for u in urls if u.startswith(FILMS)]
                checks.extend(pool.map(check, urls_remote))
    errors = [r for r in checks if not r["ok"]]
    media = [u for u in urls if u.endswith(".mp4")]
    bad = [
        u
        for u in media
        if not u.startswith((SITE, FILMS))
        or (u.endswith("-loop.mp4") and not u.startswith(SITE))
    ]
    print(
        "pages",
        len(report),
        "same",
        sum(p["same"] for p in report),
        "analytics",
        sum(p["analytics"] for p in report),
    )
    print(
        "mp4",
        len(media),
        "webp",
        len(urls) - len(media),
        "cards",
        sum(p["cards"] for p in report),
        "errors",
        len(errors),
        "wrong host",
        len(bad),
        Counter(r.get("error") for r in errors),
        errors[:2],
    )
    if args.out:
        args.out.write_text(
            json.dumps(dict(pages=report, checks=checks), ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
    missing_pairs = [
        u
        for u in media
        if u.startswith(FILMS)
        and SITE + "assets/video/preview/" + Path(u).stem + "-loop.mp4" not in urls
    ]
    if len(media) < 87 or len(pages) < 75 or errors or bad or missing_pairs:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
