import type { Booking } from "@rezerwo/api-client";

/** Confirmed booking of the room with the earliest start that has not ended yet at `now` (an ongoing one counts). */
export function nextBooking(bookings: Booking[], roomId: string, now: number): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && Date.parse(booking.endsAt) > now)
    .reduce<Booking | undefined>((earliest, booking) => (!earliest || Date.parse(booking.startsAt) < Date.parse(earliest.startsAt) ? booking : earliest), undefined);
}
