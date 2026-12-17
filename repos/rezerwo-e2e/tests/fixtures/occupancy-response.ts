export const occupancyAt = "2026-12-13T23:00:00Z";
export const occupancyResponse = {
  office_id: 1,
  time_zone: "Europe/Warsaw",
  rooms: [{ id: 1, name: "Wisła", bookings_in_week: 1 }],
  source_bookings: [
    { room_id: 1, starts_at_utc: "2026-12-13T22:59:59Z", status: "confirmed" },
    { room_id: 1, starts_at_utc: "2026-12-13T23:00:00Z", status: "confirmed" },
  ],
};
