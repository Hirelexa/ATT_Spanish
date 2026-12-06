import { afterEach, describe, expect, it, vi } from "vitest";
import { isPastTrip, pastTrips, staticFallbackTrips } from "./tripTypes";
import { fetchMapTripsInternal, fetchTripsInternal } from "./api";
import { TRIPS } from "@/data/trips";
import { isFullTrip, tripKind, type Trip } from "@/components/site/TripCard";
import { getTripStatusCategory, mapPinTrips } from "@/components/site/MapSection";
import { todayISO } from "./dates";

const PAST = { date: "2020-08-22", returnDate: "2020-08-30" };
const FUTURE = { date: "2099-06-05", returnDate: "2099-06-13" };

function apiTrip(slug: string, extra: Record<string, unknown>) {
  return {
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
    ...extra,
  };
}

// The live payload shape (public /tours?site=trip): two Past trips (one of
// them outside the map's hand-picked slugs), an Open trip whose first
// departure is over but has a later one, a Full Open trip and two Catalogue
// trips that the old hard-coded "completed" lists forced to Past.
const LIST = [
  apiTrip("architecture-trip-to-argentinauruguay", {
    tripType: "past",
    status: "Past",
    lat: -34.6,
    lng: -58.38,
    departures: [{ tourId: "arg", ...PAST, availableSlots: 16 }],
  }),
  apiTrip("argentina", {
    tripType: "past",
    status: "Past",
    lat: -34.6,
    lng: -58.38,
    price: null,
    departures: [{ tourId: "arg2", ...PAST, availableSlots: 20 }],
  }),
  apiTrip("architecture-trip-to-helsinki-alvar-aalto", {
    tripType: "open",
    lat: 60.17,
    lng: 24.94,
    departures: [
      { tourId: "fi1", ...PAST, availableSlots: 11 },
      { tourId: "fi2", ...FUTURE, availableSlots: 16 },
    ],
  }),
  apiTrip("architecture-trip-to-chicago", {
    tripType: "open",
    status: "Full",
    lat: 41.88,
    lng: -87.63,
    departures: [{ tourId: "chi", ...FUTURE, availableSlots: 0 }],
  }),
  apiTrip("architecture-trip-to-oslo-norway", { tripType: "catalogue", price: null }),
  apiTrip("spanish-architecture-catalan-modernism", { tripType: "catalogue", price: null }),
];

function mockApi(list: unknown[] | "down") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL) => {
      const url = String(input);
      if (list === "down") throw new Error("network down");
      const body = url.includes("/tours")
        ? { data: list, meta: { total: list.length, page: null, limit: 2000 } }
        : url.includes("/destinations")
          ? { data: [], meta: { total: 0, page: null, limit: null } }
          : [];
      return new Response(JSON.stringify(body), { status: 200 });
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isPastTrip — backend tripType is the source of truth (T11/T16)", () => {
  it("an Open trip with a later departure is not past, even after its first departure", () => {
    const trip = {
      slug: "x",
      tripType: "open" as const,
      departures: [
        { tourId: "1", ...PAST, availableSlots: 1 },
        { tourId: "2", ...FUTURE, availableSlots: 1 },
      ],
    };
    expect(isPastTrip(trip)).toBe(false);
  });

  it("a Full trip is not past", () => {
    expect(isPastTrip({ slug: "x", tripType: "open", status: "Full" })).toBe(false);
    expect(tripKind({ status: "Full", tripType: "open" })).toBe("open");
    expect(getTripStatusCategory({ slug: "x", status: "Full", tripType: "open" } as Trip)).toBe(
      "open",
    );
  });

  it("the backend type wins over the old slug list and status strings", () => {
    expect(isPastTrip({ slug: "hello-world", tripType: "catalogue", status: "Completed" })).toBe(
      false,
    );
    expect(isPastTrip({ slug: "architecture-trip-to-oslo-norway", tripType: "catalogue" })).toBe(
      false,
    );
    expect(isPastTrip({ slug: "argentina", tripType: "past" })).toBe(true);
  });

  it("without a tripType: status, legacy slugs or dates that have all passed", () => {
    expect(isPastTrip({ slug: "hello-world" })).toBe(false);
    expect(isPastTrip({ slug: "milan-salone-del-mobile" })).toBe(true);
    expect(isPastTrip({ slug: "x", status: "Completed" })).toBe(true);
    expect(isPastTrip({ slug: "x", status: "Full" })).toBe(false);
    expect(
      isPastTrip({ slug: "x", departures: [{ tourId: "1", ...PAST, availableSlots: 1 }] }),
    ).toBe(true);
    expect(
      isPastTrip({
        slug: "x",
        departures: [
          { tourId: "1", ...PAST, availableSlots: 1 },
          { tourId: "2", ...FUTURE, availableSlots: 1 },
        ],
      }),
    ).toBe(false);
  });
});

describe("homepage past shelf, /trips map legend and Trip-type filter agree", () => {
  // (30 s timeout: fetchMapTripsInternal builds the dotted world map once — slow in Node.)
  it("count the same Past trips for the same API data", async () => {
    mockApi(LIST);
    const trips = await fetchTripsInternal();
    const mapTrips = await fetchMapTripsInternal();

    // Homepage: CalendarGrid's "Show past trips (n)" = pastTrips(map + list trips).
    const shelf = pastTrips([...mapTrips, ...trips])
      .map((t) => t.slug)
      .sort();
    // /trips map legend "Past trips (n)" = pins in the "completed" category.
    const legend = mapPinTrips(mapTrips)
      .filter((t) => t.statusCategory === "completed")
      .map((t) => t.slug)
      .sort();
    // /trips "Trip type: Past trips" filter.
    const dropdown = trips
      .filter((t) => tripKind(t) === "past")
      .map((t) => t.slug)
      .sort();

    const expected = ["architecture-trip-to-argentinauruguay", "argentina"];
    expect(shelf).toEqual(expected);
    expect(legend).toEqual(expected);
    expect(dropdown).toEqual(expected);

    const helsinki = trips.find((t) => t.slug === "architecture-trip-to-helsinki-alvar-aalto")!;
    expect(tripKind(helsinki)).toBe("open");
    const chicagoPin = mapPinTrips(mapTrips).find(
      (t) => t.slug === "architecture-trip-to-chicago",
    )!;
    expect(chicagoPin.statusCategory).toBe("open");
    expect(isFullTrip(chicagoPin)).toBe(true);
  }, 30000);
});

describe("static trips never bring stale dates back (T6)", () => {
  it("are not injected when the API answered, even if scheduled slugs are missing", async () => {
    mockApi(LIST);
    const slugs = (await fetchTripsInternal()).map((t) => t.slug);
    expect(slugs.sort()).toEqual(LIST.map((t) => t.slug).sort());
    expect(slugs).not.toContain("architectural-trip-to-brazil");
  });

  it("API down: the static fallback has no departure that is over and no dated Catalogue trip", async () => {
    mockApi("down");
    const trips = await fetchTripsInternal();
    const today = todayISO();
    expect(trips.length).toBeGreaterThan(0);
    for (const trip of trips) {
      for (const d of trip.departures ?? []) {
        expect((d.returnDate || d.date).slice(0, 10) >= today).toBe(true);
      }
      if (trip.tripType === "catalogue") {
        expect(trip.dates).toBe("");
        expect(trip.departures ?? []).toHaveLength(0);
      }
      expect(isPastTrip(trip)).toBe(false);
    }
    // 18–29 Nov 2026 and Oct 2026 are over: never shown as upcoming.
    expect(trips.map((t) => t.slug)).not.toContain("architecture-trip-to-argentinauruguay");
    expect(trips.map((t) => t.slug)).not.toContain("architectural-trip-to-brazil");
  });

  it("staticFallbackTrips keeps only upcoming departures", () => {
    const out = staticFallbackTrips(TRIPS, "2027-01-01");
    const helsinki = out.find((t) => t.slug === "architecture-trip-to-helsinki-alvar-aalto")!;
    expect(helsinki.departures?.map((d) => d.date.slice(0, 10))).toEqual(["2027-06-05"]);
    expect(helsinki.departureDate?.slice(0, 10)).toBe("2027-06-05");
    expect(
      out.find(
        (t) => t.slug === "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech",
      ),
    ).toBeUndefined();
  });
});
