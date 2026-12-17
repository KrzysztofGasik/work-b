#!/usr/bin/env python3
"""Wypisuje liczbę potwierdzonych rezerwacji w tygodniu dla aktywnych sal."""

import argparse
import json
import sqlite3
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo


def _utc(value: str) -> datetime:
    """Parse SQLite's UTC timestamp, accepting both ISO ``T`` and space formats."""
    parsed = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def _week_bounds(local_day: date, zone: ZoneInfo) -> tuple[datetime, datetime]:
    monday = local_day - timedelta(days=local_day.weekday())
    start_local = datetime.combine(monday, time.min, tzinfo=zone)
    next_monday = monday + timedelta(days=7)
    end_local = datetime.combine(next_monday, time.min, tzinfo=zone)
    return start_local.astimezone(timezone.utc), end_local.astimezone(timezone.utc)


def _parse_requested_day(value: str | None) -> date | None:
    if value is None:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("--tydzien musi mieć format RRRR-MM-DD") from exc


def rows_for_report(
    connection: sqlite3.Connection,
    requested_day: date | None = None,
    now: datetime | None = None,
) -> list[tuple[str, str, int]]:
    """Return ``(office, room, count)`` for every active room."""
    rooms = connection.execute(
        """
        SELECT o.name, o.time_zone, r.name, r.id
        FROM rooms AS r
        JOIN offices AS o ON o.id = r.office_id
        WHERE r.is_active = 1
        ORDER BY o.id, r.id
        """
    ).fetchall()
    bookings = connection.execute(
        "SELECT room_id, starts_at_utc FROM bookings WHERE status = 'confirmed'"
    ).fetchall()
    by_room: dict[int, list[datetime]] = {}
    for room_id, starts_at in bookings:
        by_room.setdefault(room_id, []).append(_utc(starts_at))

    now_utc = now or datetime.now(timezone.utc)
    result = []
    for office_name, zone_name, room_name, room_id in rooms:
        zone = ZoneInfo(zone_name)
        local_day = requested_day or now_utc.astimezone(zone).date()
        start, end = _week_bounds(local_day, zone)
        count = sum(start <= booking < end for booking in by_room.get(room_id, ()))
        result.append((office_name, room_name, count))
    return result


def rows_as_json(rows: list[tuple[str, str, int]]) -> list[dict]:
    """Return one JSON-ready object per room."""
    return [{"office": office, "room": room, "bookings_in_week": count} for office, room, count in rows]


def print_report(rows: list[tuple[str, str, int]]) -> None:
    headers = ("Biuro", "Sala", "Liczba rezerwacji w tygodniu")
    widths = [max([len(headers[i]), *(len(str(row[i])) for row in rows)]) for i in range(3)]
    print(" | ".join(value.ljust(widths[i]) for i, value in enumerate(headers)))
    print("-+-".join("-" * width for width in widths))
    for row in rows:
        print(" | ".join(str(value).ljust(widths[i]) for i, value in enumerate(row)))


def main() -> int:
    parser = argparse.ArgumentParser(description="Raport rezerwacji sal w tygodniu")
    parser.add_argument("--db", default="../rezerwo-app/dev.db", help="ścieżka do bazy SQLite")
    parser.add_argument(
        "--tydzien",
        type=_parse_requested_day,
        default=None,
        metavar="RRRR-MM-DD",
        help="dowolny dzień tygodnia (domyślnie dziś w strefie każdego biura)",
    )
    parser.add_argument("--json", action="store_true", help="wypisz raport w formacie JSON")
    args = parser.parse_args()
    database = Path(args.db)
    if not database.is_file():
        parser.error(f"nie ma pliku bazy: {database} (utwórz ją przez setup w repozytorium rezerwo-app)")
    with sqlite3.connect(database) as connection:
        rows = rows_for_report(connection, args.tydzien)
    if args.json:
        print(json.dumps(rows_as_json(rows), ensure_ascii=False, indent=2))
    else:
        print_report(rows)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
