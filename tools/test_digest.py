"""Локальная приёмка сводки без запросов к Telegram."""

import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import daily_stats as stats


class DigestTest(unittest.TestCase):
    def test_bad_rows_do_not_leak(self):
        self.assertEqual(stats.clean_path("/?name=человек"), "/")
        self.assertNotIn("личное", stats.clean_path("/личное"))
        self.assertEqual(stats.clean_path("/raboty.html"), "/raboty.html")

    def test_period_missing(self):
        self.assertIn("пока нет", stats.week_text({}, "2026-12-19"))

    def test_intersection(self):
        history = {
            "TOTAL_SHOWS": [
                {"date": "2026-12-17", "value": 33},
                {"date": "2026-12-19", "value": 70},
            ],
            "TOTAL_CLICKS": [{"date": "2026-12-17", "value": 2}],
        }
        s = stats.week_text(history, "2026-12-19")
        self.assertIn("33", s)
        self.assertIn("17.12", s)
        self.assertNotIn("70", s)

    def test_count_only_exact_urls(self):
        rows = [{"url": "https://pobubnim.ru" + p} for p in ("/?nc=1", "/ceny.html")]
        with (
            patch.object(stats, "PATHS", {"/", "/ceny.html"}),
            patch.object(stats, "api", side_effect=[
                {"user_id": 1}, {"count": 2, "samples": rows}, {"indicators": {}},
            ]),
        ):
            report = stats.search("2026-12-19")
            self.assertIn("1 из 2", report)
            self.assertIn("Других адресов в поиске 1", report)
            self.assertNotIn("nc=", report)

    def test_delivery_once(self):
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(stats, "STATE", Path(folder)),
            patch.object(stats, "deliver", return_value=23) as send,
        ):
            stats.publish("2026-12-19", lambda: "доклад")
            stats.publish("2026-12-19", lambda: "доклад")
            send.assert_called_once_with("доклад")

    def test_retry_after_failure(self):
        with (
            tempfile.TemporaryDirectory() as folder,
            patch.object(stats, "STATE", Path(folder)),
            patch.object(stats, "deliver", side_effect=[TimeoutError(), 21]) as send,
        ):
            with self.assertRaises(TimeoutError):
                stats.publish("2026-12-19", lambda: "доклад")
            stats.publish("2026-12-19", lambda: "доклад")
            self.assertEqual(send.call_count, 2)


if __name__ == "__main__":
    unittest.main()
