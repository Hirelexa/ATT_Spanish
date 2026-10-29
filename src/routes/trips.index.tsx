import { useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SlidersHorizontal, Search, RotateCcw, X } from "lucide-react";
import { PageFrame } from "@/components/site/PageFrame";
import { MapSection } from "@/components/site/MapSection";
import { MapHighlightProvider } from "@/components/site/MapHighlightContext";
import { TripCard, type Trip } from "@/components/site/TripCard";
import { fetchTrips, fetchDestinations, fetchMapTrips, fetchCmsPage, getCmsSection, isCatalogTrip } from "@/lib/api";
import { groupTripsByRegion, normalizeContinent } from "@/lib/regions";
import { usePageZoom } from "@/lib/usePageZoom";

type TripsSearch = { region?: string };

export const Route = createFileRoute("/trips/")({
  staleTime: 0,
  loader: async () => {
    const [trips, destinations, mapTrips, tripsCms] = await Promise.all([
      fetchTrips(),
      fetchDestinations(),
      fetchMapTrips(),
      fetchCmsPage("trips").catch(() => null),
    ]);
    return { trips, destinations, mapTrips, tripsCms };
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
  if (trip.mapCategoryOverride === "catalog") return false;
  if (trip.slug && COMPLETED_SLUGS.has(trip.slug)) return true;
  const s = (trip.status || "").trim().toLowerCase();
  if (s === "completed" || s === "complete" || s === "past" || s === "archived" || s === "finalizado" || s === "completado") return true;
  if (trip.mapCategoryOverride === "completed") return true;
  if (trip.image && COMPLETED_IMAGE_RE.test(trip.image)) return true;
  if (trip.slug && trip.slug.toLowerCase().includes("completed")) return true;
  return false;
}

function parsePriceNumber(priceStr?: string | null): number {
  if (!priceStr) return 0;
  const clean = priceStr.replace(/[^0-9.]/g, "");
  const num = parseFloat(clean);
  return Number.isNaN(num) ? 0 : num;
}

function TripsIndex() {
  usePageZoom();
  const { trips: allTrips, destinations, mapTrips, tripsCms } = Route.useLoaderData();
  const mapLabelsSec = getCmsSection(tripsCms, "map_labels");
  const mapMarqueeTop = getCmsSection(tripsCms, "map_marquee_top");
  const mapMarqueeBottom = getCmsSection(tripsCms, "map_marquee_bottom");

  const customMapLabels = useMemo(() => {
    let parsed: Record<string, string> = {};
    if (mapLabelsSec?.body) {
      try {
        parsed = JSON.parse(mapLabelsSec.body);
      } catch {
        // Not JSON
      }
    }
    let colorsParsed: Record<string, string> = {};
    if (mapLabelsSec?.mediaJson) {
      try {
        colorsParsed = JSON.parse(mapLabelsSec.mediaJson);
      } catch {
        // Not JSON
      }
    }
    return {
      filterZoom: mapLabelsSec?.title || parsed.filterZoom,
      scheduleTrip: mapLabelsSec?.subtitle || parsed.scheduleTrip,
      all: parsed.all,
      finish: parsed.finish,
      otherTrips: parsed.otherTrips,
      customizeBook: parsed.customizeBook,
      reset: parsed.reset,
      europe: parsed.europe,
      americas: parsed.americas,
      asiaMe: parsed.asiaMe,
      scheduleTripColor: colorsParsed.scheduleTrip || colorsParsed.open || parsed.scheduleTripColor || parsed.openColor,
      finishColor: colorsParsed.finish || colorsParsed.completed || parsed.finishColor || parsed.completedColor,
      otherTripsColor: colorsParsed.otherTrips || colorsParsed.catalog || parsed.otherTripsColor || parsed.catalogColor,
      customizeBookColor: colorsParsed.customizeBook || colorsParsed.customize || parsed.customizeBookColor || parsed.customizeColor,
    };
  }, [mapLabelsSec]);
  const { region: regionSlug } = Route.useSearch();

  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<string>("default");
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedContinent, setSelectedContinent] = useState<string>("all");

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim() !== "") count++;
    if (selectedOrder !== "default") count++;
    if (selectedDate !== "all") count++;
    if (selectedType !== "all") count++;
    if (selectedContinent !== "all") count++;
    return count;
  }, [searchQuery, selectedOrder, selectedDate, selectedType, selectedContinent]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedOrder("default");
    setSelectedDate("all");
    setSelectedType("all");
    setSelectedContinent("all");
  };

  const filteredTrips = useMemo(() => {
    return allTrips.filter((t) => {
      // 1. URL search region filter
      if (regionSlug) {
        if (!isCatalogTrip(t)) return false;
      }

      // 2. Trip Type filter
      if (selectedType === "open") {
        if (isCatalogTrip(t) || isCompletedTrip(t)) return false;
      } else if (selectedType === "catalog") {
        if (!isCatalogTrip(t)) return false;
      } else if (selectedType === "completed") {
        if (!isCompletedTrip(t)) return false;
      } else if (selectedType === "all" && !regionSlug && activeFilterCount === 0) {
        // By default (when no filters applied), hide completed trips
        if (isCompletedTrip(t)) return false;
      }

      // 3. Continent filter
      if (selectedContinent !== "all") {
        const norm = normalizeContinent(t.continent)
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase();
        if (selectedContinent === "europe" && !norm.includes("europ")) return false;
        if (selectedContinent === "america" && !norm.includes("amer")) return false;
        if (selectedContinent === "asia" && !norm.includes("asi") && !norm.includes("ocean")) return false;
        if (selectedContinent === "africa" && !norm.includes("afri") && !norm.includes("medio oriente") && !norm.includes("oriente medio") && !norm.includes("middle east")) return false;
      }

      // 4. Date / Month filter
      if (selectedDate !== "all") {
        const dText = `${t.month || ""} ${t.dates || ""} ${t.departureDate || ""}`.toLowerCase();
        if (selectedDate === "spring") {
          if (!/primavera|spring|marzo|abril|mayo|march|april|may/i.test(dText)) return false;
        } else if (selectedDate === "summer") {
          if (!/verano|summer|junio|julio|agosto|june|july|august/i.test(dText)) return false;
        } else if (selectedDate === "autumn") {
          if (!/otoño|otono|autumn|septiembre|octubre|noviembre|september|october|november/i.test(dText)) return false;
        } else if (selectedDate === "winter") {
          if (!/invierno|winter|diciembre|enero|febrero|december|january|february/i.test(dText)) return false;
        } else if (!dText.includes(selectedDate.toLowerCase())) {
          return false;
        }
      }

      // 5. Trip search keyword filter
      if (searchQuery.trim() !== "") {
        const q = searchQuery.trim().toLowerCase();
        const fullText = `${t.destination} ${t.country} ${t.slug} ${t.intro || ""}`.toLowerCase();
        if (!fullText.includes(q)) return false;
      }

      return true;
    }).sort((a, b) => {
      if (selectedOrder === "name-asc") {
        return a.destination.localeCompare(b.destination);
      }
      if (selectedOrder === "name-desc") {
        return b.destination.localeCompare(a.destination);
      }
      if (selectedOrder === "price-asc") {
        return parsePriceNumber(a.price) - parsePriceNumber(b.price);
      }
      if (selectedOrder === "price-desc") {
        return parsePriceNumber(b.price) - parsePriceNumber(a.price);
      }
      return 0;
    });
  }, [allTrips, regionSlug, selectedType, selectedContinent, selectedDate, searchQuery, selectedOrder, activeFilterCount]);

  const regions = useMemo(() => {
    return groupTripsByRegion(filteredTrips, destinations);
  }, [filteredTrips, destinations]);

  const activeRegion = regions.find((r) => r.slug === regionSlug);
  const regionsToShow = activeRegion ? [activeRegion] : regions;
  const headingCount = filteredTrips.length;

  return (
    <PageFrame>
      <MapHighlightProvider>
        <MapSection
          trips={mapTrips || []}
          labels={customMapLabels}
          topMarquee={mapMarqueeTop?.title !== undefined ? mapMarqueeTop.title : undefined}
          topAnimation={mapMarqueeTop?.subtitle ?? undefined}
          topLink={mapMarqueeTop?.imageUrl ?? undefined}
          bottomMarquee={mapMarqueeBottom?.title !== undefined ? mapMarqueeBottom.title : undefined}
          bottomAnimation={mapMarqueeBottom?.subtitle ?? undefined}
          bottomLink={mapMarqueeBottom?.imageUrl ?? undefined}
        />
      </MapHighlightProvider>

      <section id="destinations">
        {/* Top Header Row */}
        <div className="px-6 md:px-10 py-6 md:py-8 border-b border-[var(--ink)] flex items-center justify-between flex-wrap gap-4 bg-[var(--paper)]">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">
              {activeRegion ? activeRegion.name : "Todos los Destinos"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs md:text-sm font-extrabold tracking-[0.2em] uppercase text-[var(--ink)]">
              {headingCount} {headingCount === 1 ? "viaje" : "viajes"}
            </span>

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-wider transition-all border border-[var(--ink)] rounded-sm ${
                showFilters || activeFilterCount > 0
                  ? "bg-[var(--ink)] text-white"
                  : "bg-white text-[var(--ink)] hover:bg-neutral-100"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filtros</span>
              {activeFilterCount > 0 && (
                <span className="bg-[#f05d3b] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-extrabold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Filters Drawer */}
        {showFilters && (
          <div className="border-b border-[var(--ink)] bg-[#f8f6f0] p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Filter 1: Search Trip */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  Viaje
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar viaje..."
                    className="w-full bg-white border border-[var(--ink)] px-3 py-2 text-xs md:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[var(--ink)] pr-8"
                  />
                  {searchQuery ? (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Search className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
                  )}
                </div>
              </div>

              {/* Filter 2: Order / Sort */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  Orden
                </label>
                <select
                  value={selectedOrder}
                  onChange={(e) => setSelectedOrder(e.target.value)}
                  className="w-full bg-white border border-[var(--ink)] px-3 py-2 text-xs md:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[var(--ink)]"
                >
                  <option value="default">Orden por defecto</option>
                  <option value="name-asc">Nombre (A-Z)</option>
                  <option value="name-desc">Nombre (Z-A)</option>
                  <option value="price-asc">Precio (Menor a Mayor)</option>
                  <option value="price-desc">Precio (Mayor a Menor)</option>
                </select>
              </div>

              {/* Filter 3: Trip Type */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  Tipo de Viaje
                </label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-white border border-[var(--ink)] px-3 py-2 text-xs md:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[var(--ink)]"
                >
                  <option value="all">Todos los tipos</option>
                  <option value="open">Viaje Programado</option>
                  <option value="catalog">Otros Viajes</option>
                  <option value="completed">Finalizado</option>
                </select>
              </div>

              {/* Filter 4: Continent */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  Continente
                </label>
                <select
                  value={selectedContinent}
                  onChange={(e) => setSelectedContinent(e.target.value)}
                  className="w-full bg-white border border-[var(--ink)] px-3 py-2 text-xs md:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[var(--ink)]"
                >
                  <option value="all">Todos los continentes</option>
                  <option value="europe">Europa</option>
                  <option value="america">América</option>
                  <option value="asia">Asia y Oceanía</option>
                  <option value="africa">África y Oriente Medio</option>
                </select>
              </div>

              {/* Filter 5: Date */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  Fecha
                </label>
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-white border border-[var(--ink)] px-3 py-2 text-xs md:text-sm font-medium focus:outline-none focus:ring-1 focus:ring-[var(--ink)]"
                >
                  <option value="all">Todas las fechas</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="spring">Primavera</option>
                  <option value="summer">Verano</option>
                  <option value="autumn">Otoño</option>
                  <option value="winter">Invierno</option>
                </select>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <div className="flex items-center justify-between pt-2 border-t border-[var(--ink)]/20">
                <span className="text-xs text-neutral-600 font-medium">
                  Mostrando {headingCount} viajes coincidentes
                </span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#f05d3b] hover:underline"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Limpiar Filtros</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Trips Display */}
        {filteredTrips.length === 0 ? (
          <div className="px-6 py-16 text-center space-y-4">
            <p className="text-lg font-bold text-neutral-700 uppercase tracking-wide">
              No se encontraron viajes que coincidan con los filtros seleccionados
            </p>
            <button
              onClick={clearFilters}
              className="bg-[var(--ink)] text-white font-bold px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#f05d3b] transition-colors"
            >
              Limpiar Filtros
            </button>
          </div>
        ) : (
          regionsToShow.map((region, i) => {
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
                    <span className="shrink-0 text-[11px] tracking-[0.22em] uppercase border border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 font-bold">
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
          })
        )}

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
