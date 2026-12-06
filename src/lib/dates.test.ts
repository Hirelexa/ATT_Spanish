import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  diffDaysISO,
  formatDateDMY,
  formatDateRangeDMY,
  formatDateTimeDMY,
  maskDMYInput,
  parseDMY,
  parseISODate,
  toISODate,
} from "./dates";

// Expectations hold in every timezone (run with TZ=America/New_York, Europe/Madrid…).
describe("dates (DD/MM/YYYY, timezone-safe)", () => {
  it("formats ISO dates as DD/MM/YYYY without shifting the day", () => {
    expect(formatDateDMY("2026-05-05")).toBe("05/05/2026");
    expect(formatDateDMY("2026-12-31T00:00:00Z")).toBe("31/12/2026");
    expect(formatDateDMY("2026-03-29T10:30:00")).toBe("29/03/2026");
    expect(formatDateDMY("25/12/2026")).toBe("25/12/2026");
    expect(formatDateDMY(new Date(2027, 0, 2))).toBe("02/01/2027");
    expect(formatDateDMY("")).toBe("");
    expect(formatDateDMY(null)).toBe("");
    expect(formatDateDMY("On request")).toBe("On request");
  });

  it("formats date-times as DD/MM/YYYY HH:MM (24 h, wall clock kept)", () => {
    expect(formatDateTimeDMY("2026-05-05T07:05:00")).toBe("05/05/2026 07:05");
    expect(formatDateTimeDMY("2026-05-05T19:40:00+02:00")).toBe("05/05/2026 19:40");
    expect(formatDateTimeDMY("2026-05-05")).toBe("05/05/2026");
    expect(formatDateTimeDMY(new Date(2026, 4, 5, 21, 9))).toBe("05/05/2026 21:09");
  });

  it("parses local dates (no UTC midnight)", () => {
    const d = parseISODate("2027-04-01");
    expect(d?.getFullYear()).toBe(2027);
    expect(d?.getMonth()).toBe(3);
    expect(d?.getDate()).toBe(1);
    expect(parseISODate("2027-02-30")).toBeNull();
    expect(toISODate(new Date(2027, 3, 1))).toBe("2027-04-01");
  });

  it("adds calendar days across DST changes and month/year ends", () => {
    expect(addDaysISO("2026-03-27", 3)).toBe("2026-03-30"); // EU DST starts 29/03/2026
    expect(addDaysISO("2026-10-23", 3)).toBe("2026-10-26"); // EU DST ends 25/10/2026
    expect(addDaysISO("2026-03-07", 3)).toBe("2026-03-10"); // US DST starts 08/03/2026
    expect(addDaysISO("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDaysISO("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDaysISO("", 3)).toBe("");
    expect(diffDaysISO("2026-03-27", "2026-04-03")).toBe(7);
  });

  it("accepts typed DD/MM/YYYY in several shapes", () => {
    expect(parseDMY("25/12/2026")).toBe("2026-12-25");
    expect(parseDMY("25122026")).toBe("2026-12-25");
    expect(parseDMY("5/3/2027")).toBe("2027-03-05");
    expect(parseDMY("05-03-2027")).toBe("2027-03-05");
    expect(parseDMY("05.03.2027")).toBe("2027-03-05");
    expect(parseDMY("31/02/2027")).toBeNull();
    expect(parseDMY("12/25/2026")).toBeNull(); // US order is not a valid DD/MM date
    expect(parseDMY("25/12")).toBeNull();
  });

  it("masks typing into DD/MM/YYYY", () => {
    expect(maskDMYInput("2")).toBe("2");
    expect(maskDMYInput("251")).toBe("25/1");
    expect(maskDMYInput("2512")).toBe("25/12");
    expect(maskDMYInput("25122026")).toBe("25/12/2026");
    expect(maskDMYInput("25/12/2026")).toBe("25/12/2026");
    expect(maskDMYInput("25-12-2026")).toBe("25/12/2026");
    expect(maskDMYInput("ab25x")).toBe("25");
    // typing digit by digit after the auto-inserted slashes
    expect(maskDMYInput("25/1")).toBe("25/1");
    expect(maskDMYInput("25/12")).toBe("25/12");
    expect(maskDMYInput("25/122")).toBe("25/12/2");
    expect(maskDMYInput("01/042027")).toBe("01/04/2027");
    expect(maskDMYInput("5/3/2027")).toBe("5/3/2027");
    expect(maskDMYInput("25/")).toBe("25/");
  });

  it("formats ranges", () => {
    expect(formatDateRangeDMY("2026-05-05", "2026-05-12")).toBe("05/05/2026 – 12/05/2026");
    expect(formatDateRangeDMY("2026-05-05", "")).toBe("05/05/2026");
  });
});
