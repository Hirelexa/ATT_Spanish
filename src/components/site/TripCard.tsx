import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";

export type HotelItem = {
  image?: string | null;
  title: string;
  location?: string | null;
  price?: string | null;
  rating?: "3*" | "4*" | "5*" | string | null;
};

export type TransportOption = {
  mode: "FLIGHTS" | "TRAIN" | "CAR" | string;
  departureCity: string;
  price?: string | null;
};

export type PaymentPlanItem = {
  name: string;
  dueDate: string;
  amount: number;
};

export type PaymentPlan = {
  depositAmount: number;
  numberOfPayments: number;
  allowPartialPayment?: boolean;
  enableAutoBilling?: boolean;
  autoAdjustLateBookings?: boolean;
  schedule: PaymentPlanItem[];
};

export type TripPackage = {
  id: string;
  name: string;
  price: number;
  currency?: string;
  type?: string | null;
  min_pax?: number | null;
  max_pax?: number | null;
  description?: string | null;
  depositAmount?: number | null;
  installmentCount?: number | null;
  paymentPlan?: PaymentPlan | null;
};

export type TripAddon = {
  id: string;
  name: string;
  price: number;
  currency?: string;
  description?: string | null;
  depositAmount?: number | null;
  installmentCount?: number | null;
  limit?: number | null;
  paymentPlan?: PaymentPlan | null;
};

export type Trip = {
  slug: string;
  destination: string;
  country: string;
  continent?: string;
  image: string;
  month: string;
  dates: string;
  departureDate?: string;
  returnDate?: string;
  price: string;
  status?: "Open" | "Sold out" | "Completed" | "Completado" | "Terminé" | string;
  duration?: string;
  participants?: string;
  highlightsTag?: string;
  intro?: string;
  program?: { date: string; title: string; body: string; images?: string[] }[];
  highlights?: string[];
  hotels?: (HotelItem | string)[];
  transport?: TransportOption[];
  bookingConditions?: string[];
  cancellation?: string[];
  included?: string[];
  notIncluded?: string[];
  addons?: string[];
  packages?: TripPackage[];
  addonsDetailed?: TripAddon[];
  postBookingTasks?: any[];
  gallery?: string[];
  lat?: number | null;
  lng?: number | null;
  map?: { x: number; y: number };
  departures?: { tourId: string; date: string; returnDate?: string; availableSlots: number }[];
  // Rough next-occurrence estimate for trips with no real scheduled departure yet --
  // see crud._estimated_next_date on the backend. Never a real bookable date.
  estimatedNextDate?: string | null;
  // "Book Now" vs "Book This Tour" -- sourced from the WordPress import's real
  // checkout-widget presence, see crud.trip_to_public_list_item. Falls back to
  // the generic CTA copy below when unset (non-WordPress catalog trips).
  bookingCtaLabel?: string | null;
  checkoutQuestions?: any[];
  tasks?: any[];
  // Forces the world-map pin colour/category. Make Your Own Trip pins set this to
  // "catalog" so they render as blue dots; routing still uses the slug (see
  // MapSection.isMotMapTrip), so the pin still links to the MYO page.
  mapCategoryOverride?: "open" | "completed" | "catalog" | "customize";
  originalPrice?: string | null;
  discountCode?: string | null;
  discountInfo?: string | null;
};

// Trips with no confirmed price yet are still "Open" internally, but the badge should
// read "On Request" instead of "Open" so visitors know pricing/dates aren't fixed.
export function getTripStatusLabel(
  trip: Pick<Trip, "status" | "price"> & Partial<Pick<Trip, "mapCategoryOverride">>,
): string {
  if (trip.mapCategoryOverride === "catalog") return "Otros Viajes";
  if ((trip.status ?? "Open") === "Open" && (!trip.price || trip.price.trim().toLowerCase() === "on request")) {
    return "Bajo Petición";
  }
  if (trip.status === "Completed") return "Finalizado";
  if (trip.status === "Sold out") return "Agotado";
  return "Viaje Programado";
}

function formatShortDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function DatePickerButton({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [open]);

  // The homepage calendar and CRM intentionally show past-dated departures too
  // (so an admin's month assignment stays visible even once it's elapsed), but
  // a customer must never be able to book an already-departed date — filter to
  // future-only right here, at the point of booking.
  const now = Date.now();
  const departures = (trip.departures ?? []).filter((d) => {
    const t = new Date(d.date).getTime();
    return !Number.isNaN(t) && t >= now;
  });
  if (departures.length === 0) return null;

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label="Pick a departure date"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="flex items-center justify-center w-6 h-6 rounded-full bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--coral)] hover:text-[var(--paper)] transition-colors"
      >
        <CalendarDays size={13} strokeWidth={2} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-full mt-2 z-20 w-60 bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)] normal-case tracking-normal"
        >
          <div className="px-3.5 py-2.5 border-b border-[var(--ink)] text-xs tracking-[0.14em] uppercase font-bold">
            Seleccionar una fecha
          </div>
          <div className="max-h-52 overflow-y-auto">
            {departures.map((d) => (
              <Link
                key={d.tourId}
                to="/book/$slug"
                params={{ slug: trip.slug }}
                search={{ date: d.date, tourId: d.tourId }}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs md:text-sm border-b border-[var(--ink)]/20 last:border-b-0 hover:bg-[var(--paleblue)] transition-colors"
              >
                <span className="font-bold">{formatShortDate(d.date)}</span>
                <span className="text-xs uppercase tracking-[0.1em] text-[var(--ink)]/75 font-medium">
                  {d.availableSlots} {d.availableSlots === 1 ? "plaza" : "plazas"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TripCard({ trip }: { trip: Trip }) {
  const navigate = useNavigate();
  const [hovering, setHovering] = useState(false);
  const [frame, setFrame] = useState(0);
  const slides = [trip.image, ...(trip.gallery ?? [])];

  useEffect(() => {
    if (!hovering || slides.length < 2) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % slides.length), 1200);
    return () => clearInterval(id);
  }, [hovering, slides.length]);

  useEffect(() => {
    if (!hovering) setFrame(0);
  }, [hovering]);

  return (
    <div
      onClick={() => navigate({ to: "/trips/$slug", params: { slug: trip.slug } })}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="group flex flex-col h-full border border-[var(--ink)] bg-[var(--paper)] transition-transform duration-300 hover:-translate-y-1 cursor-pointer"
    >
      <div className="flex items-center justify-between bg-[var(--ink)] text-[var(--paper)] px-3.5 py-2.5 text-xs md:text-sm tracking-[0.14em] uppercase font-bold">
        <span>{trip.country}</span>
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 text-xs md:text-[13px] font-extrabold uppercase tracking-wider rounded-sm ${
              trip.mapCategoryOverride === "catalog"
                ? "bg-blue-600 text-white"
                : (trip.status ?? "Open") === "Open"
                ? "bg-[var(--coral)] text-white"
                : trip.status === "Completed"
                ? "bg-neutral-600 text-neutral-200"
                : "bg-neutral-800 text-neutral-300"
            }`}
          >
            {getTripStatusLabel(trip)}
          </span>
          {(trip.status ?? "Open") !== "Open" && trip.mapCategoryOverride !== "catalog" && (
            <DatePickerButton trip={trip} />
          )}
        </div>
      </div>
      <div className="relative aspect-[4/5] overflow-hidden border-b border-[var(--ink)]">
        {slides.map((src, i) => (
          <img
            key={src + i}
            src={src}
            alt={trip.destination}
            loading="lazy"
            width={800}
            height={1000}
            className={
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-500 group-hover:scale-105 " +
              (i === frame ? "opacity-100" : "opacity-0")
            }
          />
        ))}
        {trip.price && !/on request|a petici[oó]n|bajo petici[oó]n|sur demande/i.test(trip.price.trim()) && (
          <span className="absolute top-3 right-3 bg-[var(--coral)] text-[var(--paper)] border border-[var(--ink)] px-2.5 py-1 text-xs md:text-sm tracking-[0.14em] uppercase font-bold">
            {trip.price}
          </span>
        )}
      </div>
      <div className="p-4 flex flex-col gap-1 flex-1">
        <h3 className="text-xl md:text-2xl uppercase font-bold tracking-[0.05em]">{trip.destination}</h3>
        <span className="text-xs md:text-sm tracking-[0.12em] uppercase text-[var(--ink)]/80 font-semibold">
          {trip.dates}{trip.duration ? ` · ${trip.duration}` : ""}
        </span>
      </div>
      <div className="flex items-center justify-between bg-[var(--ink)] text-[var(--paper)] px-3.5 py-2.5 text-xs md:text-sm tracking-[0.14em] uppercase mt-auto font-bold">
        <span>Ver viaje</span>
        <span aria-hidden>→</span>
      </div>
    </div>
  );
}
