/**
 * Multi-step forms (client feedback 25/11 #2.14): after "Next" / "Back" the visitor
 * lands at the top of the new step instead of where the previous step ended.
 * The window is the scroll container on desktop and mobile. Smooth unless the
 * visitor asked for reduced motion.
 */

function scrollBehavior(): ScrollBehavior {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  } catch {
    return "smooth";
  }
}

/** Scroll the page to the very top. */
export function scrollPageToTop(): void {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: scrollBehavior() });
}

/**
 * Scroll the page so `el`'s top edge sits `offset` px below the viewport top.
 * Does nothing when the element is already there (or above it within 2 px).
 */
export function scrollElementToTop(el: HTMLElement | null | undefined, offset = 0): void {
  if (typeof window === "undefined") return;
  if (!el) return scrollPageToTop();
  const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - offset));
  if (Math.abs(window.scrollY - top) <= 2) return;
  window.scrollTo({ top, left: 0, behavior: scrollBehavior() });
}

/** Reset a scrollable container (a modal body…) to its top. */
export function scrollContainerToTop(el: HTMLElement | null | undefined): void {
  if (!el) return;
  el.scrollTo({ top: 0, left: 0, behavior: scrollBehavior() });
}
