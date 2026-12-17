import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Booking } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

const mocks = vi.hoisted(() => ({ bookings: [] as Booking[] }));
vi.mock("@rezerwo/api-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@rezerwo/api-client")>();
  return { ...actual, getRooms: async () => actual.sampleRooms, getBookings: async () => mocks.bookings };
});

function booking(roomId: string, roomName: string, office: string, startsAt: string, endsAt: string, status: Booking["status"] = "confirmed"): Booking {
  return { id: `${roomId}-${startsAt}`, roomId, roomName, office, startsAt, endsAt, title: "Spotkanie", attendees: 2, status };
}

async function roomsTable() {
  const card = screen.getByRole("heading", { name: "Sale biura" }).closest("section")!;
  await within(card).findByText("Wisła");
  return within(card).getByRole("table");
}
function nextBookingCell(table: HTMLElement, room: string) {
  return within(within(table).getByRole("row", { name: new RegExp(room) })).getAllByRole("cell").at(-1);
}

afterEach(() => { vi.useRealTimers(); mocks.bookings = []; });

describe("admin page", () => {
  it("shows the two manager screens", () => {
    render(<AdminPage />);
    expect(screen.getByRole("heading", { name: "Sale biura" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Rezerwacje biura" })).toBeInTheDocument();
  });

  it("test_AdminPage_header_showsOfficeOverviewHeading", () => {
    render(<AdminPage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Przegląd biura" })).toBeInTheDocument();
    expect(screen.queryByText("Panel administracyjny")).toBeNull();
    expect(screen.getByText("Panel office managera")).toBeInTheDocument();
    expect(screen.getByText("Sale i rezerwacje biura w Warszawie.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(screen.getByText("Sale i rezerwacje biura w Lizbonie.")).toBeInTheDocument();
  });

  it("test_AdminPage_roomsTable_addsNextBookingAsLastColumn", async () => {
    render(<AdminPage />);
    const table = await roomsTable();
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
  });

  it("test_AdminPage_nextBooking_showsOfficeTimeSlotOrBrak", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-17T12:00:00Z"));
    mocks.bookings = [
      booking("wisla", "Wisła", "Warszawa", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "cancelled"),
      booking("wisla", "Wisła", "Warszawa", "2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("odra", "Odra", "Warszawa", "2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
      booking("tejo", "Tejo", "Lizbona", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z"),
    ];
    render(<AdminPage />);
    const table = await roomsTable();
    expect(nextBookingCell(table, "Wisła")).toHaveTextContent("19 gru, 12:00–13:00");
    expect(nextBookingCell(table, "Odra")).toHaveTextContent("brak");

    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBookingCell(table, "Tejo")).toHaveTextContent("18 gru, 10:00–11:00");
    expect(nextBookingCell(table, "Douro")).toHaveTextContent("brak");
  });
});
