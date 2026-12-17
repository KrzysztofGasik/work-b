const content = [
  "office,room,date,bookings",
  "Warszawa,Wisła,2026-12-07,4",
  "Warszawa,Wisła,2026-12-14,6",
].join("\n");

export const financeCsv = {
  fileName: "occupancy-2026-12-07.csv",
  requestedDate: "2026-12-10",
  expectedRoomRows: ["Warszawa,Wisła,2026-12-07,4"],
  body: content,
};
