"""A reproducible example with three batches of 100 fictional trials.

Run with Python 3.11 or newer. No third-party packages or network access.
The cutoff is exclusive. The optional CSV has one row per trial.
"""

from __future__ import annotations

import argparse
import csv
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Iterable

WINDOW = timedelta(days=10)


@dataclass(frozen=True)
class Trial:
    trial_id: str
    campaign: str
    started: datetime
    first_paid: datetime | None = None


@dataclass
class Counts:
    started: int = 0
    paid_so_far: int = 0
    finished: int = 0
    paid_in_finished: int = 0

    @property
    def pending(self) -> int:
        return self.started - self.finished


def utc(value: datetime) -> datetime:
    """Only compare actual instants, including across offset changes."""
    if value.utcoffset() is None:
        raise ValueError("Give each timestamp a UTC offset")
    return value.astimezone(UTC)


def count_trials(rows: Iterable[Trial], before: datetime) -> dict[str, Counts]:
    """Count by campaign. An incomplete window contributes to neither final count."""
    before = utc(before)
    seen: set[str] = set()
    result: dict[str, Counts] = {}

    for trial in rows:
        if not trial.trial_id.strip() or not trial.campaign.strip():
            raise ValueError("A trial ID and campaign are required")
        if trial.trial_id in seen:
            raise ValueError(f"Duplicate trial ID {trial.trial_id!r}")
        seen.add(trial.trial_id)

        start = utc(trial.started)
        paid = None if trial.first_paid is None else utc(trial.first_paid)
        if paid is not None and paid < start:
            raise ValueError(f"Payment before start for {trial.trial_id!r}")
        if start >= before:
            continue

        end = start + WINDOW
        converted = paid is not None and paid < min(before, end)
        counts = result.setdefault(trial.campaign, Counts())
        counts.started += 1
        counts.paid_so_far += int(converted)

        if end <= before:
            counts.finished += 1
            counts.paid_in_finished += int(converted)

    return result


def example_trials(last_paid: int = 40) -> list[Trial]:
    """Each batch has 4 early upgrades. Later charges vary in the last batch."""
    if last_paid not in (10, 40, 70):
        raise ValueError("Choose a last-batch outcome of 10, 40 or 70")
    trials = []
    for label, day, eventual in (("A", 1, 40), ("B", 12, 40), ("B", 19, last_paid)):
        start = datetime(2026, 4, day, tzinfo=UTC)
        for number in range(100):
            charge = None
            if number < 4:
                charge = start + timedelta(days=3, hours=12)
            elif number < eventual:
                delay = 7 + (number - 4) % 3
                charge = start + timedelta(days=delay, hours=12)
            trials.append(Trial(f"{label}{day:02}-{number:03}", label, start, charge))
    return trials


def read_trials(path: Path) -> list[Trial]:
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        fields = {"trial_id", "campaign", "started", "first_paid"}
        if len(reader.fieldnames or []) != 4 or set(reader.fieldnames or []) != fields:
            raise ValueError("Expected trial_id, campaign, started, first_paid")
        rows = []
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f"Check the field count on line {reader.line_num}")
            paid = row["first_paid"].strip()
            rows.append(Trial(row["trial_id"].strip(), row["campaign"].strip(),
                              datetime.fromisoformat(row["started"].strip()),
                              datetime.fromisoformat(paid) if paid else None))
    return rows


def fraction(n: int, d: int) -> str:
    return f"{n}/{d} ({n / d:.1%})" if d else "no completed window"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", type=datetime.fromisoformat,
                        default="2026-04-24T00:00:00Z",
                        help="Exclusive data cutoff, including its UTC offset")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--csv", type=Path, help="Read one row per trial")
    source.add_argument("--last-paid", type=int, choices=(10, 40, 70), default=40)
    args = parser.parse_args()
    data = read_trials(args.csv) if args.csv else example_trials(args.last_paid)
    counts = count_trials(data, args.before)
    print("Events before", utc(args.before).isoformat())
    if not counts:
        print("No trials started before this cutoff.")
    for name, c in sorted(counts.items()):
        print(name, "  seen", fraction(c.paid_so_far, c.started),
              "  full window", fraction(c.paid_in_finished, c.finished),
              "  still open", c.pending)


if __name__ == "__main__":
    main()
