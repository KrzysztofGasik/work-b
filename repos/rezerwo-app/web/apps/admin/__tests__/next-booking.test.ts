import { describe, expect, it } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import { nextBooking } from "../components/next-booking";

const now = Date.parse("2026-12-17T12:00:00Z");
function booking(id: string, startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id, roomId: "wisla", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: id, attendees: 2, status: "confirmed", ...overrides };
}

describe("nextBooking", () => {
  it("test_nextBooking_severalBookings_returnsEarliestStartRegardlessOfOrder", () => {
    const later = booking("later", "2026-12-19T09:00:00Z", "2026-12-19T10:00:00Z");
    const earliest = booking("earliest", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z");
    expect(nextBooking([later, earliest], "wisla", now)).toBe(earliest);
  });

  it("test_nextBooking_ongoingMeeting_returnsOngoing", () => {
    const ongoing = booking("ongoing", "2026-12-17T11:30:00Z", "2026-12-17T12:30:00Z");
    expect(nextBooking([booking("tomorrow", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"), ongoing], "wisla", now)).toBe(ongoing);
  });

  it("test_nextBooking_endsExactlyNow_isSkipped", () => {
    expect(nextBooking([booking("ended", "2026-12-17T11:00:00Z", "2026-12-17T12:00:00Z")], "wisla", now)).toBeUndefined();
  });

  it("test_nextBooking_earlierCancelled_returnsNextConfirmed", () => {
    const confirmed = booking("confirmed", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z");
    expect(nextBooking([booking("cancelled", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" }), confirmed], "wisla", now)).toBe(confirmed);
  });

  it("test_nextBooking_onlyPastOrOtherRooms_returnsUndefined", () => {
    const bookings = [
      booking("past", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
      booking("other-room", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { roomId: "odra" }),
    ];
    expect(nextBooking(bookings, "wisla", now)).toBeUndefined();
  });
});
