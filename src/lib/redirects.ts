/**
 * SEO-06: server-side permanent redirects from the old artchitectourstravel.com
 * WordPress URLs to the new trips website, plus URL normalisation. Executed in
 * request middleware (src/start.ts) before routing, so crawlers receive a real
 * single-hop 301 instead of a client-side redirect.
 */
import { LEGACY_GONE, LEGACY_REDIRECTS } from "./redirects.generated";
import { LEGACY_UPLOADS_ORIGIN, TOURS_SITE_URL } from "./site";
import { CLUB_JOIN_HREF } from "./clubPassport";

/** Old / guessable passport registration paths (any language) -> Club membership form. */
const PASSPORT_PATH = /^\/(?:passport|pasaporte|passeport|passaporte)(?:-[a-z0-9-]*)?$/;

export type RedirectDecision = { status: 301; location: string } | { status: 410 } | null;

function normalise(pathname: string): string {
  let p = pathname;
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep raw */
  }
  p = p.toLowerCase().replace(/\/{2,}/g, "/");
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

function resolveTarget(target: string): string {
  return target.startsWith("tours:") ? `${TOURS_SITE_URL}${target.slice("tours:".length)}` : target;
}

/** Region filter of the old catalogue URL -> real region page. */
function regionRedirect(pathname: string, search: string): string | null {
  if (normalise(pathname) !== "/trips" || !search) return null;
  const region = new URLSearchParams(search).get("region");
  if (!region || !/^[a-z0-9-]+$/.test(region)) return null;
  return `/destinations/${region}`;
}

export function resolveLegacyRedirect(pathname: string, search = ""): RedirectDecision {
  // Old media library: trip/region images are hot-linked from
  // artchitectourstravel.com/wp-content/uploads/. Once the domain serves this
  // site, those files must come from wherever the WordPress uploads are kept.
  if (pathname.startsWith("/wp-content/uploads/")) {
    return LEGACY_UPLOADS_ORIGIN
      ? { status: 301, location: `${LEGACY_UPLOADS_ORIGIN}${pathname}${search}` }
      : null;
  }

  const region = regionRedirect(pathname, search);
  if (region) return { status: 301, location: region };

  const key = normalise(pathname);
  if (LEGACY_GONE.has(key)) return { status: 410 };

  // Client 02/12 §1.3: no separate passport page or form — the Passport comes
  // with the Architecture Trips Club membership. /passport, /passport-artchitectours,
  // /pasaporte…, /passeport… all open the Club membership form.
  if (PASSPORT_PATH.test(key)) return { status: 301, location: CLUB_JOIN_HREF };

  const exact = LEGACY_REDIRECTS[key];
  if (exact) return { status: 301, location: resolveTarget(exact) };

  // WordPress attachment pages live under their parent post
  // (/dutch-architecture/some-photo/, /tour/<slug>/<photo>/): send them to the
  // parent's new equivalent instead of a 404.
  const segments = key.split("/").filter(Boolean);
  for (let n = segments.length - 1; n >= 1; n--) {
    const parent = `/${segments.slice(0, n).join("/")}`;
    const target = LEGACY_REDIRECTS[parent];
    if (target) return { status: 301, location: resolveTarget(target) };
  }

  // Trailing-slash / double-slash normalisation for every other path (keeps the query).
  if (pathname.length > 1 && (pathname.endsWith("/") || pathname.includes("//"))) {
    const clean = pathname.replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
    if (clean !== pathname) return { status: 301, location: `${clean}${search}` };
  }
  return null;
}
