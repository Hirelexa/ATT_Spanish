import { useEffect, useRef, useState } from "react";
import { Star, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { fetchReviews, fetchReviewsSummary, type ReviewsSummary, type SiteReview } from "@/lib/api";
import { subscribeRealtime } from "@/lib/realtime";
import { getSiteLang, t, tf } from "@/lib/i18n";

/** Kept for older imports. */
export type Review = { q: string; a: string };

const ROTATE_MS = 6000;
const CLAMP_CHARS = 420;
const EN_MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** The admin's month picker and Google reviews give English month names;
 *  show them in the site's language ("March" → "Marzo" / "Mars"). */
function localMonth(month?: string | null): string {
  const raw = (month || "").trim();
  const index = EN_MONTHS.indexOf(raw.toLowerCase());
  const lang = getSiteLang();
  if (index < 0 || lang === "en") return raw;
  try {
    const name = new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" }).format(
      new Date(Date.UTC(2000, index, 1)),
    );
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return raw;
  }
}

function byline(r: SiteReview): { name: string; meta: string } {
  let name = r.authorName?.trim() || "";
  // Anonymous Google reviewers come as "Google user" / "A Google user".
  if (r.source === "google" && /^(a )?google user$/i.test(name)) {
    name = t("reviews.googleUser", "Google user");
  }
  const trip = (r.tripTitle || "").trim();
  const when = [localMonth(r.month), r.year && r.year > 0 ? r.year : null]
    .filter(Boolean)
    .join(" ");
  const meta = [
    r.location,
    trip,
    when,
    r.source === "google" ? t("reviews.googleReview", "Google review") : null,
  ]
    .filter((x) => x && String(x).trim())
    .join(" · ");
  return { name, meta };
}

/**
 * Reviews / testimonials carousel (client feedback 02/11 #14, 02/12 §1.1–1.2).
 * Shows every review the API returns, in the API's order — no cap, no
 * re-sorting here: the reviews entered in Admin → Content → Reviews and the
 * live Google reviews come as one list, newest first by real review date (or
 * the admin's manual order, Admin → Company & email settings). Google reviews
 * carry their Google date and a "Google review" label; the box above shows
 * Google's real rating and total. Arrows, dots / progress, swipe on touch
 * screens, autoplay that pauses on hover/focus (and a pause button). Long
 * reviews are clamped with "Read more" so the row never jumps in height.
 */
export function ReviewsSection() {
  const [reviews, setReviews] = useState<SiteReview[]>([]);
  const [summary, setSummary] = useState<ReviewsSummary | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchReviews().then(setReviews);
    fetchReviewsSummary().then(setSummary);
  }, []);

  // Live updates from the admin (created / edited / reordered / hidden).
  useEffect(() => {
    return subscribeRealtime(({ event_type }) => {
      if (event_type?.startsWith("review.")) fetchReviews().then(setReviews);
    });
  }, []);

  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const paused = hoverPaused || userPaused;

  const cardStep = () => {
    const first = trackRef.current?.querySelector<HTMLElement>("[data-review]");
    return first ? first.offsetWidth : 0;
  };

  const scrollToIndex = (i: number) => {
    const track = trackRef.current;
    if (!track || reviews.length === 0) return;
    const step = cardStep();
    const maxScroll = track.scrollWidth - track.clientWidth;
    const index = ((i % reviews.length) + reviews.length) % reviews.length;
    const target = index * step;
    track.scrollTo({ left: target > maxScroll + 2 ? 0 : target, behavior: "smooth" });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const step = cardStep();
      if (step) setCurrent(Math.round(track.scrollLeft / step));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [reviews.length]);

  useEffect(() => {
    if (paused || reviews.length < 2) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      scrollToIndex(atEnd ? 0 : current + 1);
    }, ROTATE_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reviews.length, current]);

  if (reviews.length === 0) return null;
  // The real Google figures (not the number of reviews shown on this page:
  // that was the "4 reviews" the client saw while Google lists 38).
  const rating = summary?.rating ?? null;
  const total = summary?.total ?? null;
  const ratingLabel = rating ? rating.toFixed(1) : null;
  const showDots = reviews.length <= 16;

  return (
    <section id="reviews" className="scroll-mt-14 border-b border-[var(--ink)]">
      <div className="px-6 md:px-10 pt-6 md:pt-10 pb-6">
        <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-2">
          {`03 / ${t("about.reviews")}`}
        </div>
        <h2 className="text-2xl md:text-4xl font-bold uppercase leading-[0.95] mb-6">
          {t("reviews.title")}
        </h2>
        <div className="border border-[var(--ink)] bg-[var(--paleblue)] p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 md:gap-4">
            <img
              src="/images/google-maps-pin.png"
              alt=""
              className="w-10 h-10 md:w-12 md:h-12 object-contain shrink-0"
            />
            {ratingLabel && (
              <span className="text-6xl md:text-7xl font-bold leading-none">{ratingLabel}</span>
            )}
            <div>
              {rating && (
                <div
                  className="flex gap-0.5 text-[var(--coral-ink)]"
                  role="img"
                  aria-label={`${t("reviews.googleRating")}: ${ratingLabel} / 5`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 md:w-6 md:h-6 ${i < Math.round(rating) ? "fill-current" : "opacity-30"}`}
                      aria-hidden
                    />
                  ))}
                </div>
              )}
              <div className="mt-1 text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                {total ? tf("reviews.googleTotal", { count: total }) : "Google"}
              </div>
            </div>
          </div>
          <a
            href={summary?.url || "https://www.google.com/maps/search/?api=1&query=Artchitectours"}
            target="_blank"
            rel="noreferrer"
            className="btn-coral btn-coral-hover shrink-0 flex items-center gap-2"
          >
            <span>{t("reviews.readOnGoogle")}</span> <span aria-hidden>→</span>
          </a>
        </div>
      </div>
      <div
        className="relative border-t border-[var(--ink)]"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onFocusCapture={() => setHoverPaused(true)}
        onBlurCapture={() => setHoverPaused(false)}
      >
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={t("reviews.title")}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") scrollToIndex(current + 1);
            if (e.key === "ArrowLeft") scrollToIndex(current - 1);
          }}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-[var(--ink)]"
        >
          {reviews.map((r, i) => {
            const long = r.content.length > CLAMP_CHARS;
            const open = Boolean(expanded[r.id]);
            const { name, meta } = byline(r);
            return (
              <blockquote
                key={r.id}
                data-review
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${reviews.length}`}
                className="snap-start shrink-0 basis-[88%] sm:basis-1/2 lg:basis-1/3 p-6 md:p-10 border-r border-[var(--ink)] flex flex-col justify-between gap-6 min-h-[300px]"
              >
                <div>
                  {r.rating ? (
                    <div
                      className="flex gap-0.5 text-[var(--coral-ink)] mb-3"
                      aria-label={`${r.rating} / 5`}
                    >
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          aria-hidden
                          className={`w-4 h-4 ${s < Math.round(r.rating ?? 0) ? "fill-current" : "opacity-30"}`}
                        />
                      ))}
                    </div>
                  ) : null}
                  <p
                    className={`text-base md:text-lg leading-snug tracking-[0.01em] ${
                      long && !open ? "line-clamp-[9]" : ""
                    }`}
                  >
                    <span
                      aria-hidden
                      className="block text-4xl leading-none text-[var(--coral-ink)] mb-2"
                    >
                      “
                    </span>
                    {r.content}
                  </p>
                  {long && (
                    <button
                      type="button"
                      onClick={() => setExpanded((m) => ({ ...m, [r.id]: !open }))}
                      aria-expanded={open}
                      className="mt-2 text-xs font-bold uppercase tracking-[0.14em] underline underline-offset-4"
                    >
                      {open ? t("reviews.readLess") : t("reviews.readMore")}
                    </button>
                  )}
                </div>
                <footer className="flex items-center gap-3">
                  {r.photoUrl ? (
                    <img
                      src={r.photoUrl}
                      alt=""
                      loading="lazy"
                      className="w-11 h-11 rounded-full object-cover border border-[var(--ink)] shrink-0"
                    />
                  ) : r.source === "google" ? (
                    <img
                      src="/images/google-maps-pin.png"
                      alt=""
                      className="w-5 h-5 object-contain shrink-0"
                    />
                  ) : null}
                  <div className="min-w-0">
                    {name && (
                      <cite className="not-italic block text-sm md:text-base font-extrabold uppercase tracking-[0.08em]">
                        {name}
                      </cite>
                    )}
                    {meta && (
                      <span className="block text-xs md:text-sm font-bold tracking-[0.1em] uppercase text-[var(--ink)]/75">
                        {meta}
                      </span>
                    )}
                  </div>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>
      {reviews.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-4 border-t border-[var(--ink)]">
          <span
            className="text-xs md:text-sm font-mono font-bold tracking-[0.14em] uppercase"
            aria-live="polite"
          >
            {String(Math.min(current + 1, reviews.length)).padStart(2, "0")} /{" "}
            {String(reviews.length).padStart(2, "0")}
          </span>
          {showDots ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {reviews.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  aria-label={tf("reviews.goTo", { n: i + 1 })}
                  aria-current={i === current ? "true" : undefined}
                  onClick={() => scrollToIndex(i)}
                  className="p-1.5"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      i === current ? "w-6 bg-[var(--coral)]" : "w-2 bg-[var(--ink)]/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex-1 h-1 bg-[var(--ink)]/15 max-w-md" aria-hidden>
              <div
                className="h-full bg-[var(--coral)] transition-all duration-500"
                style={{
                  width: `${((Math.min(current, reviews.length - 1) + 1) / reviews.length) * 100}%`,
                }}
              />
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={userPaused ? t("reviews.play") : t("reviews.pause")}
              onClick={() => setUserPaused((v) => !v)}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] transition-colors"
            >
              {userPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              aria-label={t("reviews.prev")}
              onClick={() => scrollToIndex(current - 1)}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={t("reviews.next")}
              onClick={() => scrollToIndex(current + 1)}
              className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
