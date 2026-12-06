import { describe, expect, it } from "vitest";
import { groupTripsByRegion } from "./regions";
import type { Destination } from "./api";
import type { Trip } from "@/components/site/TripCard";

const trip = (slug: string, continent: string, city: string): Trip => ({
  slug,
  destination: slug,
  city,
  country: city,
  continent,
  image: "",
  month: "",
  dates: "",
  price: "",
});

const dest = (name: string, continent: string, isFeatured = false): Destination => ({
  slug: name.toLowerCase(),
  name,
  country: name,
  continent,
  image: "",
  description: "",
  isFeatured,
});

const TRIPS = [
  trip("barcelona-trip", "Mediterranean-European Architecture", "Barcelona"),
  trip("venice-trip", "Mediterranean-European Architecture", "Venice"),
  trip("chicago-trip", "America", "Chicago architecture"),
  trip("tokyo-trip", "Asia and Oceania", "Tokyo"),
];

describe("featured Trips destinations (client 23/11 §8.2)", () => {
  it("keeps the current order when no destination is featured", () => {
    const regions = groupTripsByRegion(TRIPS, [
      dest("Venice", "Mediterranean-European Architecture"),
    ]);
    expect(regions.map((r) => r.name)).toEqual([
      "America",
      "Asia and Oceania",
      "Mediterranean-European Architecture",
    ]);
    expect(regions[2].trips.map((t) => t.slug)).toEqual(["barcelona-trip", "venice-trip"]);
  });

  it("puts featured destinations (and their region) first", () => {
    const regions = groupTripsByRegion(TRIPS, [
      dest("Venice", "Mediterranean-European Architecture", true),
      dest("Tokyo", "Asia and Oceania"),
    ]);
    expect(regions.map((r) => r.name)).toEqual([
      "Mediterranean-European Architecture",
      "America",
      "Asia and Oceania",
    ]);
    expect(regions[0].trips.map((t) => t.slug)).toEqual(["venice-trip", "barcelona-trip"]);
  });

  it("keeps a visitor's sort order when asked to", () => {
    const regions = groupTripsByRegion(
      TRIPS,
      [dest("Venice", "Mediterranean-European Architecture", true)],
      { featuredFirst: false },
    );
    expect(regions[0].name).toBe("America");
    expect(regions[2].trips.map((t) => t.slug)).toEqual(["barcelona-trip", "venice-trip"]);
  });
});
