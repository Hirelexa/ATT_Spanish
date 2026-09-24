import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchTrip, fetchTrips } from "@/lib/api";
import { TripGridDetail } from "@/components/site/TripGridDetail";
import { getTripStatusLabel } from "@/components/site/TripCard";
import { cleanRawMarkup } from "@/lib/sanitizeProgramText";

const MORE_DEPARTURES_SLUGS = [
  "architecture-trip-to-helsinki-alvar-aalto",
  "trip-architecture-south-of-france",
  "architecture-trip-to-argentinauruguay",
  "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech",
  "architectural-trip-to-brazil",
];

export const Route = createFileRoute("/trips/$slug")({
  staleTime: 0,
  loader: async ({ params }) => {
    const trip = await fetchTrip(params.slug);
    if (!trip) throw notFound();
    const otherTrips = await fetchTrips({ slugs: MORE_DEPARTURES_SLUGS });
    return {
      trip,
      otherTrips: otherTrips.filter((t) => t.slug !== params.slug).slice(0, 4),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Viaje no encontrado — Artchitectours" }, { name: "robots", content: "noindex" }] };
    }
    const { trip } = loaderData;
    const cleanDestination = cleanRawMarkup(trip.destination);
    const cleanDates = cleanRawMarkup(trip.dates);
    const metaDesc = cleanRawMarkup(
      trip.intro
        ? `Viaje de Arquitectura a ${cleanDestination}: ${trip.intro.slice(0, 150)}...`
        : `Viajes guiados por arquitectos a ${cleanDestination}. ${cleanDates}. Accesos privados, visitas a estudios y arquitectura emblemática.`
    );

    return {
      meta: [
        { title: `Viaje de Arquitectura a ${cleanDestination} — Artchitectours` },
        { name: "description", content: metaDesc },
        { property: "og:title", content: `Viaje de Arquitectura a ${cleanDestination} — Artchitectours` },
        { property: "og:description", content: metaDesc },
      ],
    };
  },
  component: TripDetail,
  notFoundComponent: () => (
    <PageFrame><div className="p-10 uppercase tracking-[0.22em] font-mono">Viaje no encontrado</div></PageFrame>
  ),
  errorComponent: () => (
    <PageFrame><div className="p-10 uppercase tracking-[0.22em] font-mono">Ocurrió un error al obtener los datos del viaje</div></PageFrame>
  ),
});

function TripDetail() {
  const { trip, otherTrips } = Route.useLoaderData();

  const now = Date.now();
  const validDepartures = (trip.departures ?? []).filter((d) => {
    const t = new Date(d.date).getTime();
    return !Number.isNaN(t) && t >= now;
  });
  const totalSlots = validDepartures.reduce((sum, d) => sum + (d.availableSlots || 0), 0);

  const slotsOrParticipants =
    totalSlots > 0
      ? `${totalSlots} ${totalSlots === 1 ? "PLAZA DISPONIBLE" : "PLAZAS DISPONIBLES"}`
      : trip.participants
      ? `${trip.participants.toUpperCase()} PARTICIPANTES`
      : "GRUPO REDUCIDO";

  const marqueeLine =
    `${trip.destination.toUpperCase()} · ${trip.dates.toUpperCase()} · ` +
    `${slotsOrParticipants} · ` +
    `${(trip.highlightsTag ?? "PUNTOS DESTACADOS GUIADOS POR ARQUITECTOS").toUpperCase()}`;

  return (
    <PageFrame>
      <div className="bg-[var(--coral)] text-[var(--paper)] border-b border-[var(--ink)] overflow-hidden h-[36px] md:h-[42px] flex items-center">
        <div className="marquee-fast text-[12px] md:text-[13px] tracking-[0.22em] uppercase font-bold px-3">
          <span>{marqueeLine} · {marqueeLine} · </span>
          <span aria-hidden>{marqueeLine} · {marqueeLine} · </span>
        </div>
      </div>

      <div className="p-4 md:p-8 bg-[var(--paper)] border-b border-[var(--ink)]">
        <TripGridDetail key={trip.slug} trip={trip} />
      </div>

      <section className="border-t border-[var(--ink)]">
        <div className="px-6 md:px-10 py-8 border-b border-[var(--ink)]">
          <h2 className="text-2xl md:text-4xl font-bold uppercase font-mono">Más salidas</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {otherTrips.map((t) => (
            <Link
              key={t.slug}
              to="/trips/$slug"
              params={{ slug: t.slug }}
              className="group block border-b border-r border-[var(--ink)]"
            >
              <div className="aspect-[4/5] overflow-hidden border-b border-[var(--ink)]">
                <img
                  src={t.image}
                  alt={t.destination}
                  loading="lazy"
                  width={500}
                  height={600}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between text-xs md:text-sm tracking-[0.14em] uppercase font-mono font-bold">
                <span className="font-bold">{t.destination}</span>
                <span>{t.status ? getTripStatusLabel(t) : t.month}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}