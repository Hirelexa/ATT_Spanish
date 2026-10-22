import { useEffect, useState } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { MotTripHeader } from "@/components/site/MotTripHeader";
import { TripGridDetail, type DetailedItem } from "@/components/site/TripGridDetail";
import type { Trip } from "@/components/site/TripCard";
import {
  fetchMotTrip,
  fetchBankTransferSettings,
  type BankTransferSettings,
  fetchMotAvailableDates,
  computeAvailableDatesForTrip,
  type MotTrip,
} from "@/lib/api";
import { MotBookingWizard } from "@/components/site/MotBookingWizard";

export const Route = createFileRoute("/make-your-own-trip/$slug/")({
  staleTime: 0,
  gcTime: 0,
  loader: async ({ params }) => {
    const trip = await fetchMotTrip(params.slug);
    if (!trip) throw notFound();
    const currentYear = new Date().getFullYear();
    const [dates, bankSettings] = await Promise.all([
      fetchMotAvailableDates(params.slug, currentYear).catch(() => null),
      fetchBankTransferSettings().catch(() => undefined),
    ]);
    let availableDates = dates?.available_dates ?? [];
    if (!availableDates.length) {
      availableDates = computeAvailableDatesForTrip(trip);
    }
    return { trip, availableDates, bankSettings };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Viaje no encontrado — Artchitectours" }] };
    const { trip } = loaderData;
    return {
      meta: [
        { title: `${trip.title} — Viaje a Medida — Artchitectours` },
        { name: "description", content: trip.summary?.slice(0, 160) ?? `Personaliza y reserva ${trip.title}.` },
      ],
    };
  },
  component: MotLanding,
  notFoundComponent: () => (
    <PageFrame>
      <div className="p-10 uppercase tracking-[0.22em] font-mono">Viaje no encontrado</div>
    </PageFrame>
  ),
});

const MON = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function seasonLabel(months: string[]): string {
  if (!months.length) return "Todo el año";
  const idx = (m: string) => MON.indexOf(m.slice(0, 3));
  const sorted = [...months].sort((a, b) => idx(a) - idx(b));
  return sorted.length === 1
    ? sorted[0].slice(0, 3)
    : `${sorted[0].slice(0, 3)} – ${sorted[sorted.length - 1].slice(0, 3)}`;
}

function toTripShape(m: MotTrip): Trip {
  const pkgs = m.packages ?? [];
  const cheapest = pkgs.length
    ? Math.min(...pkgs.map((p) => p.price).filter((n) => n > 0))
    : m.starting_price;
  const price = cheapest > 0 ? `${m.currency} ${Math.round(cheapest)}` : "A consultar";
  return {
    slug: m.slug,
    destination: m.title,
    country: m.country ?? m.destination ?? "",
    image: m.hero_image ?? m.gallery[0] ?? "",
    gallery: m.gallery ?? [],
    month: "",
    dates: seasonLabel(m.season_months),
    price,
    status: "Open",
    duration: `${m.min_days}+ días`,
    participants: `${m.min_pax}-${m.max_pax}`,
    intro: m.summary ?? undefined,
    program: m.itinerary.map((d) => ({
      date: `Día ${d.day_number}`,
      title: d.title ?? "",
      body: d.body ?? "",
      images: d.image_url ? [d.image_url] : undefined,
    })),
    highlights: m.highlights.map((h) =>
      [h.title, h.description].filter(Boolean).join(" — "),
    ),
    hotels: m.city_nights.map((c) => `${c.nights} ${c.nights === 1 ? "noche" : "noches"} en ${c.city}`),
    included: m.included ?? [],
    notIncluded: m.not_included ?? [],
    transport: m.transportation ? [{ mode: m.transportation, departureCity: m.destination ?? "" }] : [],
    bookingConditions: m.booking_conditions ?? [],
    cancellation: m.cancellation_terms ?? [],
    addons: m.addons.map((a) => `${a.title}: ${m.currency} ${Math.round(a.price)}`),
    packages: pkgs.map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      currency: p.currency ?? m.currency,
      description: p.description ?? null,
      depositAmount: p.deposit_amount ?? null,
      min_pax: p.min_pax ?? null,
      max_pax: p.max_pax ?? null,
    })),
    departures: [],
    bookingCtaLabel: "Personalizar y Reservar",
  } as Trip;
}

function MotLanding() {
  const { trip, availableDates, bankSettings } = Route.useLoaderData();
  const [isCustomizing, setIsCustomizing] = useState(false);

  useEffect(() => {
    // Also open the wizard when the customer comes back from their bank
    // (Global Payments return URL carries ?bank_booking=…), so it can show
    // the payment status instead of the plain trip page.
    if (
      typeof window !== "undefined" &&
      (window.location.hash === "#customize" || /[?&]bank_booking=/.test(window.location.href))
    ) {
      setIsCustomizing(true);
      setTimeout(() => {
        const el = document.getElementById("customize");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  const goBook = () => {
    setIsCustomizing(true);
    setTimeout(() => {
      const el = document.getElementById("customize");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);
  };

  const mapped = toTripShape(trip);
  const pkgPrices = (trip.packages ?? []).map((p) => p.price).filter((n) => n > 0);
  const headerStartingPrice = pkgPrices.length ? Math.min(...pkgPrices) : trip.starting_price;
  const highlightsDetailed: DetailedItem[] = trip.highlights.map((h) => ({
    text: [h.title, h.description].filter(Boolean).join(" — "),
    image: h.image_url ?? null,
  }));
  const addonsDetailed: DetailedItem[] = trip.addons.map((a) => ({
    text: `${a.title}: ${trip.currency} ${Math.round(a.price)}`,
    image: a.image_url ?? null,
  }));

  return (
    <PageFrame showBackButton backButtonFallback="/make-your-own-trip">
      <div className="bg-[var(--coral)] text-[var(--paper)] border-b border-[var(--ink)] overflow-hidden h-[36px] md:h-[42px] flex items-center">
        <div className="marquee-fast text-[12px] md:text-[13px] tracking-[0.22em] uppercase font-bold px-3">
          <span>{trip.title.toUpperCase()} · VIAJE A MEDIDA · ELIGE TUS FECHAS · SELECCIONA HOTELES · </span>
          <span aria-hidden>{trip.title.toUpperCase()} · VIAJE A MEDIDA · ELIGE TUS FECHAS · SELECCIONA HOTELES · </span>
        </div>
      </div>

      <MotTripHeader
        minDays={trip.min_days}
        startingPrice={headerStartingPrice}
        seasonMonths={trip.season_months}
        startWeekdays={trip.start_weekdays}
        minPax={trip.min_pax}
        maxPax={trip.max_pax}
        activityLevel={trip.activity_level}
        cityNights={trip.city_nights}
        transportation={trip.transportation ?? undefined}
        onCustomizeClick={goBook}
      />

      {/* Same 3-column detail UI as every regular trip */}
      <div className="p-4 md:p-8 bg-[var(--paper)] border-b border-[var(--ink)]">
        <TripGridDetail
          key={trip.slug}
          trip={mapped}
          onProceedToBudget={goBook}
          highlightsDetailed={highlightsDetailed}
          addonsDetailed={addonsDetailed}
        />
      </div>

      {/* Customization form revealed when user clicks "Customize & Book This Trip" */}
      {isCustomizing && (
        <div id="customize" className="scroll-mt-6 bg-[var(--paper)] border-t-2 border-[var(--ink)]">
          <MotBookingWizard trip={trip} availableDates={availableDates} bankSettings={bankSettings} embedded={true} />
        </div>
      )}
    </PageFrame>
  );
}
