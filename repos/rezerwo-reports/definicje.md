# Report definitions

Reports for office managers calculate metrics using the definitions below. Other systems that show these same figures should give the same results.

## Week

From Monday at 00:00 through the end of Sunday, in the time zone of the office where the room is located.

## Bookings in a week

Confirmed bookings that start between Monday at 00:00 and the end of Sunday in the office's time zone.

- Count the meeting's start, not when the booking was created.
- Cancelled bookings do not count.
- Past meetings count.

## Rooms in the report

The report shows all active rooms in the office. A room with no bookings has a value of 0.

## Field name in other systems

Systems that expose this metric as a field, such as APIs and exports, name it `bookings_in_week`, the same as the report's JSON export (`raport_tygodniowy.py --json`).
