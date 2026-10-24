import { describe, it, expect } from "vitest";
import { findStaticTrip } from "./api";
import { getTrip } from "@/data/trips";

describe("Cross-Language Trip Data Mapping & Disambiguation", () => {
  it("resolves Brazil Inhotim trip with exact title and slug", () => {
    const trip = findStaticTrip("architectural-trip-to-brazil");
    expect(trip).toBeDefined();
    expect(trip?.slug).toBe("architectural-trip-to-brazil");
    expect(trip?.destination).toContain("Inhotim");

    const viaGetTrip = getTrip("architectural-trip-to-brazil");
    expect(viaGetTrip).toBeDefined();
    expect(viaGetTrip?.slug).toBe("architectural-trip-to-brazil");
    expect(viaGetTrip?.destination).toContain("Inhotim");
  });

  it("resolves Brazilian architecture Niemeyer trip distinctly from Inhotim", () => {
    const niemeyer = findStaticTrip("brazilian-architecture-niemeyer");
    expect(niemeyer).toBeDefined();
    expect(niemeyer?.slug).toBe("brazilian-architecture-niemeyer");
    expect(niemeyer?.destination).toContain("Brasilia");

    const viaGetTrip = getTrip("brazilian-architecture-niemeyer");
    expect(viaGetTrip).toBeDefined();
    expect(viaGetTrip?.slug).toBe("brazilian-architecture-niemeyer");
    expect(viaGetTrip?.destination).toContain("Brasilia");
  });

  it("never mixes up Inhotim and Niemeyer via keyword fallbacks", () => {
    const inhotim = findStaticTrip("inhotim");
    expect(inhotim?.slug).toBe("architectural-trip-to-brazil");
    expect(inhotim?.destination).toContain("Inhotim");

    const niemeyer = findStaticTrip("niemeyer");
    expect(niemeyer?.slug).toBe("brazilian-architecture-niemeyer");
    expect(niemeyer?.destination).toContain("Brasilia");
  });

  it("resolves distinct Japan trips without collision", () => {
    const japan2 = findStaticTrip("architecture-trip-to-japan-2");
    expect(japan2?.slug).toBe("architecture-trip-to-japan-2");

    const japanCopy = findStaticTrip("architecture-trip-to-japan-tradition-contemporary-copy");
    expect(japanCopy?.slug).toBe("architecture-trip-to-japan-tradition-contemporary-copy");

    const japanBase = findStaticTrip("japan");
    expect(japanBase?.slug).toBe("japan");
  });
});
