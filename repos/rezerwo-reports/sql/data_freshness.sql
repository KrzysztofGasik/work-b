SELECT
    office_id,
    SUM(CASE WHEN last_seen >= datetime('now', '-7 days') THEN 1 ELSE 0 END) AS seen_last_week
FROM room_source
GROUP BY office_id;
