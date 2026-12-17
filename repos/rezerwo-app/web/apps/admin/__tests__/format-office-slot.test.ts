import { describe, expect, it } from "vitest";
import { formatOfficeSlot } from "@rezerwo/date-utils";

describe("formatOfficeSlot", () => {
  it("test_formatOfficeSlot_warsawWinter_formatsDayAndHoursInOfficeTime", () => {
    expect(formatOfficeSlot("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });

  it("test_formatOfficeSlot_lisbonOffice_usesLisbonTimeNotWarsaw", () => {
    expect(formatOfficeSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
  });

  it("test_formatOfficeSlot_afterMidnightInOffice_showsNextDay", () => {
    expect(formatOfficeSlot("2026-12-17T23:30:00Z", "2026-12-18T00:30:00Z", "Europe/Warsaw")).toBe("18 gru, 00:30–01:30");
  });
});
