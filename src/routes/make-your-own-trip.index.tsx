import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchMotTrips, type MotTripListItem } from "@/lib/api";

function MotCard({ trip }: { trip: MotTripListItem }) {
  const images = [
    ...(trip.hero_image ? [trip.hero_image] : []),
    ...((trip.gallery ?? []).filter((g) => g && g !== trip.hero_image)),
  ];
  const [idx, setIdx] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => {
    if (images.length < 2 || timer.current) return;
    timer.current = setInterval(() => setIdx((v) => (v + 1) % images.length), 900);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setIdx(0);
  };

  return (
    <Link
      to="/make-your-own-trip/$slug"
      params={{ slug: trip.slug }}
      onMouseEnter={start}
      onMouseLeave={stop}
      className="group block border-b border-r border-[var(--ink)]"
    >
      <div className="aspect-[4/3] overflow-hidden border-b border-[var(--ink)] bg-[var(--paleblue)] relative">
        {images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={trip.title}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              i === idx ? "opacity-100" : "opacity-0"
            } group-hover:scale-105`}
          />
        ))}
        {images.length > 1 && (
          <div className="absolute bottom-2 right-2 flex gap-1">
            {images.map((_, i) => (
              <span
                key={i}
                className={`w-1.5 h-1.5 border border-[var(--ink)] ${i === idx ? "bg-[var(--coral)]" : "bg-[var(--paper)]/70"}`}
              />
            ))}
          </div>
        )}
      </div>
      <div className="px-4 py-3 font-mono">
        <div className="text-sm md:text-base font-bold uppercase">{trip.title}</div>
        <div className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--ink)]/60">
          {trip.destination} · desde {trip.currency === "USD" ? "$" : "€"}{Math.round(trip.starting_price)} · {trip.min_days}+ días
        </div>
      </div>
    </Link>
  );
}

export const Route = createFileRoute("/make-your-own-trip/")({
  staleTime: 0,
  loader: async () => ({ trips: await fetchMotTrips() }),
  head: () => ({
    meta: [
      { title: "Viajes a Medida — Artchitectours" },
      {
        name: "description",
        content:
          "Viajes de arquitectura configurables: elige tus fechas, hoteles, extras y viajeros, y reserva en línea.",
      },
    ],
  }),
  component: MotIndex,
});

function MotIndex() {
  const { trips } = Route.useLoaderData();

  return (
    <PageFrame showBackButton>
      <div className="bg-[var(--coral)] text-[var(--paper)] border-b border-[var(--ink)] overflow-hidden h-[36px] md:h-[42px] flex items-center">
        <div className="marquee-fast text-[12px] md:text-[13px] tracking-[0.22em] uppercase font-bold px-3">
          <span>VIAJE A MEDIDA · ELIGE TUS FECHAS · SELECCIONA HOTELES · EXTRAS · RESERVA EN LÍNEA · </span>
          <span aria-hidden>VIAJE A MEDIDA · ELIGE TUS FECHAS · SELECCIONA HOTELES · EXTRAS · RESERVA EN LÍNEA · </span>
        </div>
      </div>

      <div className="px-6 md:px-10 py-8 border-b border-[var(--ink)]">
        <h1 className="text-3xl md:text-5xl font-bold uppercase font-mono">Viajes a Medida</h1>
        <p className="mt-3 max-w-2xl font-mono text-sm md:text-base text-[var(--ink)]/70">
          Empieza desde una de nuestras rutas de arquitectura, luego personaliza las fechas, hoteles y extras — y
          reserva en línea con un depósito.
        </p>
      </div>

      {trips.length === 0 ? (
        <div className="p-6 md:p-10 font-mono max-w-xl">
          <p className="text-sm text-[var(--ink)]/70 mb-4">
            Todavía no hay viajes personalizados publicados en línea. Cuéntanos la ruta y las fechas que tienes en
            mente y nuestro equipo creará un plan a medida con precios y un calendario de pagos.
          </p>
          <Link
            to="/contact"
            hash="form"
            className="inline-block bg-[var(--coral)] text-white border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.16em]"
          >
            Contáctanos →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((t) => (
            <MotCard key={t.slug} trip={t} />
          ))}
        </div>
      )}
    </PageFrame>
  );
}
