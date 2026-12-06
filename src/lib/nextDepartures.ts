/**
 * Next departures (client feedback 02/12 §1.4): "This section should only show
 * NEXT DEPARTURES, meaning trips with a future scheduled date."
 *
 * The backend applies the rule at the query level (`GET /public/tours?upcoming=true`,
 * we_travel `app/next_departures.py`). This is the same rule, re-checked on what the
 * site receives — so an older backend that ignores `upcoming`, or the static
 * fallback data used when the API is down, can never put a passed departure,
 * a Past trip or a Catalogue trip in the section:
 *
 *  - a departure counts only when its date is strictly after TODAY in
 *    Europe/Madrid (the company's timezone), whatever the server's or the
 *    visitor's timezone;
 *  - dates are structured ISO days only ("YYYY-MM-DD": departures, departure
 *    date, the backend's nextDepartureDate) — never guessed from display text;
 *  - Catalogue trips (no dates by definition) and Past trips never count;
 *  - trips are sorted by their next departure, soonest first.
 */
import type { Trip } from "@/components/site/TripCard";
import { pad2, parseISODate } from "@/lib/dates";
import { isPastTrip } from "@/lib/tripTypes";

export const COMPANY_TIME_ZONE = "Europe/Madrid";

/** Day of the month of the last Sunday of `monthIndex` (0-based), in UTC. */
function lastSundayUTC(year: number, monthIndex: number): number {
  const last = new Date(Date.UTC(year, monthIndex + 1, 0));
  return last.getUTCDate() - last.getUTCDay();
}

/** CET / CEST by the EU rule (summer time from 01:00 UTC on the last Sunday of March to 01:00 UTC on the last Sunday of October). */
function madridOffsetHours(now: Date): number {
  const y = now.getUTCFullYear();
  const start = Date.UTC(y, 2, lastSundayUTC(y, 2), 1);
  const end = Date.UTC(y, 9, lastSundayUTC(y, 9), 1);
  const t = now.getTime();
  return t >= start && t < end ? 2 : 1;
}

/** Today's calendar day in Europe/Madrid as "YYYY-MM-DD". */
export function companyTodayISO(now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: COMPANY_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const part = (type: string) => parts.find((p) => p.type === type)?.value;
    const y = part("year");
    const m = part("month");
    const d = part("day");
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // No time zone data in this runtime: the EU rule below.
  }
  const shifted = new Date(now.getTime() + madridOffsetHours(now) * 3_600_000);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/** "YYYY-MM-DD…" → "YYYY-MM-DD" when it is a real calendar day, else null. */
function isoDay(value: string | null | undefined): string | null {
  if (!value) return null;
  return parseISODate(value) ? String(value).trim().slice(0, 10) : null;
}

type NextDepartureFields = Pick<Trip, "slug"> &
  Partial<
    Pick<
      Trip,
      | "destination"
      | "status"
      | "tripType"
      | "mapCategoryOverride"
      | "departures"
      | "departureDate"
      | "returnDate"
      | "nextDepartureDate"
      | "nextReturnDate"
      | "image"
    >
  >;

export type NextDeparture = { date: string; returnDate?: string };

/** The trip's next departure (strictly after `today`, Europe/Madrid), or null when it has none. */
export function nextDepartureOf(
  trip: NextDepartureFields,
  today: string = companyTodayISO(),
): NextDeparture | null {
  if (trip.tripType === "catalogue" || trip.tripType === "past") return null;
  if (
    !trip.tripType &&
    (trip.mapCategoryOverride === "catalog" || trip.mapCategoryOverride === "customize")
  )
    return null;
  if (trip.status === "Past" || trip.status === "Completed" || isPastTrip(trip, today)) return null;

  const candidates: NextDeparture[] = [];
  const add = (date: string | null | undefined, returnDate: string | null | undefined) => {
    const day = isoDay(date);
    if (!day || day <= today) return;
    const ret = isoDay(returnDate);
    candidates.push({ date: day, returnDate: ret && ret >= day ? ret : undefined });
  };
  for (const d of trip.departures ?? []) add(d.date, d.returnDate);
  add(trip.departureDate, trip.returnDate);
  add(trip.nextDepartureDate, trip.nextReturnDate);
  candidates.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return candidates[0] ?? null;
}

export type UpcomingTrip<T> = T & { nextDepartureDate: string; nextReturnDate: string | null };

/**
 * The "Next departures" list: only trips with a future departure, each once,
 * with `nextDepartureDate` / `nextReturnDate` set and only its future departures
 * kept, soonest departure first.
 */
export function upcomingDepartures<T extends NextDepartureFields>(
  trips: T[],
  today: string = companyTodayISO(),
): UpcomingTrip<T>[] {
  const seen = new Set<string>();
  const out: UpcomingTrip<T>[] = [];
  for (const trip of trips) {
    if (!trip || seen.has(trip.slug)) continue;
    const next = nextDepartureOf(trip, today);
    if (!next) continue;
    seen.add(trip.slug);
    out.push({
      ...trip,
      departures: (trip.departures ?? []).filter((d) => {
        const day = isoDay(d.date);
        return day !== null && day > today;
      }),
      departureDate: next.date,
      returnDate: next.returnDate,
      nextDepartureDate: next.date,
      nextReturnDate: next.returnDate ?? null,
    });
  }
  const key = (t: UpcomingTrip<T>) => (t.destination || "").toLowerCase();
  return out.sort(
    (a, b) =>
      a.nextDepartureDate.localeCompare(b.nextDepartureDate) ||
      key(a).localeCompare(key(b)) ||
      a.slug.localeCompare(b.slug),
  );
}
