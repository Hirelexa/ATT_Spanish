import { useEffect, useRef, useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchReviews, type SiteReview } from "@/lib/api";
import { subscribeRealtime } from "@/lib/realtime";

export type Review = { q: string; a: string };

const PAGE_SIZE = 4;
const ROTATE_MS = 6000;

function toReview(r: SiteReview): Review {
  // Google-sourced reviews (see we_travel_service/utils/google_reviews.py)
  // have an author name instead of a trip/month/year — manually entered
  // SiteReview fallback rows keep the original "Trip to X — Month Year" format.
  if (r.authorName) {
    return { q: r.content, a: `${r.authorName} · Google review` };
  }
  const title = (r.tripTitle || "").replace(/^trip to\s+/i, "");
  return { q: r.content, a: `Trip to ${title} — ${r.month} ${r.year}` };
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchReviews().then((data) => setReviews(data.map(toReview)));
  }, []);

  // Live updates: a review created/edited/deleted from the WeTravel admin
  // refreshes this list instantly, without a manual refresh.
  useEffect(() => {
    return subscribeRealtime(({ event_type }) => {
      if (
        event_type === "review.created" ||
        event_type === "review.updated" ||
        event_type === "review.deleted"
      ) {
        fetchReviews().then((data) => setReviews(data.map(toReview)));
      }
    });
  }, []);

  const pageCount = Math.ceil(reviews.length / PAGE_SIZE);

  // Auto-rotate every 6s. Any manual prev/next/dot interaction resets the timer.
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (pageCount <= 1) return;
    intervalRef.current = setInterval(() => {
      setPage((p) => (p + 1) % pageCount);
    }, ROTATE_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [pageCount]);

  useEffect(() => {
    // Reviews may load after mount / shrink after a realtime update — keep the
    // current page in range instead of pointing past the end of the array.
    if (page >= pageCount) setPage(0);
  }, [pageCount, page]);

  const resetTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (pageCount > 1) {
      intervalRef.current = setInterval(() => {
        setPage((p) => (p + 1) % pageCount);
      }, ROTATE_MS);
    }
  };

  if (reviews.length === 0) return null;

  // Wrap around the array (rather than slicing) so fewer-than-PAGE_SIZE
  // remaining reviews still fill four slots by continuing from the start.
  const visible = Array.from(
    { length: Math.min(PAGE_SIZE, reviews.length) },
    (_, i) => reviews[(page * PAGE_SIZE + i) % reviews.length],
  );
  const goPrev = () => {
    setPage((p) => (p - 1 + pageCount) % pageCount);
    resetTimer();
  };
  const goNext = () => {
    setPage((p) => (p + 1) % pageCount);
    resetTimer();
  };
  const goTo = (p: number) => {
    setPage(p);
    resetTimer();
  };

  return (
    <section id="reviews" className="border-b border-[var(--ink)]">
      <div className="px-6 md:px-10 pt-6 md:pt-10 pb-6">
        <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-6">
          03 / Opiniones
        </div>
        <div className="border border-[var(--ink)] bg-[var(--paleblue)] p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 md:gap-4">
            <img
              src="/images/google-maps-pin.png"
              alt="Google Maps"
              className="w-10 h-10 md:w-12 md:h-12 object-contain shrink-0"
            />
            <span className="text-6xl md:text-7xl font-bold leading-none">5.0</span>
            <div>
              <div className="flex gap-0.5 text-[var(--coral)]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-5 h-5 md:w-6 md:h-6 fill-current" />
                ))}
              </div>
              <div className="mt-1 text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]">
                {reviews.length > 0
                  ? `${reviews.length} opiniones en Google`
                  : "Opiniones en Google"}
              </div>
            </div>
          </div>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Artchitectours"
            target="_blank"
            rel="noreferrer"
            className="btn-coral btn-coral-hover shrink-0 flex items-center gap-2"
          >
            <img
              src="/images/google-maps-pin.png"
              alt="Google"
              className="w-4 h-4 object-contain shrink-0 bg-white rounded-full p-0.5"
            />
            <span>Ver opiniones en Google</span> <span aria-hidden>→</span>
          </a>
        </div>
      </div>
      <div className="relative overflow-hidden">
        <div
          key={page}
          className="reviews-fade grid grid-cols-1 md:grid-cols-2 border-t border-[var(--ink)]"
        >
          {visible.map((r, i) => (
            <blockquote
              key={page * PAGE_SIZE + i}
              className="p-6 md:p-10 border-b md:border-b-0 border-[var(--ink)] [&:nth-child(-n+2)]:md:border-b [&:nth-child(odd)]:md:border-r flex flex-col justify-between gap-6"
            >
              <p className="text-lg uppercase leading-tight tracking-[0.02em]">"{r.q}"</p>
              <footer className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 flex items-center gap-1.5">
                {r.a.includes("Google") && (
                  <img
                    src="/images/google-maps-pin.png"
                    alt="Google"
                    className="w-3.5 h-3.5 object-contain shrink-0"
                  />
                )}
                <span>{r.a}</span>
              </footer>
            </blockquote>
          ))}
        </div>
        {pageCount > 1 && (
          <>
            <button
              type="button"
              aria-label="Opiniones anteriores"
              onClick={goPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Opiniones siguientes"
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full border border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--coral)] hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-2 py-4 border-t border-[var(--ink)]">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Mostrar página ${i + 1}`}
              onClick={() => goTo(i)}
              className={
                "h-1.5 w-6 rounded-full transition-colors " +
                (i === page ? "bg-[var(--coral)]" : "bg-[var(--ink)]/20")
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
