import { useState } from "react";
import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchTrip, fetchTrips, fetchMotTrips, type MotTripListItem } from "@/lib/api";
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
    const [otherTrips, motTrips] = await Promise.all([
      fetchTrips({ slugs: MORE_DEPARTURES_SLUGS }),
      fetchMotTrips().catch(() => []),
    ]);
    return {
      trip,
      motTrips,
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
  const { trip, otherTrips, motTrips } = Route.useLoaderData();
  const [motOpen, setMotOpen] = useState(false);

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

      <div className="border-b border-[var(--ink)] bg-[var(--paleblue)]">
        <div className="px-6 md:px-10 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="font-mono text-xs md:text-sm uppercase tracking-[0.14em] font-bold">
            ¿Prefieres tus propias fechas, hoteles y extras?
          </p>
          <button
            type="button"
            onClick={() => setMotOpen(true)}
            className="inline-block bg-[var(--coral)] text-white border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] px-5 py-2.5 font-mono text-xs md:text-sm font-bold uppercase tracking-[0.16em] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_0_var(--ink)] transition-all"
          >
            Viaje a Medida →
          </button>
        </div>
      </div>

      {motOpen && (
        <MotEntryDialog
          trip={{ destination: trip.destination, country: trip.country }}
          motTrips={motTrips}
          onClose={() => setMotOpen(false)}
        />
      )}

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

function MotEntryDialog({
  trip,
  motTrips,
  onClose,
}: {
  trip: { destination?: string; country?: string };
  motTrips: MotTripListItem[];
  onClose: () => void;
}) {
  const needle = `${trip.destination ?? ""} ${trip.country ?? ""}`.toLowerCase();
  const sorted = [...motTrips].sort((a, b) => {
    const score = (m: MotTripListItem) => {
      const hay = `${m.title} ${m.destination ?? ""}`.toLowerCase();
      return needle && (hay.includes(needle) || needle.includes(hay)) ? 0 : 1;
    };
    return score(a) - score(b);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl my-4 sm:my-10 bg-[var(--paper)] border-2 border-[var(--ink)] shadow-[6px_6px_0_0_var(--ink)] font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[var(--ink)] px-5 py-3 bg-[var(--coral)] text-white">
          <h2 className="text-sm sm:text-base font-bold uppercase tracking-[0.16em]">Viaje a Medida</h2>
          <button type="button" onClick={onClose} className="text-lg leading-none font-bold px-2" aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-xs sm:text-sm text-[var(--ink)]/80 leading-relaxed">
            ¿No viajas en nuestras fechas programadas? Crea tu propia versión: elige una fecha de inicio del calendario disponible, selecciona cuántas noches en cada ciudad y qué hotel, añade extras (traslados, seguro, cena VIP, noche adicional) y reserva en línea con un depósito y un calendario claro de pagos.
          </p>

          <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] sm:text-xs uppercase font-bold">
            {["Elegir fechas", "Seleccionar hoteles", "Añadir extras", "Reservar en línea"].map((s, i) => (
              <li key={s} className="border border-[var(--ink)] bg-[var(--paleblue)] px-2 py-2 text-center">
                {i + 1}. {s}
              </li>
            ))}
          </ol>

          {sorted.length > 0 ? (
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--ink)]/60 font-bold">
                Empezar desde una ruta
              </p>
              {sorted.map((m) => (
                <Link
                  key={m.slug}
                  to="/make-your-own-trip/$slug"
                  params={{ slug: m.slug }}
                  onClick={onClose}
                  className="flex items-center gap-3 border border-[var(--ink)] p-2 hover:bg-[var(--paleblue)] transition-colors"
                >
                  {m.hero_image ? (
                    <img src={m.hero_image} alt="" className="w-16 h-12 object-cover border border-[var(--ink)] shrink-0" />
                  ) : null}
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs sm:text-sm font-bold uppercase truncate">{m.title}</span>
                    <span className="block text-[10px] sm:text-[11px] text-[var(--ink)]/60 uppercase tracking-[0.1em] truncate">
                      {m.destination} · desde {m.currency === "USD" ? "$" : "€"}{Math.round(m.starting_price)} · {m.min_days}+ días
                    </span>
                  </span>
                  <span className="text-[var(--coral)] font-bold shrink-0">→</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="border border-[var(--ink)] bg-[var(--paleblue)] p-4 text-xs">
              <p className="mb-2">
                Todavía no hay viajes personalizados publicados en línea. Cuéntanos las fechas y ruta que tienes en mente y crearemos un plan a medida.
              </p>
              <Link to="/contact" hash="form" onClick={onClose} className="underline font-bold uppercase">
                Contáctanos →
              </Link>
            </div>
          )}

          <div className="pt-1">
            <Link
              to="/make-your-own-trip"
              onClick={onClose}
              className="text-[11px] uppercase tracking-[0.14em] underline text-[var(--ink)]/70"
            >
              Ver todos los viajes a medida
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}