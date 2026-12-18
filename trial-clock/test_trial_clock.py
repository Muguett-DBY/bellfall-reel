"""Boundary, cohort and data-quality checks for trial_clock.py."""

import unittest
from datetime import UTC, datetime, timedelta, timezone
from pathlib import Path
from tempfile import TemporaryDirectory

from trial_clock import WINDOW, Counts, Trial, count_trials, example_trials, fraction, read_trials

START = datetime(2026, 4, 1, tzinfo=UTC)
END = START + WINDOW
TICK = timedelta(microseconds=1)


def one(charge, before=END):
    return count_trials([Trial("id", "A", START, charge)], before)["A"]


class BoundaryTests(unittest.TestCase):
    def test_start_included_in_payment_window(self):
        self.assertEqual(one(START), Counts(1, 1, 1, 1))

    def test_last_instant_included(self):
        self.assertEqual(one(END - TICK), Counts(1, 1, 1, 1))

    def test_right_edge_excluded(self):
        self.assertEqual(one(END, END + TICK), Counts(1, 0, 1, 0))

    def test_payment_after_window(self):
        self.assertEqual(one(END + TICK, END + 3 * TICK), Counts(1, 0, 1, 0))

    def test_data_cutoff_exclusive(self):
        self.assertEqual(one(END - TICK, END - TICK), Counts(1, 0, 0, 0))

    def test_no_future_starts(self):
        self.assertEqual(count_trials([Trial("id", "A", START)], START), {})

    def test_early_winner_waits_too(self):
        self.assertEqual(one(START, END - TICK), Counts(1, 1, 0, 0))

    def test_nonpayer_in_denominator(self):
        self.assertEqual(one(None), Counts(1, 0, 1, 0))

    def test_equal_instants_despite_offsets(self):
        offset = timezone(timedelta(hours=5, minutes=30))
        self.assertEqual(one(START.astimezone(offset), END.astimezone(offset)),
                         Counts(1, 1, 1, 1))

    def test_end_after_clock_change(self):
        start = datetime.fromisoformat("2026-03-01T12:00:00-05:00")
        charge = datetime.fromisoformat("2026-03-11T12:59:59-04:00")
        edge = datetime.fromisoformat("2026-03-11T13:00:00-04:00")
        rows = [Trial("id", "B", start, charge)]
        self.assertEqual(count_trials(rows, edge)["B"], Counts(1, 1, 1, 1))


class QualityTests(unittest.TestCase):
    def test_earlier_charge_refused(self):
        with self.assertRaises(ValueError):
            one(START - TICK)

    def test_missing_offset_refused(self):
        bad = START.replace(tzinfo=None)
        for value in [lambda: one(bad), lambda: one(None, bad),
                      lambda: count_trials([Trial("id", "A", bad)], END)]:
            with self.assertRaises(ValueError):
                value()

    def test_replayed_ids_refused(self):
        with self.assertRaises(ValueError):
            count_trials([Trial("id", "A", START), Trial("id", "B", START)], END)

    def test_empty_fields_refused(self):
        for pair in [("", "A"), ("id", "  ")]:
            with self.assertRaises(ValueError):
                count_trials([Trial(*pair, START)], END)

    def test_empty_report(self):
        self.assertEqual(count_trials([], END), {})
        self.assertEqual(fraction(0, 0), "no completed window")

    def test_csv(self):
        with TemporaryDirectory() as td:
            path = Path(td) / "sample.csv"
            header = "trial_id,campaign,started,first_paid\n"
            row = "001,A,2026-04-01T00:00:00Z,"
            path.write_text(header + row + "\n", encoding="utf-8-sig")
            self.assertEqual(read_trials(path), [Trial("001", "A", START)])
            for text in ["id,campaign", header + row[:-1], header + row + "a,b"]:
                path.write_text(text, encoding="utf-8")
                with self.assertRaises(ValueError):
                    read_trials(path)


class CampaignTests(unittest.TestCase):
    def test_first_report(self):
        for paid in (10, 40, 70):
            c = count_trials(example_trials(paid), datetime(2026, 4, 24, tzinfo=UTC))
            self.assertEqual(c["A"], Counts(100, 40, 100, 40))
            self.assertEqual(c["B"], Counts(200, 44, 100, 40))
            self.assertEqual(c["B"].pending, 100)

    def test_last_report(self):
        for paid in (10, 40, 70):
            c = count_trials(example_trials(paid), datetime(2026, 4, 29, tzinfo=UTC))
            self.assertEqual(c["B"], Counts(200, 40 + paid, 200, 40 + paid))

    def test_input_order_irrelevant(self):
        rows = example_trials()
        stop = datetime(2026, 4, 21, tzinfo=UTC)
        self.assertEqual(count_trials(reversed(rows), stop), count_trials(rows, stop))

    def test_unknown_scenario(self):
        with self.assertRaises(ValueError):
            example_trials(30)


if __name__ == "__main__":
    unittest.main()
