/**
 * Past trips (client items T11/T16) — ONE definition for the whole site.
 *
 *  - Open trip: has specific dates (a trip that is Full stays Open, with its
 *    Full marker — availability is not a trip type).
 *  - Past trip: its dates have passed (automatic).
 *  - Catalogue trip: no dates.
 *
 * The backend computes this per trip as `tripType` (we_travel crud.trip_type_of)
 * and it is the source of truth: the homepage "Show past trips" shelf, the
 * /trips map legend and pins, and the /trips "Trip type" filter all read it
 * through `isPastTrip`, so their counts agree. The heuristics below only run
 * for payloads WITHOUT a tripType (static fallback data, Make Your Own Trip
 * pins, old API versions).
 */
import type { Trip } from "@/components/site/TripCard";
import { todayISO } from "@/lib/dates";

/**
 * Legacy WordPress editions that are over but were imported without dates.
 * Fallback ONLY (no tripType). Slugs the backend classifies otherwise (most of
 * the old list is Catalogue now) are deliberately not listed.
 */
export const LEGACY_PAST_SLUGS: ReadonlySet<string> = new Set([
  "milan-salone-del-mobile", // 22–26 Apr 2026
  "trip-of-architecture-and-design-milan", // 31 Oct – 3 Nov 2024
  "study-trip-to-copenhagen-2023", // 3–8 Jul 2023
]);

const PAST_STATUSES = new Set([
  "past",
  "completed",
  "complete",
  "archived",
  "finalizado",
  "completado",
]);
const COMPLETED_IMAGE_RE = /completed|complited|coperend/i;

type TripTypeFields = Partial<
  Pick<
    Trip,
    | "slug"
    | "status"
    | "tripType"
    | "mapCategoryOverride"
    | "departures"
    | "departureDate"
    | "returnDate"
    | "image"
  >
>;

/** Last day ("YYYY-MM-DD") the trip is travelling, from its departures / dates. */
export function lastTripDay(trip: TripTypeFields): string | undefined {
  const ends = (trip.departures ?? []).map((d) => (d.returnDate || d.date || "").slice(0, 10));
  const own = (trip.returnDate || trip.departureDate || "").slice(0, 10);
  if (own) ends.push(own);
  return ends.filter(Boolean).sort().pop();
}

/** True for a Past trip — the backend's tripType when present, else the legacy heuristics. */
export function isPastTrip(trip: TripTypeFields, today: string = todayISO()): boolean {
  const type = trip.tripType;
  if (type === "open" || type === "past" || type === "catalogue") return type === "past";
  if (trip.mapCategoryOverride === "catalog" || trip.mapCategoryOverride === "customize")
    return false;
  if (trip.mapCategoryOverride === "completed") return true;
  const slug = (trip.slug || "").toLowerCase();
  if (slug.startsWith("mot-") || slug.startsWith("make-your-own-trip")) return false;
  if (LEGACY_PAST_SLUGS.has(slug) || slug.includes("completed")) return true;
  if (PAST_STATUSES.has((trip.status || "").trim().toLowerCase())) return true;
  if (trip.image && COMPLETED_IMAGE_RE.test(trip.image)) return true;
  const last = lastTripDay(trip);
  return Boolean(last && last < today);
}

/** The Past trips of a list, once each (homepage "Show past trips" shelf). */
export function pastTrips<T extends TripTypeFields & { slug: string }>(trips: T[]): T[] {
  const seen = new Set<string>();
  return trips.filter((trip) => {
    if (!trip || seen.has(trip.slug) || !isPastTrip(trip)) return false;
    seen.add(trip.slug);
    return true;
  });
}

/**
 * The static data (src/data/trips.ts) is only used when the trips API fails
 * completely. Its hard-coded dates age, so a static trip never comes back with
 * a departure that is over: past departures are dropped, a dated trip whose
 * dates have all passed is left out, and a trip without dates is Catalogue.
 */
export function staticFallbackTrips(trips: Trip[], today: string = todayISO()): Trip[] {
  const out: Trip[] = [];
  for (const trip of trips) {
    const departures = trip.departures ?? [];
    const notOver = (end: string | undefined) => (end || "").slice(0, 10) >= today;
    if (departures.length > 0) {
      const upcoming = departures.filter((d) => notOver(d.returnDate || d.date));
      if (upcoming.length === 0) continue;
      out.push({
        ...trip,
        tripType: "open",
        departures: upcoming,
        departureDate: upcoming[0].date,
        returnDate: upcoming[0].returnDate ?? trip.returnDate,
      });
    } else if (trip.departureDate) {
      if (notOver(trip.returnDate || trip.departureDate)) out.push({ ...trip, tripType: "open" });
    } else if (!isPastTrip(trip, today)) {
      out.push({ ...trip, tripType: "catalogue", month: "", dates: "", departures: [] });
    }
  }
  return out;
}
