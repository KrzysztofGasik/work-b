# Rezerwo reports

This small repository contains metric definitions and a weekly report for office managers. The report reads the Rezerwo application's SQLite database and shows all active rooms and their confirmed booking counts, whose metric is defined in `definicje.md`.

## Running the report

Install dependencies with `python -m pip install -r requirements.txt`, then run:

```sh
python raport_tygodniowy.py --db ../rezerwo-app/dev.db
python raport_tygodniowy.py --db ../rezerwo-app/dev.db --tydzien 2026-12-07
```

Add `--json` to output a JSON array with `office`, `room`, and `bookings_in_week` instead of the text table.

Without `--tydzien`, the date is today's local date for each office. Run tests with `pytest`; they use in-memory databases and do not need an existing project database.
