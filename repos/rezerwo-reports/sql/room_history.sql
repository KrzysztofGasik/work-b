SELECT
    room_id,
    strftime('%Y-P%W', booking_day_local) AS period,
    sum(booking_count) AS confirmed_bookings
FROM room_occupancy_day
GROUP BY 1, 2
ORDER BY 1, 2;
