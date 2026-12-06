import { afterEach, describe, expect, it, vi } from "vitest";
import { companyTodayISO, nextDepartureOf, upcomingDepartures } from "./nextDepartures";
import { fetchTripsInternal } from "./api";
import type { Trip } from "@/components/site/TripCard";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("companyTodayISO — the calendar day in Europe/Madrid", () => {
  const cases: [string, string][] = [
    ["2026-12-02T22:59:00Z", "2026-12-02"], // 23:59 in Madrid (CET, UTC+1)
    ["2026-12-02T23:30:00Z", "2026-12-03"], // 00:30 in Madrid: already the next day
    ["2026-07-15T21:59:00Z", "2026-07-15"], // 23:59 in Madrid (CEST, UTC+2)
    ["2026-07-15T22:00:00Z", "2026-07-16"],
    ["2027-03-28T00:59:00Z", "2027-03-28"], // summer time starts at 01:00 UTC
    ["2027-10-30T22:30:00Z", "2027-10-31"], // still CEST
    ["2027-10-31T23:30:00Z", "2027-11-01"], // CET again
  ];

  it.each(cases)("%s → %s", (instant, expected) => {
    expect(companyTodayISO(new Date(instant))).toBe(expected);
  });

  it.each(cases)("without time zone data: %s → %s", (instant, expected) => {
    vi.spyOn(Intl, "DateTimeFormat").mockImplementation(() => {
      throw new RangeError("no time zone data");
    });
    expect(companyTodayISO(new Date(instant))).toBe(expected);
  });
});

type T = Partial<Trip> & { slug: string };
const TODAY = "2026-12-02";

function trip(slug: string, extra: Partial<Trip> = {}): T {
  return { slug, destination: slug, tripType: "open", status: "Open", departures: [], ...extra };
}
function dep(date: string, returnDate?: string) {
  return { tourId: date, date, returnDate, availableSlots: 5 };
}

describe("nextDepartureOf — strictly after today, structured dates only", () => {
  it("a future departure counts; one leaving today does not", () => {
    expect(
      nextDepartureOf(trip("a", { departures: [dep("2026-12-03", "2026-12-08")] }), TODAY),
    ).toEqual({
      date: "2026-12-03",
      returnDate: "2026-12-08",
    });
    expect(
      nextDepartureOf(trip("b", { departures: [dep(TODAY, "2026-12-08")] }), TODAY),
    ).toBeNull();
    expect(
      nextDepartureOf(trip("c", { departures: [dep("2026-11-18", "2026-11-29")] }), TODAY),
    ).toBeNull();
  });

  it("past departures are skipped: the next one is used (Helsinki, live data 02/12)", () => {
    const helsinki = trip("helsinki", {
      departures: [dep("2026-08-22", "2026-08-30"), dep("2027-06-05", "2027-06-13")],
      departureDate: "2026-08-22",
      returnDate: "2026-08-30",
    });
    expect(nextDepartureOf(helsinki, TODAY)).toEqual({
      date: "2027-06-05",
      returnDate: "2027-06-13",
    });
  });

  it("Catalogue and Past trips never count, whatever their dates", () => {
    const future = [dep("2027-05-08", "2027-05-15")];
    expect(
      nextDepartureOf(trip("cat", { tripType: "catalogue", departures: future }), TODAY),
    ).toBeNull();
    expect(
      nextDepartureOf(trip("past", { tripType: "past", departures: future }), TODAY),
    ).toBeNull();
    // Payloads without tripType (static data, old API).
    const legacy = { slug: "legacy", departures: future };
    expect(nextDepartureOf(legacy, TODAY)?.date).toBe("2027-05-08");
    expect(nextDepartureOf({ ...legacy, status: "Past" }, TODAY)).toBeNull();
    expect(nextDepartureOf({ ...legacy, status: "Completed" }, TODAY)).toBeNull();
    expect(nextDepartureOf({ ...legacy, mapCategoryOverride: "catalog" }, TODAY)).toBeNull();
  });

  it("missing / invalid dates and display text never count (no guessing)", () => {
    const bad = trip("bad", {
      departures: [dep("TBD"), dep("2027-02-30"), dep("")],
      dates: "18 Sep 2027 - 24 Sep 2027",
      month: "September",
      estimatedNextDate: "2027-09-01",
    });
    expect(nextDepartureOf(bad, TODAY)).toBeNull();
    expect(nextDepartureOf(trip("none", { dates: "Dates on request" }), TODAY)).toBeNull();
  });

  it("the backend's nextDepartureDate counts (trip dates without a departure row — Copenhagen)", () => {
    const copenhagen = trip("copenhagen", {
      dates: "18 Sep 2027 - 24 Sep 2027",
      nextDepartureDate: "2027-09-18",
      nextReturnDate: "2027-09-24",
    });
    expect(nextDepartureOf(copenhagen, TODAY)).toEqual({
      date: "2027-09-18",
      returnDate: "2027-09-24",
    });
    // …but is re-checked against today too.
    expect(nextDepartureOf({ ...copenhagen, nextDepartureDate: TODAY }, TODAY)).toBeNull();
  });

  it("a return day before the departure is dropped", () => {
    expect(
      nextDepartureOf(trip("x", { departures: [dep("2027-01-10", "2027-01-01")] }), TODAY),
    ).toEqual({
      date: "2027-01-10",
      returnDate: undefined,
    });
  });
});

describe("upcomingDepartures — the Next departures list", () => {
  // The live /public/tours?site=trip payload of 02/12/2026 as the site maps it.
  const LIVE: T[] = [
    trip("milan-salone-del-mobile-2026-copy", { departures: [dep("2027-04-14", "2027-04-18")] }),
    trip("architecture-trip-to-japan-tradition-contemporary-copy", {
      departures: [dep("2027-03-17", "2027-03-28")],
    }),
    trip("argentina", {
      tripType: "past",
      status: "Past",
      departures: [dep("2026-08-27", "2026-08-31")],
    }),
    trip("chinese-architecture", { departures: [dep("2027-10-10", "2027-10-23")] }),
    trip("brazilian-architecture-niemeyer", { tripType: "catalogue" }),
    trip("architecture-of-france", { tripType: "catalogue" }),
    trip("architecture-trip-to-chicago", { departures: [dep("2027-05-08", "2027-05-15")] }),
    trip("trip-architecture-south-of-france", { departures: [dep("2027-04-20", "2027-04-24")] }),
    trip("study-trip-to-copenhagen", { dates: "18 Sep 2027 - 24 Sep 2027" }),
    trip("a-journey-through-moroccan-architecture", {
      departures: [dep("2026-12-05", "2026-12-10")],
    }),
    trip("milan-salone-del-mobile", {
      tripType: "past",
      status: "Past",
      dates: "01 Apr 2027 - 18 Apr 2027",
    }),
    trip("architecture-trip-to-helsinki-alvar-aalto", {
      departures: [dep("2026-08-22", "2026-08-30"), dep("2027-06-05", "2027-06-13")],
    }),
    trip("architecture-trip-to-argentinauruguay", {
      tripType: "past",
      status: "Past",
      departures: [dep("2026-11-18", "2026-11-29")],
    }),
    trip("architectural-trip-to-brazil", { departures: [dep("2027-01-21", "2027-01-30")] }),
    { slug: "alvar-aalto-architecture", mapCategoryOverride: "catalog", departures: [] },
  ];

  it("keeps only future departures, soonest first, each with its next date", () => {
    const out = upcomingDepartures(LIVE, TODAY);
    expect(out.map((t) => [t.slug, t.nextDepartureDate])).toEqual([
      ["a-journey-through-moroccan-architecture", "2026-12-05"],
      ["architectural-trip-to-brazil", "2027-01-21"],
      ["architecture-trip-to-japan-tradition-contemporary-copy", "2027-03-17"],
      ["milan-salone-del-mobile-2026-copy", "2027-04-14"],
      ["trip-architecture-south-of-france", "2027-04-20"],
      ["architecture-trip-to-chicago", "2027-05-08"],
      ["architecture-trip-to-helsinki-alvar-aalto", "2027-06-05"],
      ["chinese-architecture", "2027-10-10"],
    ]);
    const helsinki = out.find((t) => t.slug === "architecture-trip-to-helsinki-alvar-aalto")!;
    expect(helsinki.departures?.map((d) => d.date)).toEqual(["2027-06-05"]);
    expect(helsinki.departureDate).toBe("2027-06-05");
    expect(helsinki.nextReturnDate).toBe("2027-06-13");
  });

  it("with the backend's nextDepartureDate, trips without a departure row are placed by it", () => {
    const withBackend = LIVE.map((t) =>
      t.slug === "study-trip-to-copenhagen"
        ? { ...t, nextDepartureDate: "2027-09-18", nextReturnDate: "2027-09-24" }
        : t,
    );
    const slugs = upcomingDepartures(withBackend, TODAY).map((t) => t.slug);
    expect(slugs.slice(-2)).toEqual(["study-trip-to-copenhagen", "chinese-architecture"]);
  });

  it("drops a departure the day it leaves (Madrid midnight, fixed 'now')", () => {
    const morocco = LIVE.filter((t) => t.slug === "a-journey-through-moroccan-architecture");
    expect(
      upcomingDepartures(morocco, companyTodayISO(new Date("2026-12-04T22:59:00Z"))),
    ).toHaveLength(1);
    // 23:30 UTC on 4 Dec = 00:30 on 5 Dec in Madrid: the departure day itself.
    expect(
      upcomingDepartures(morocco, companyTodayISO(new Date("2026-12-04T23:30:00Z"))),
    ).toHaveLength(0);
  });

  it("lists a trip once and breaks date ties by name", () => {
    const out = upcomingDepartures(
      [
        trip("b", { destination: "Beta", departures: [dep("2027-02-01")] }),
        trip("a", { destination: "Alpha", departures: [dep("2027-02-01")] }),
        trip("a", { destination: "Alpha", departures: [dep("2027-02-01")] }),
      ],
      TODAY,
    );
    expect(out.map((t) => t.slug)).toEqual(["a", "b"]);
  });
});

// (30 s timeout: the first trip mapped builds the dotted world map for its pin — slow in Node.)
describe("fetchTripsInternal({ upcoming: true })", { timeout: 30000 }, () => {
  const apiItem = (slug: string, extra: Record<string, unknown>) => ({
    slug,
    title: slug,
    city: "City",
    country: "Country",
    continent: "European Architecture",
    lat: 41.38,
    lng: 2.17,
    heroImage: "https://example.com/cover.jpg",
    gallery: [],
    meta: [],
    relatedSlugs: [],
    departures: [],
    status: "Open",
    price: "€ 2,650",
    tripType: "open",
    ...extra,
  });

  function mockApi(list: unknown[] | "down") {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        calls.push(url);
        if (list === "down") throw new Error("network down");
        const body = url.includes("/tours")
          ? { data: list, meta: { total: list.length, page: null, limit: 2000 } }
          : { data: [], meta: { total: 0, page: null, limit: null } };
        return new Response(JSON.stringify(body), { status: 200 });
      }),
    );
    return calls;
  }

  it("asks the backend for upcoming trips and re-checks an older backend's full list", async () => {
    const calls = mockApi([
      apiItem("past-first-departure", {
        departures: [
          { tourId: "1", date: "2020-08-22", returnDate: "2020-08-30", availableSlots: 3 },
          { tourId: "2", date: "2099-06-05", returnDate: "2099-06-13", availableSlots: 3 },
        ],
      }),
      apiItem("over", {
        tripType: "past",
        status: "Past",
        departures: [{ tourId: "3", date: "2020-11-18", availableSlots: 1 }],
      }),
      apiItem("catalogue", { tripType: "catalogue", price: null }),
      apiItem("soon", { departures: [{ tourId: "4", date: "2098-01-10", availableSlots: 2 }] }),
      apiItem("text-only", { dates: "18 Sep 2099 - 24 Sep 2099" }),
    ]);
    const trips = await fetchTripsInternal({ upcoming: true });
    expect(calls.some((u) => u.includes("/tours?") && u.includes("upcoming=true"))).toBe(true);
    // No catalogue destination record is fetched / appended for this list.
    expect(calls.some((u) => u.includes("/destinations"))).toBe(false);
    expect(trips.map((t) => [t.slug, t.nextDepartureDate])).toEqual([
      ["soon", "2098-01-10"],
      ["past-first-departure", "2099-06-05"],
    ]);
    expect(trips[1].departures?.map((d) => d.date)).toEqual(["2099-06-05"]);
  });

  it("uses the backend's nextDepartureDate", async () => {
    mockApi([
      apiItem("copenhagen", { nextDepartureDate: "2099-09-18", nextReturnDate: "2099-09-24" }),
    ]);
    const [copenhagen] = await fetchTripsInternal({ upcoming: true });
    expect([copenhagen.nextDepartureDate, copenhagen.nextReturnDate]).toEqual([
      "2099-09-18",
      "2099-09-24",
    ]);
  });

  it("API down: the static fallback only brings future departures, in order", async () => {
    mockApi("down");
    const today = companyTodayISO();
    const trips = await fetchTripsInternal({ upcoming: true });
    const dates = trips.map((t) => t.nextDepartureDate!);
    expect(dates.every((d) => d > today)).toBe(true);
    expect([...dates].sort()).toEqual(dates);
    for (const t of trips) {
      expect(t.tripType).toBe("open");
      for (const d of t.departures ?? []) expect(d.date.slice(0, 10) > today).toBe(true);
    }
  });
});
