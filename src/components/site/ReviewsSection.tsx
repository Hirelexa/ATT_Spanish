import { useEffect, useRef, useState } from "react";
import { Star, Pause, Play } from "lucide-react";
import { fetchReviews, fetchReviewsSummary, type ReviewsSummary, type SiteReview } from "@/lib/api";
import { subscribeRealtime } from "@/lib/realtime";
import { t, tf } from "@/lib/i18n";

/** Kept for older imports. */
export type Review = { q: string; a: string };

const ROTATE_MS = 6000;
const CLAMP_CHARS = 420;
function byline(r: SiteReview): { name: string; meta: string } {
  let name = r.authorName?.trim() || "";
  // Anonymous Google reviewers come as "Google user" / "A Google user".
  if (r.source === "google" && /^(a )?google user$/i.test(name)) {
    name = t("reviews.googleUser", "Google user");
  }
  const trip = (r.tripTitle || "").trim();
  // No review date (client 06/12: "travel reviews without dates") — the API
  // still sends month / year, they only order the list.
  const meta = [
    r.location,
    trip,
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
 * the admin's manual order, Admin → Company & email settings). Since 06/12
 * (client: "only travel reviews without dates, carousel standalone without
 * navigation arrows") the cards show no date, and the carousel runs on its
 * own: no arrows, dots or counter — autoplay that pauses on hover/focus, a
 * pause button (moving content must be stoppable) and a thin progress line;
 * swipe still works on touch screens and the arrow keys when it has focus.
 * The box above shows the overall rating: Google's live figures, else the
 * About page "Google reviews box" (4.9 / 38). Long reviews are clamped with
 * "Read more" so the row never jumps in height.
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

  // Without arrows the carousel only moves by itself (or by swipe / keys), so
  // it also rotates for "reduce motion" users — with jumps instead of a
  // smooth slide.
  const reduceMotion = () =>
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

  const scrollToIndex = (i: number) => {
    const track = trackRef.current;
    if (!track || reviews.length === 0) return;
    const step = cardStep();
    const maxScroll = track.scrollWidth - track.clientWidth;
    const index = ((i % reviews.length) + reviews.length) % reviews.length;
    const target = index * step;
    track.scrollTo({
      left: target > maxScroll + 2 ? 0 : target,
      behavior: reduceMotion() ? "instant" : "smooth",
    });
  };

  // How much of the row has been seen (progress line) and whether there is
  // anything to scroll at all (no bar and no autoplay when every card fits).
  const [view, setView] = useState({ fill: 0, scrollable: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const width = track.scrollWidth;
      setView({
        fill: width ? Math.min(1, (track.scrollLeft + track.clientWidth) / width) : 1,
        scrollable: width > track.clientWidth + 4,
      });
    };
    const onScroll = () => {
      const step = cardStep();
      if (step) setCurrent(Math.round(track.scrollLeft / step));
      measure();
    };
    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, [reviews.length]);

  useEffect(() => {
    if (paused || reviews.length < 2 || !view.scrollable) return;
    const id = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      scrollToIndex(atEnd ? 0 : current + 1);
    }, ROTATE_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reviews.length, current, view.scrollable]);

  if (reviews.length === 0) return null;
  // The real Google figures (not the number of reviews shown on this page:
  // that was the "4 reviews" the client saw while Google lists 38).
  const rating = summary?.rating ?? null;
  const total = summary?.total ?? null;
  const ratingLabel = rating ? rating.toFixed(1) : null;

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
      {view.scrollable && (
        <div className="flex items-center gap-4 px-6 md:px-10 py-3 border-t border-[var(--ink)]">
          <div className="flex-1 h-1 bg-[var(--ink)]/15" aria-hidden>
            <div
              className="h-full bg-[var(--coral)] transition-all duration-500"
              style={{ width: `${view.fill * 100}%` }}
            />
          </div>
          <button
            type="button"
            aria-label={userPaused ? t("reviews.play") : t("reviews.pause")}
            onClick={() => setUserPaused((v) => !v)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] transition-colors shrink-0"
          >
            {userPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </section>
  );
}
