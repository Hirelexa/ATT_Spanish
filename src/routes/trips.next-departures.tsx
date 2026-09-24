import { createFileRoute, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchTrips } from "@/lib/api";

const MONTH_MAP: Record<string, number> = {
  ENE: 1, ENERO: 1, JAN: 1, JANUARY: 1,
  FEB: 2, FEBRERO: 2, FEBRUARY: 2,
  MAR: 3, MARZO: 3, MARCH: 3,
  ABR: 4, ABRIL: 4, APR: 4, APRIL: 4,
  MAY: 5, MAYO: 5,
  JUN: 6, JUNIO: 6, JUNE: 6,
  JUL: 7, JULIO: 7, JULY: 7,
  AGO: 8, AGOSTO: 8, AUG: 8, AUGUST: 8,
  SEP: 9, SEPTIEMBRE: 9, SEPTEMBER: 9, OCT: 10, OCTUBRE: 10, OCTOBER: 10,
  NOV: 11, NOVIEMBRE: 11, NOVEMBER: 11,
  DIC: 12, DICIEMBRE: 12, DEC: 12, DECEMBER: 12,
};

function parseTripStartDate(trip: { dates?: string; month?: string; departures?: Array<{ date: string }> }): number {
  if (trip.departures && trip.departures.length > 0) {
    const validTimes = trip.departures.map((d) => new Date(d.date).getTime()).filter((t) => !isNaN(t));
    if (validTimes.length > 0) return Math.min(...validTimes);
  }
  const text = `${trip.dates || ""} ${trip.month || ""}`.toUpperCase();
  const yearMatch = text.match(/202\d/);
  const year = yearMatch ? parseInt(yearMatch[0], 10) : 2026;

  let monthNum = 12;
  for (const [mName, mVal] of Object.entries(MONTH_MAP)) {
    if (text.includes(mName)) {
      monthNum = mVal;
      break;
    }
  }
  const dayMatch = text.match(/\b([1-3]?[0-9])\b/);
  const day = dayMatch ? parseInt(dayMatch[1], 10) : 1;
  return new Date(year, monthNum - 1, day).getTime();
}

export const Route = createFileRoute("/trips/next-departures")({
  staleTime: 0,
  loader: async () => {
    const allTrips = await fetchTrips({});
    const EXCLUDED_NEXT_DEPARTURES_SLUGS = new Set([
      "brazilian-architecture-niemeyer",
      "architecture-of-france",
    ]);

    const filtered = allTrips.filter((t) => {
      if (EXCLUDED_NEXT_DEPARTURES_SLUGS.has(t.slug)) return false;
      const hasDepartures =
        (t.departures && t.departures.length > 0) ||
        Boolean(t.departureDate) ||
        Boolean(t.dates && t.dates.trim() !== "" && !t.dates.toLowerCase().includes("on request") && !t.dates.toLowerCase().includes("petición"));
      const hasPrice = Boolean(t.price && t.price.trim() !== "" && !t.price.toLowerCase().includes("on request") && !t.price.toLowerCase().includes("petición"));
      const isOpen = t.status !== "Completed" && t.status !== "completado" && t.status !== "Archived";
      return hasDepartures && hasPrice && isOpen;
    });

    return filtered.sort((a, b) => parseTripStartDate(a) - parseTripStartDate(b));
  },
  head: () => ({
    meta: [
      { title: "Próximas Salidas — Artchitectours" },
      { name: "description", content: "Próximas salidas de viajes de arquitectura. Reserva tu próximo viaje." },
      { property: "og:title", content: "Próximas Salidas — Artchitectours" },
      { property: "og:description", content: "Próximas salidas de viajes de arquitectura." },
    ],
  }),
  component: NextDepartures,
});

const M = "PRÓXIMAS SALIDAS · PRÓXIMAS SALIDAS · PRÓXIMAS SALIDAS · PRÓXIMAS SALIDAS · PRÓXIMAS SALIDAS";

const BADGE_TOPS = ["48%", "18%", "45%", "22%", "52%", "20%"];

function formatTripHeader(trip: { destination?: string; country?: string }) {
  const dest = trip.destination || "";
  const country = trip.country || "";
  if (dest.includes("·")) return dest;
  if (country && country !== "Worldwide" && !dest.toLowerCase().includes(country.toLowerCase())) {
    return `${country} · ${dest}`;
  }
  return dest;
}

function formatPriceBadge(priceStr?: string) {
  if (!priceStr) return "—";
  const trimmed = priceStr.trim();
  if (trimmed.toLowerCase().includes("request") || trimmed.toLowerCase().includes("petición")) return "A consultar";
  return trimmed;
}

function NextDepartures() {
  const open = Route.useLoaderData();

  return (
    <PageFrame marquee="coral" marqueeMessage={M}>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-14 px-8 sm:px-12 md:px-14 py-8 md:py-12">
        {open.map((t, i) => {
          const side = i % 2 === 0 ? "right" : "left";
          const top = BADGE_TOPS[i % BADGE_TOPS.length];
          return (
            <Link
              key={t.slug}
              to="/trips/$slug"
              params={{ slug: t.slug }}
              className="group flex flex-col h-full border-2 border-[var(--ink)] bg-[var(--paper)] transition-all duration-300 hover:-translate-y-1 shadow-[3px_3px_0_0_var(--ink)] hover:shadow-[5px_5px_0_0_var(--ink)]"
            >
              <div className="bg-[var(--ink)] text-[var(--paper)] px-3 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-center min-h-[3.25rem] flex items-center justify-center border-b border-[var(--ink)] leading-tight">
                {formatTripHeader(t)}
              </div>
              <div className="relative aspect-[3/5] border-b border-[var(--ink)] flex-1">
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={t.image}
                    alt={t.destination}
                    loading="lazy"
                    width={500}
                    height={833}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span
                  className={
                    "absolute -translate-y-1/2 z-10 whitespace-nowrap rounded-full bg-[var(--coral)] text-white font-extrabold text-sm sm:text-base px-4 py-2 sm:px-5 sm:py-2.5 shadow-lg tracking-wide " +
                    (side === "right"
                      ? "right-0 translate-x-1/2"
                      : "left-0 -translate-x-1/2")
                  }
                  style={{ top }}
                >
                  {formatPriceBadge(t.price)}
                </span>
              </div>
              <div className="bg-[var(--ink)] text-[var(--paper)] px-3 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-center mt-auto leading-tight">
                {t.dates}
              </div>
            </Link>
          );
        })}
      </section>
    </PageFrame>
  );
}