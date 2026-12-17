SELECT
    office_id,
    date_trunc('week', starts_at_utc AT TIME ZONE office_time_zone)::date AS period_start,
    room_id,
    count(*) AS confirmed_bookings
FROM booking_fact
WHERE status = 'confirmed'
GROUP BY 1, 2, 3
ORDER BY 1, 2, 3;
