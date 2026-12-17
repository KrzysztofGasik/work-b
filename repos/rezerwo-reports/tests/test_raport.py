import sqlite3
from datetime import date, datetime, timezone

from raport_tygodniowy import rows_as_json, rows_for_report


def database() -> sqlite3.Connection:
    connection = sqlite3.connect(":memory:")
    connection.executescript(
        """
        CREATE TABLE offices(id INTEGER PRIMARY KEY, name TEXT, time_zone TEXT);
        CREATE TABLE rooms(id INTEGER PRIMARY KEY, office_id INTEGER, name TEXT, is_active INTEGER);
        CREATE TABLE bookings(
            id INTEGER PRIMARY KEY, room_id INTEGER, starts_at_utc TEXT,
            created_at_utc TEXT, status TEXT
        );
        INSERT INTO offices VALUES (1, 'Warszawa', 'Europe/Warsaw');
        INSERT INTO rooms VALUES (1, 1, 'Wisła', 1), (2, 1, 'Pusta', 1), (3, 1, 'Zamknięta', 0);
        """
    )
    return connection


def booking(connection, room, starts, created, status="confirmed"):
    connection.execute(
        "INSERT INTO bookings(room_id, starts_at_utc, created_at_utc, status) VALUES (?, ?, ?, ?)",
        (room, starts, created, status),
    )
    connection.commit()


def counts(connection, requested=date(2026, 12, 7)):
    return {room: count for _, room, count in rows_for_report(connection, requested)}


def test_cancelled_booking_is_not_counted_and_active_empty_room_is_zero():
    connection = database()
    booking(connection, 1, "2026-12-09T09:00:00Z", "2026-12-07T09:00:00Z", "cancelled")

    assert counts(connection) == {"Wisła": 0, "Pusta": 0}


def test_report_shows_new_week_at_0030_on_monday_office_time():
    connection = database()
    booking(connection, 1, "2026-12-11T09:00:00Z", "2026-12-01T10:00:00Z")
    booking(connection, 1, "2026-12-14T09:00:00Z", "2026-12-01T10:00:00Z")
    booking(connection, 1, "2026-12-15T09:00:00Z", "2026-12-01T10:00:00Z")

    def count_at(now):
        return dict((room, n) for _, room, n in rows_for_report(connection, now=now))["Wisła"]

    # 22:30 UTC is still Sunday 23:30 in Warsaw; 23:30 UTC is Monday 00:30.
    assert count_at(datetime(2026, 12, 13, 22, 30, tzinfo=timezone.utc)) == 1
    assert count_at(datetime(2026, 12, 13, 23, 30, tzinfo=timezone.utc)) == 2


def test_report_uses_starts_not_created_at():
    connection = database()
    booking(connection, 1, "2026-12-14T09:00:00Z", "2026-12-08T09:00:00Z")

    assert counts(connection, date(2026, 12, 7))["Wisła"] == 0
    assert counts(connection, date(2026, 12, 14))["Wisła"] == 1


def test_boundary_and_dst_week_end_are_local_boundaries():
    connection = database()
    # Sunday 23:59:59 Warsaw is inside; Monday 00:00 is outside.
    booking(connection, 1, "2026-12-13T22:59:59Z", "2026-12-01T09:00:00Z")
    booking(connection, 1, "2026-12-13T23:00:00Z", "2026-12-01T09:00:00Z")
    assert counts(connection, date(2026, 12, 7))["Wisła"] == 1

    # Europe/Warsaw changes offset during this week; Sunday still ends at local midnight.
    booking(connection, 1, "2026-03-29T21:59:59Z", "2026-03-01T09:00:00Z")
    booking(connection, 1, "2026-03-29T22:00:00Z", "2026-03-01T09:00:00Z")
    assert counts(connection, date(2026, 3, 23))["Wisła"] == 1


def test_report_without_active_rooms_prints_headers(capsys):
    from raport_tygodniowy import print_report

    connection = database()
    connection.execute("UPDATE rooms SET is_active = 0")
    rows = rows_for_report(connection, date(2026, 12, 7))
    assert rows == []
    print_report(rows)
    output = capsys.readouterr().out
    assert "Biuro" in output and "Sala" in output
    assert len(output.splitlines()) == 2


def test_json_export_uses_bookings_in_week():
    connection = database()
    booking(connection, 1, "2026-12-09T09:00:00Z", "2026-12-07T09:00:00Z")

    assert rows_as_json(rows_for_report(connection, date(2026, 12, 7))) == [
        {"office": "Warszawa", "room": "Wisła", "bookings_in_week": 1},
        {"office": "Warszawa", "room": "Pusta", "bookings_in_week": 0},
    ]
