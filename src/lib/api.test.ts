import { describe, it, expect, vi } from "vitest";
import {
  deriveMonth,
  formatTripDates,
  parseDateSafe,
  findStaticTrip,
  fetchTripInternal,
} from "./api";

describe("Month Fallback Logic (PR #60 Requirement 1)", () => {
  it("uses item.month when it contains a valid value", () => {
    expect(deriveMonth("OCTOBER 2026", "2026-10-15", "November")).toBe("OCTOBER 2026");
    expect(deriveMonth("June", null, null)).toBe("June");
  });

  it("derives month from departureDate when item.month is missing, '-', or '—'", () => {
    expect(deriveMonth(undefined, "2026-10-15", "November")).toBe("October");
    expect(deriveMonth("-", "2026-10-15", "November")).toBe("October");
    expect(deriveMonth("—", "2026-12-01", undefined)).toBe("December");
    expect(deriveMonth("   ", "2026-03-20", null)).toBe("March");
  });

  it("handles invalid dates gracefully without throwing errors", () => {
    expect(() => deriveMonth(undefined, "invalid-date-string", "November")).not.toThrow();
    expect(deriveMonth(undefined, "invalid-date-string", "November")).toBe("November");
    expect(deriveMonth("-", "not-a-date", null)).toBe("-");
  });

  it("falls back to '-' when all month sources are unavailable or invalid", () => {
    expect(deriveMonth(null, null, null)).toBe("-");
    expect(deriveMonth("-", "", "—")).toBe("-");
  });
});

describe("Date Formatting Logic (PR #60 Requirement 2)", () => {
  // Client 25/11: real departure dates are shown as DD/MM/YYYY (they win over
  // the backend's display text); the text is only used without a real date.
  it("prefers the real departure dates (DD/MM/YYYY) over item.dates text", () => {
    expect(formatTripDates("15 — 22 October 2026", "2026-10-15", "2026-10-22", "10 — 12 Nov")).toBe(
      "15/10/2026 – 22/10/2026",
    );
  });

  it("uses item.dates when there is no real departure date", () => {
    expect(formatTripDates("15 — 22 October 2026", undefined, undefined, "10 — 12 Nov")).toBe(
      "15 — 22 October 2026",
    );
  });

  it("formats a date range in the same month as 'DD/MM/YYYY – DD/MM/YYYY'", () => {
    expect(formatTripDates("Dates on request", "2026-10-15", "2026-10-22")).toBe(
      "15/10/2026 – 22/10/2026",
    );
  });

  it("formats a single date as 'DD/MM/YYYY'", () => {
    expect(formatTripDates("-", "2026-10-15", undefined)).toBe("15/10/2026");
    expect(formatTripDates(undefined, "2026-10-15", "2026-10-15")).toBe("15/10/2026");
  });

  it("formats a range across different months in the same year", () => {
    expect(formatTripDates(undefined, "2026-10-28", "2026-11-05")).toBe("28/10/2026 – 05/11/2026");
  });

  it("formats a range across different years", () => {
    expect(formatTripDates(undefined, "2026-12-28", "2027-01-05")).toBe("28/12/2026 – 05/01/2027");
  });

  it("falls back to staticDates when departureDate is invalid or missing", () => {
    expect(formatTripDates("Dates on request", "invalid-date", null, "10 — 15 June 2026")).toBe(
      "10 — 15 June 2026",
    );
  });

  it("falls back to 'Dates on request' when dates are unavailable or invalid", () => {
    expect(formatTripDates(null, null, null, null)).toBe("Dates on request");
    expect(formatTripDates("—", "bad-date", undefined, "-")).toBe("Dates on request");
  });
});

describe("Trip Fetch Fallback & Legacy Routes (PR #60 Requirement 3)", () => {
  it("resolves legacy routes like '/trips/oslo' or 'oslo' via findStaticTrip", () => {
    const trip = findStaticTrip("oslo");
    expect(trip).toBeDefined();
    expect(trip?.destination).toBe("Oslo");

    const legacyPrefixTrip = findStaticTrip("trips/architecture-trip-to-chicago");
    expect(legacyPrefixTrip).toBeDefined();
    expect(legacyPrefixTrip?.slug).toBe("architecture-trip-to-chicago");
  });

  it("falls back to static trip on API failure in fetchTripInternal", async () => {
    const consoleSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const trip = await fetchTripInternal("oslo");
    expect(trip).toBeDefined();
    expect(trip?.slug).toBe("oslo");
    consoleSpy.mockRestore();
  });
});

describe("Date Parser Utility", () => {
  it("safely parses YYYY-MM-DD format without UTC date shift", () => {
    const d = parseDateSafe("2026-10-15");
    expect(d).not.toBeNull();
    expect(d?.getDate()).toBe(15);
    expect(d?.getFullYear()).toBe(2026);
  });

  it("returns null for invalid inputs", () => {
    expect(parseDateSafe("invalid")).toBeNull();
    expect(parseDateSafe("")).toBeNull();
    expect(parseDateSafe(null)).toBeNull();
  });
});
