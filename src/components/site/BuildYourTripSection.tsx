import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CTAButton } from "./CTAButton";
import type { MotTripListItem } from "@/lib/api";
import { DEFAULT_MOT_TRIPS } from "@/lib/api";

export type BuildYourTripCopy = {
  heading?: string;
  subtitle?: string;
  intro?: string;
  steps?: { title: string; body: string }[];
  cta?: string;
  ctaContentBelow?: string;
  customizeHeading?: string;
  customizeSubtitle?: string;
  customizeIntro?: string;
  customizeItems?: Array<{
    title: string;
    subtitle?: string;
    body?: string;
    linkUrl?: string;
    imageUrl?: string;
  }>;
};

const FLIGHT_STEP = {
  title: "Añade vuelos",
  body: "Incluye vuelos recomendados o decide organizar tu propio transporte.",
};

const DEFAULT_STEPS = [
  { title: "Elige tu ruta", body: "Parte de uno de nuestros itinerarios de arquitectura y elige tus fechas de viaje." },
  { title: "Selecciona tus hoteles", body: "Elige la categoría de hotel y las habitaciones que mejor se adapten a ti y a tu grupo." },
  { title: "Añade extras", body: "Personaliza el viaje con extras opcionales e indica el número de viajeros." },
  FLIGHT_STEP,
  { title: "Reserva en línea", body: "Confirma tu viaje personalizado en línea con un depósito." },
];

function normalizeSteps(passedSteps?: { title: string; body: string }[]): { title: string; body: string }[] {
  if (!passedSteps || passedSteps.length === 0) return DEFAULT_STEPS;
  if (passedSteps.length >= 5) return passedSteps.slice(0, 5);

  const list = [...passedSteps];
  const hasFlight = list.some((s) => /flight|vol|vuelo/i.test(s.title));
  if (!hasFlight) {
    if (list.length >= 4) {
      list.splice(3, 0, FLIGHT_STEP);
    } else {
      list.push(FLIGHT_STEP);
    }
  }

  while (list.length < 5) {
    const defaultStep = DEFAULT_STEPS[list.length];
    if (defaultStep) {
      list.push(defaultStep);
    } else {
      break;
    }
  }

  return list.slice(0, 5);
}

const DEFAULT_HEADING = "Crea Tu Viaje";
const DEFAULT_SUBTITLE = "Tus fechas, tus hoteles, tu ruta de arquitectura";
const DEFAULT_INTRO =
  "¿No encuentras una salida programada que te encaje? Parte de una de nuestras rutas y adáptala.";
const DEFAULT_CTA = "Crea Tu Viaje";

const DEFAULT_CUSTOMIZE_HEADING = "Opciones de Viajes Personalizados";
const DEFAULT_CUSTOMIZE_SUBTITLE = "Selecciona un itinerario para comenzar";
const DEFAULT_CUSTOMIZE_INTRO =
  "Elige una ruta arquitectónica y personaliza tus fechas, hoteles, vuelos y actividades.";

const FALLBACK_ARCH_IMAGES: Record<string, string> = {
  france: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
  lyon: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
  basel: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
  barcelona: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1200&q=80",
  catalonia: "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1200&q=80",
  japan: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
  tokyo: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80",
  india: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80",
  default: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
};

function getFallbackByContext(context: string): string {
  const c = context.toLowerCase();
  for (const [key, img] of Object.entries(FALLBACK_ARCH_IMAGES)) {
    if (key !== "default" && c.includes(key)) return img;
  }
  return FALLBACK_ARCH_IMAGES.default;
}

function getValidImageUrl(url: string | null | undefined, tripContext: string): string {
  if (!url || typeof url !== "string") return getFallbackByContext(tripContext);
  const trimmed = url.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return getFallbackByContext(trimmed + " " + tripContext);
}

function CustomTripCard({ item }: { item: { title: string; subtitle?: string; body?: string; linkUrl?: string; imageUrl?: string } }) {
  const image = item.imageUrl || FALLBACK_ARCH_IMAGES.default;
  const linkPath = item.linkUrl
    ? item.linkUrl.startsWith("/")
      ? item.linkUrl
      : `/make-your-own-trip/${item.linkUrl}`
    : "/make-your-own-trip";

  return (
    <Link
      to={linkPath}
      className="group block bg-[var(--paper)] border border-[var(--ink)]/20 hover:border-[var(--ink)] rounded-xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between h-full w-full"
    >
      <div>
        <div className="aspect-[4/3] overflow-hidden bg-[var(--paleblue)] relative">
          <img
            src={image}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="p-5">
          {item.subtitle && (
            <div className="text-[11px] font-mono font-bold tracking-wider uppercase text-[var(--ink)]/60 mb-1.5 line-clamp-1">
              {item.subtitle}
            </div>
          )}
          <h4 className="text-base md:text-lg font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--coral)] transition-colors leading-snug line-clamp-2">
            {item.title}
          </h4>
        </div>
      </div>

      <div className="px-5 pb-4 pt-3 flex items-center justify-between border-t border-[var(--ink)]/10 font-mono text-xs text-[var(--ink)]/80">
        <span className="font-semibold text-[var(--ink)]">
          {item.body || "Personalizar"}
        </span>
        <span className="group-hover:translate-x-1 transition-transform text-[var(--coral)] font-bold flex items-center gap-1">
          Personalizar &rarr;
        </span>
      </div>
    </Link>
  );
}

function CustomizeTripCard({ trip }: { trip: MotTripListItem }) {
  const tripContext = `${trip.slug} ${trip.destination || ""} ${trip.title}`;
  const rawImages = [
    ...(trip.hero_image ? [trip.hero_image] : []),
    ...((trip.gallery ?? []).filter((g) => g && g !== trip.hero_image)),
  ];

  const images = rawImages
    .map((img) => getValidImageUrl(img, tripContext))
    .filter((img) => img.length > 0);

  if (images.length === 0) {
    images.push(getValidImageUrl(null, tripContext));
  }

  const [idx, setIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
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

  const currentImage = imgError
    ? getFallbackByContext(tripContext)
    : images[idx] || getFallbackByContext(tripContext);

  return (
    <Link
      to="/make-your-own-trip/$slug"
      params={{ slug: trip.slug }}
      onMouseEnter={start}
      onMouseLeave={stop}
      className="group block bg-[var(--paper)] border border-[var(--ink)]/20 hover:border-[var(--ink)] rounded-xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md flex flex-col justify-between h-full w-full"
    >
      <div>
        <div className="aspect-[4/3] overflow-hidden bg-[var(--paleblue)] relative">
          <img
            src={currentImage}
            alt={trip.title}
            onError={() => setImgError(true)}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[10px] font-mono tracking-widest uppercase px-2.5 py-1 rounded">
            {trip.min_days}+ días
          </div>
          {images.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 flex gap-1 z-10">
              {images.map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    i === idx ? "bg-[var(--coral)] w-3" : "bg-white/70"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-5">
          {trip.destination && (
            <div className="text-[11px] font-mono font-bold tracking-wider uppercase text-[var(--ink)]/60 mb-1.5 line-clamp-1">
              {trip.destination}
            </div>
          )}
          <h4 className="text-base md:text-lg font-bold tracking-tight text-[var(--ink)] group-hover:text-[var(--coral)] transition-colors leading-snug line-clamp-2">
            {trip.title}
          </h4>
        </div>
      </div>

      <div className="px-5 pb-4 pt-3 flex items-center justify-between border-t border-[var(--ink)]/10 font-mono text-xs text-[var(--ink)]/80">
        <span className="font-semibold text-[var(--ink)]">
          desde {trip.currency === "USD" ? "$" : "€"}{Math.round(trip.starting_price)}
        </span>
        <span className="group-hover:translate-x-1 transition-transform text-[var(--coral)] font-bold flex items-center gap-1">
          Personalizar &rarr;
        </span>
      </div>
    </Link>
  );
}

export function BuildYourTripSection({
  copy = {},
  trips = [],
}: {
  copy?: BuildYourTripCopy;
  trips?: MotTripListItem[];
}) {
  const steps = normalizeSteps(copy.steps);
  const displayTrips =
    trips && trips.length >= 3 ? trips.slice(0, 4) : DEFAULT_MOT_TRIPS.slice(0, 4);

  return (
    <section
      aria-labelledby="build-your-trip-heading"
      className="border-b border-[var(--ink)] bg-[var(--paper)] px-6 md:px-10 py-10 md:py-14"
    >
      <div className="w-full">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
          <span className="inline-block text-xs font-mono font-bold tracking-[0.2em] uppercase text-[var(--coral)] bg-[var(--coral)]/10 px-3 py-1 rounded-full mb-3">
            Itinerarios de Arquitectura a Medida
          </span>
          <h2
            id="build-your-trip-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-[var(--ink)] leading-[1.05]"
          >
            {copy.heading || DEFAULT_HEADING}
          </h2>
          <p className="mt-4 text-base md:text-lg font-medium text-[var(--ink)]/80">
            {copy.subtitle || DEFAULT_SUBTITLE}
          </p>
          <p className="mt-2 text-xs sm:text-sm tracking-wide text-[var(--ink)]/60 uppercase max-w-xl mx-auto">
            {copy.intro || DEFAULT_INTRO}
          </p>
        </div>

        {/* Customize Your Trip Options */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
            <h3 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-[var(--ink)]">
              {copy.customizeHeading || DEFAULT_CUSTOMIZE_HEADING}
            </h3>
            <span className="text-xs font-mono text-[var(--ink)]/60 uppercase tracking-widest">
              {copy.customizeSubtitle || DEFAULT_CUSTOMIZE_SUBTITLE}
            </span>
          </div>

          <p className="text-sm md:text-base text-[var(--ink)]/80 font-medium">
            {copy.customizeIntro || DEFAULT_CUSTOMIZE_INTRO}
          </p>
        </div>

        {/* 5-Step Process Guide */}
        <div className="mb-12 md:mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5">
            {steps.map((step, i) => (
              <div
                key={i}
                className="bg-[var(--paper)] border border-[var(--ink)]/20 rounded-xl p-5 md:p-6 flex flex-col justify-between hover:border-[var(--ink)] transition-all duration-300 shadow-sm hover:shadow-md group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="w-9 h-9 rounded-lg bg-[var(--ink)] text-[var(--paper)] font-mono text-xs font-bold flex items-center justify-center group-hover:bg-[var(--coral)] transition-colors">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {i < steps.length - 1 && (
                      <span className="hidden lg:block text-[var(--ink)]/20 font-bold text-base">
                        &rarr;
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm md:text-base font-bold text-[var(--ink)] tracking-tight uppercase leading-snug">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-[var(--ink)]/70 leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customize Trip Options Cards */}
        <div className="mb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {copy.customizeItems && copy.customizeItems.length > 0
              ? copy.customizeItems.slice(0, 4).map((item, idx) => (
                  <CustomTripCard key={idx} item={item} />
                ))
              : displayTrips.map((trip) => (
                  <CustomizeTripCard key={trip.slug} trip={trip} />
                ))}
          </div>
        </div>

        {/* CTA Button & Below Section Content */}
        <div className="flex flex-col items-center justify-center pt-4 gap-4">
          {copy.ctaLinkUrl && (copy.ctaLinkUrl.startsWith("http://") || copy.ctaLinkUrl.startsWith("https://")) ? (
            <CTAButton href={copy.ctaLinkUrl}>{copy.cta || DEFAULT_CTA}</CTAButton>
          ) : (
            <CTAButton to={copy.ctaLinkUrl || "/make-your-own-trip"}>{copy.cta || DEFAULT_CTA}</CTAButton>
          )}
          {copy.ctaContentBelow && (
            <p className="mt-2 text-sm text-[var(--ink)]/75 max-w-2xl text-center font-medium leading-relaxed">
              {copy.ctaContentBelow}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
