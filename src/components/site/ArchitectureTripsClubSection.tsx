import { ArrowRight, Sparkles } from "lucide-react";

export interface ClubMediaItem {
  type?: "image" | "video";
  url?: string;
  title?: string;
  description?: string;
  linkUrl?: string;
}

export interface ClubSectionCopy {
  title?: string;
  subtitle?: string;
  linkUrl?: string;
  body?: string;
  items?: ClubMediaItem[];
}

const DEFAULT_CARDS: ClubMediaItem[] = [
  {
    type: "image",
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    title: "Curated Private Tours",
    description: "Exclusive member access to master architects' private residences and restricted studios.",
    linkUrl: "/club#curated-tours",
  },
  {
    type: "image",
    url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    title: "Architect-Led Salons",
    description: "Intimate dinners, keynote conversations, and private vernissages worldwide.",
    linkUrl: "/club#salons",
  },
  {
    type: "image",
    url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    title: "Priority Booking & Privileges",
    description: "Guaranteed seats on limited departures and bespoke travel advisory.",
    linkUrl: "/club#privileges",
  },
];

export function ArchitectureTripsClubSection({
  copy,
  lang = "en",
}: {
  copy?: ClubSectionCopy;
  lang?: "en" | "es" | "fr";
}) {
  const eyebrow =
    lang === "es"
      ? "CLUB VIAJES DE ARQUITECTURA"
      : lang === "fr"
      ? "CLUB VOYAGES D'ARCHITECTURE"
      : "ARCHITECTURE TRIPS CLUB";

  const defaultTitle =
    lang === "es"
      ? "CLUB Viajes de Arquitectura"
      : lang === "fr"
      ? "CLUB Voyages d'Architecture"
      : "Architecture Trips CLUB";

  const defaultSubtitle =
    lang === "es"
      ? "Únase a nuestro colectivo privado de entusiastas de la arquitectura, arquitectos en ejercicio y viajeros culturales apasionados."
      : lang === "fr"
      ? "Rejoignez notre collectif privé de passionnés d'architecture, d'architectes et de voyageurs culturels."
      : "Join our private collective of architecture enthusiasts, practicing architects, and passionate cultural travellers.";

  const ctaLabel =
    lang === "es"
      ? "Descubrir el Club"
      : lang === "fr"
      ? "Découvrir le Club"
      : "Discover the Club";

  const title = copy?.title?.trim() || defaultTitle;
  const subtitle = copy?.subtitle?.trim() || defaultSubtitle;
  const destinationUrl = copy?.linkUrl?.trim() || "/club";

  let cards = DEFAULT_CARDS;
  if (copy?.items && copy.items.length > 0) {
    cards = copy.items;
  } else if (copy?.body) {
    try {
      const parsed = JSON.parse(copy.body);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cards = parsed;
      }
    } catch {
      // Keep defaults
    }
  }

  // Ensure 3 cards
  const displayCards: ClubMediaItem[] = [0, 1, 2].map((idx) => {
    const raw = cards[idx] || DEFAULT_CARDS[idx];
    return {
      type: raw.type || (raw.url?.match(/\.(mp4|webm|mov)(\?|$)/i) ? "video" : "image"),
      url: raw.url || DEFAULT_CARDS[idx].url,
      title: raw.title || DEFAULT_CARDS[idx].title,
      description: raw.description || DEFAULT_CARDS[idx].description,
      linkUrl: raw.linkUrl || DEFAULT_CARDS[idx].linkUrl,
    };
  });

  return (
    <section className="border-b border-[var(--ink)] bg-[var(--paper)]">
      {/* Header */}
      <div className="px-6 md:px-12 py-10 md:py-14 border-b border-[var(--ink)]">
        <div className="max-w-5xl">
          <div className="inline-flex items-center gap-2 text-[var(--coral)] text-xs font-mono uppercase tracking-[0.22em] font-extrabold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase leading-[0.98] tracking-tight text-[var(--ink)]">
            {title}
          </h2>
          <p className="mt-4 text-sm sm:text-base md:text-lg text-[var(--ink)]/80 max-w-3xl leading-relaxed">
            {subtitle}
          </p>
          <div className="mt-6">
            <a
              href={destinationUrl}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[var(--ink)] text-white text-xs md:text-sm font-extrabold uppercase tracking-wider rounded-sm hover:bg-[var(--coral)] transition-colors shadow-sm"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* 3 Independent Clickable Image/Video Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--ink)] bg-[var(--paper)]">
        {displayCards.map((card, idx) => {
          const isVideo = card.type === "video" || card.url?.match(/\.(mp4|webm|mov)(\?|$)/i);
          const targetUrl = card.linkUrl || destinationUrl;

          return (
            <a
              key={idx}
              href={targetUrl}
              className="group relative block overflow-hidden bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-[var(--coral)]"
            >
              <div className="aspect-[4/3] md:aspect-[3/4] lg:aspect-[4/5] w-full overflow-hidden relative">
                {isVideo ? (
                  <video
                    src={card.url}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : (
                  <img
                    src={card.url}
                    alt={card.title || "Club highlight"}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                )}

                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10 transition-opacity duration-300 group-hover:opacity-95" />

                {/* Card Content Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-6 md:p-8 text-white flex flex-col justify-end">
                  <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--coral)] font-bold mb-1">
                    0{idx + 1} · {eyebrow}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold uppercase leading-tight tracking-tight text-white drop-shadow-sm group-hover:text-[var(--coral)] transition-colors">
                    {card.title}
                  </h3>
                  {card.description && (
                    <p className="mt-2 text-xs md:text-sm text-neutral-200 line-clamp-3 leading-relaxed">
                      {card.description}
                    </p>
                  )}
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-white/90 group-hover:translate-x-1 transition-transform">
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--coral)]" />
                  </div>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
