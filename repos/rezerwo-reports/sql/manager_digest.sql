WITH cutoff AS (
    SELECT date(:local_today, printf('-%d days', (strftime('%w', :local_today) + 6) % 7)) AS date_from
)
SELECT room_id, sum(booking_count) AS confirmed_bookings
FROM room_occupancy_day, cutoff
WHERE booking_day_local >= date_from
  AND booking_day_local < date(date_from, '+7 days')
GROUP BY room_id;
