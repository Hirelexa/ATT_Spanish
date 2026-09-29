import { createFileRoute, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { TripCard } from "@/components/site/TripCard";
import { fetchTrips, fetchDestinations } from "@/lib/api";
import { groupTripsByRegion } from "@/lib/regions";
import { usePageZoom } from "@/lib/usePageZoom";

type TripsSearch = { region?: string };

export const Route = createFileRoute("/trips/")({
  staleTime: 0,
  loader: async () => {
    const [trips, destinations] = await Promise.all([fetchTrips(), fetchDestinations()]);
    return { trips, destinations };
  },
  validateSearch: (search: Record<string, unknown>): TripsSearch => ({
    region: typeof search.region === "string" ? search.region : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Viajes — Artchitectours" },
      { name: "description", content: "Viajes de arquitectura comisariados por arquitectos en todo el mundo." },
      { property: "og:title", content: "Viajes — Artchitectours" },
      { property: "og:description", content: "Viajes de arquitectura comisariados por arquitectos." },
    ],
  }),
  component: TripsIndex,
});

const COMPLETED_SLUGS = new Set([
  "architecture-trip-to-dubai-and-abu-dhabi",
  "architecture-trip-andalusia",
  "trip-of-architecture-and-design-milan",
  "venice-art-biennale-architecture-2024",
  "study-trip-to-copenhagen-2023",
  "workshop-for-architectours-in-venice-2023",
  "architecture-trip-to-oslo-norway",
  "architectural-trip-to-seattle-and-vancouver",
  "architecture-trip-to-andalusia-an-architecture-of-the-senses",
  "milan-salone-del-mobile",
  "venice-biennale-architecture-2025",
  "professional-architectural-trip-to-barcelona-uia-congress-special-architectural-tours",
  "hello-world",
  "spanish-architecture-catalan-modernism",
]);

const COMPLETED_IMAGE_RE = /completed|complited|coperend/i;

function isCompletedTrip(trip: { slug?: string; status?: string | null; image?: string | null; mapCategoryOverride?: string | null }): boolean {
  // Catalog trips are offered on request — never hidden as completed.
  if (trip.mapCategoryOverride === "catalog") return false;
  if (trip.slug && COMPLETED_SLUGS.has(trip.slug)) return true;
  const s = (trip.status || "").trim().toLowerCase();
  if (s === "completed" || s === "complete" || s === "past" || s === "archived") return true;
  if (trip.mapCategoryOverride === "completed") return true;
  if (trip.image && COMPLETED_IMAGE_RE.test(trip.image)) return true;
  if (trip.slug && trip.slug.toLowerCase().includes("completed")) return true;
  return false;
}

function TripsIndex() {
  usePageZoom();
  const { trips: allTrips, destinations } = Route.useLoaderData();
  const { region: regionSlug } = Route.useSearch();
  const activeTrips = allTrips.filter((t) => !isCompletedTrip(t));
  const regions = groupTripsByRegion(activeTrips, destinations);
  const activeRegion = regions.find((r) => r.slug === regionSlug);
  const regionsToShow = activeRegion ? [activeRegion] : regions;

  const headingCount = activeRegion ? activeRegion.trips.length : activeTrips.length;

  return (
    <PageFrame>
      <section id="destinations">
        <div className="px-6 md:px-10 py-8 border-b border-[var(--ink)] flex items-end justify-between flex-wrap gap-4">
          <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">
            {activeRegion ? activeRegion.name : "Todos los Destinos"}
          </h2>
          <span className="text-[11px] tracking-[0.22em] uppercase">
            {headingCount} {headingCount === 1 ? "viaje" : "viajes"}{activeRegion ? "" : " / 2026"}
          </span>
        </div>
        {regionsToShow.map((region, i) => {
          const trips = region.trips;
          if (!trips.length) return null;
          return (
            <div key={region.slug} id={region.slug} className="scroll-mt-[52px]">
              {!activeRegion && (
                <div className="flex items-center gap-4 md:gap-6 px-6 md:px-10 py-6 md:py-8 border-b border-t-4 border-t-[var(--coral)] border-[var(--ink)] bg-[oklch(0.97_0.008_235)]">
                  <span aria-hidden className="text-3xl md:text-5xl font-bold text-[var(--coral)] leading-none shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="flex-1 min-w-0 text-2xl md:text-4xl font-bold uppercase leading-[0.95] tracking-tight">
                    {region.name}
                  </h3>
                  <span className="shrink-0 text-[11px] tracking-[0.22em] uppercase border border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5">
                    {trips.length} {trips.length === 1 ? "viaje" : "viajes"}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {trips.map((t) => (
                  <div key={t.slug} className="border-b border-r border-[var(--ink)] flex flex-col h-full">
                    <TripCard trip={t} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {activeRegion && (
          <div className="px-6 md:px-10 py-10 flex justify-center border-t border-[var(--ink)]">
            <Link
              to="/trips"
              className="bg-[var(--ink)] text-white font-bold px-6 py-3 text-[11px] tracking-[0.22em] uppercase hover:bg-[oklch(0.25_0_0)] transition-colors"
            >
              Ver todos los destinos
            </Link>
          </div>
        )}
      </section>
    </PageFrame>
  );
}
