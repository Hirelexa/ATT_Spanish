import type { Trip, TripPackage, TripAddon } from "@/components/site/TripCard";
import { latLngToMapPercent } from "@/lib/mapCoordinates";
import { TRIPS } from "@/data/trips";
import { createServerFn } from "@tanstack/react-start";
import { getSiteLang } from "@/lib/i18n";

if (typeof process !== "undefined" && process.env) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

// Trip listing/detail + bookings live in we_travel_service, mounted under /we-travel by main.py.
const WE_TRAVEL_API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : "http://localhost:8000/we-travel/api/v1/public");
// site-stats isn't a "public" sub-route like tours/destinations — it's mounted at
// we_travel_service's /api/v1/site-stats root, so strip the "/public" suffix.
const WE_TRAVEL_API_ROOT_URL = WE_TRAVEL_API_BASE_URL.replace(/\/public$/, "");
// Inquiries/newsletter have no equivalent route in we_travel_service yet, so they still go
// to trip-service, which already implements them.
const TRIP_SERVICE_API_BASE_URL =
  import.meta.env.VITE_TRIP_SERVICE_API_URL ??
  import.meta.env.VITE_TRIP_API_BASE_URL ??
  "http://localhost:8007/api/v1/trip";
// Brevo-clone marketing/CRM service — additive contact capture only, never blocks
// or changes the existing inquiry/newsletter flows above.
const BREVO_API_BASE_URL =
  import.meta.env.VITE_BREVO_API_BASE_URL ?? "http://localhost:8000/brevo/api/v1";

async function syncContactToBrevo(contact: {
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  source: string;
}) {
  try {
    await fetch(`${BREVO_API_BASE_URL}/public/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
  } catch {
    // Best-effort only — never surface Brevo sync failures to the caller.
  }
}

type PublicTourMeta = { label: string; value: string };

export type PublicTourDeparture = {
  tourId: string;
  date: string;
  returnDate?: string | null;
  availableSlots: number;
};

type PublicTourListItem = {
  slug: string;
  title: string;
  city: string;
  country?: string | null;
  continent?: string | null;
  lat?: number | null;
  lng?: number | null;
  heroImage: string;
  gallery: string[];
  meta: PublicTourMeta[];
  relatedSlugs: string[];
  departures: PublicTourDeparture[];
  estimatedNextDate?: string | null;
  bookingCtaLabel?: string | null;
  status?: string | null;
  price?: string | null;
  dates?: string | null;
  month?: string | null;
  departureDate?: string | null;
  returnDate?: string | null;
};

type PublicTourProgramDay = { date: string; title: string; body: string; images?: string[] };

type PublicHotelItem = {
  image?: string | null;
  title: string;
  location?: string | null;
  price?: string | null;
  rating?: string | null;
};

type PublicTransportOption = {
  mode: string;
  departureCity: string;
  price?: string | null;
};

type PublicTourDetail = PublicTourListItem & {
  description: string[];
  sourceUrl?: string | null;
  price?: string | null;
  duration?: string | null;
  dates?: string | null;
  status?: string | null;
  program: PublicTourProgramDay[];
  highlights: string[];
  hotels: PublicHotelItem[];
  transport: PublicTransportOption[];
  bookingConditions: string[];
  cancellation: string[];
  included: string[];
  notIncluded: string[];
  addons: string[];
  packages?: TripPackage[];
  addonsDetailed?: TripAddon[];
  checkoutQuestions?: any[];
  tasks?: any[];
};

type PublicTourListResponse = {
  data: PublicTourListItem[];
  meta: { total: number; page: number | null; limit: number | null };
};

type TripListParams = {
  region?: string;
  status?: string;
  exclude?: string;
  limit?: number;
  source?: string;
  slugs?: string[];
};

export type Destination = {
  slug: string;
  name: string;
  country: string;
  continent: string;
  image: string;
  description: string;
  sourceUrl?: string | null;
};

type DestinationListResponse = {
  data: Destination[];
  meta: { total: number; page: number | null; limit: number | null };
};

async function apiFetch<T>(
  path: string,
  init?: RequestInit,
  baseUrl: string = WE_TRAVEL_API_BASE_URL,
): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? body.error ?? `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function metaValue(meta: PublicTourMeta[] | undefined, label: string): string | undefined {
  if (!meta) return undefined;
  return meta.find((m) => m.label.toLowerCase() === label.toLowerCase())?.value;
}

// Backend derives bookingCtaLabel (crud._booking_cta_label) in English only --
// translate the two known generated values here; explicit WordPress-sourced
// labels (e.g. "Customize & Book") pass through unchanged.
function normalizeBookingCtaLabel(label?: string | null): string | null {
  if (!label) return label ?? null;
  const key = label.trim().toLowerCase();
  if (key === "book this tour") return "Reserva Este Viaje";
  if (key === "book now") return "Reservar Ahora";
  return label;
}

export function normalizeTripStatus(
  rawStatus?: string | null,
  returnOrDepartureDate?: string | null,
): "Open" | "Completed" | "Sold out" {
  const s = (rawStatus || "").trim().toLowerCase();
  if (
    s === "past" ||
    s === "deactive" ||
    s === "deactivated" ||
    s === "inactive" ||
    s === "completed" ||
    s === "archived" ||
    s === "draft" ||
    s === "daft"
  ) {
    return "Completed";
  }
  if (s === "sold out" || s === "cancelled" || s === "closed") {
    return "Sold out";
  }

  // If return or departure date is in the past, treat as Completed
  if (returnOrDepartureDate) {
    try {
      const nowStr = new Date().toISOString().slice(0, 10);
      const targetStr = returnOrDepartureDate.slice(0, 10);
      if (targetStr && nowStr > targetStr) {
        return "Completed";
      }
    } catch {
      // ignore date parse errors
    }
  }

  if (s === "upcoming" || s === "active" || s === "open") {
    return "Open";
  }
  return "Open";
}

export function fixImageUrl(url?: string | null): string {
  if (!url || typeof url !== "string") return url ?? "";
  const origin = WE_TRAVEL_API_ROOT_URL.replace(/\/we-travel\/api\/v1$/, "");
  if (url.startsWith("http://localhost:8000") || url.startsWith("http://127.0.0.1:8000")) {
    return url.replace(/^http:\/\/(localhost|127\.0\.0\.1):8000/, origin);
  }
  if (url.startsWith("/uploads/")) {
    return `${origin}${url}`;
  }
  // Backend-stored uploads can end up saved as plain http:// (e.g. if the reverse proxy
  // in front of production didn't forward X-Forwarded-Proto at upload time). Rewrite any
  // insecure URL pointing at our own API host to the site's actual https origin, so it
  // never triggers mixed-content blocking regardless of what got persisted in the DB.
  try {
    const parsed = new URL(url);
    const originUrl = new URL(origin);
    if (parsed.protocol === "http:" && parsed.hostname === originUrl.hostname) {
      parsed.protocol = originUrl.protocol;
      parsed.port = originUrl.port;
      return parsed.toString();
    }
  } catch {
    // Not a valid absolute URL — leave as-is.
  }
  return url;
}

// The map pin is derived from the trip's destination country (approximate centroid).
// month/dates come straight from the backend (crud._trip_calendar_info), which
// derives them from the trip's real Tour departures — never hardcoded here.
function toTrip(item: PublicTourListItem): Trip {
  const staticMatch = TRIPS.find(
    (t) =>
      t.slug === item.slug ||
      item.slug.startsWith(t.slug) ||
      t.slug.startsWith(item.slug) ||
      item.slug.split("-")[0] === t.slug.split("-")[0],
  );

  return {
    slug: item.slug,
    destination: item.title,
    country: item.country || item.city,
    continent: item.continent ?? undefined,
    image: fixImageUrl(item.heroImage),
    month: item.month ?? "-",
    dates:
      item.dates ??
      (getSiteLang() === "es"
        ? "Fechas bajo petición"
        : getSiteLang() === "fr"
          ? "Dates sur demande"
          : "Dates on request"),
    departureDate: item.departureDate ?? undefined,
    returnDate: item.returnDate ?? undefined,
    price:
      item.price && item.price.toLowerCase() !== "on request"
        ? item.price
        : (metaValue(item.meta, "Price") ??
          staticMatch?.price ??
          (getSiteLang() === "es"
            ? "Bajo petición"
            : getSiteLang() === "fr"
              ? "Sur demande"
              : "On request")),
    status: normalizeTripStatus(
      item.status ?? staticMatch?.status,
      item.returnDate ?? item.departureDate,
    ),
    duration: metaValue(item.meta, "Duration") ?? staticMatch?.duration,
    participants: metaValue(item.meta, "Group size") ?? staticMatch?.participants,
    highlightsTag: metaValue(item.meta, "Category") ?? staticMatch?.highlightsTag,
    program: staticMatch?.program ?? [],
    highlights: staticMatch?.highlights ?? [],
    hotels: staticMatch?.hotels ?? [],
    bookingConditions: staticMatch?.bookingConditions ?? [],
    cancellation: staticMatch?.cancellation ?? [],
    included: staticMatch?.included ?? [],
    notIncluded: staticMatch?.notIncluded ?? [],
    addons: staticMatch?.addons ?? [],
    gallery: item.gallery?.map((g) => fixImageUrl(g)),
    lat: item.lat ?? null,
    lng: item.lng ?? null,
    map: item.lat != null && item.lng != null ? latLngToMapPercent(item.lat, item.lng) : undefined,
    departures: item.departures.map((d) => ({
      tourId: d.tourId,
      date: d.date,
      returnDate: d.returnDate ?? undefined,
      availableSlots: d.availableSlots,
    })),
    estimatedNextDate: item.estimatedNextDate ?? null,
    bookingCtaLabel: normalizeBookingCtaLabel(item.bookingCtaLabel),
  };
}

import { cleanRawMarkup } from "@/lib/sanitizeProgramText";

function toTripDetail(item: PublicTourDetail): Trip {
  const base = toTrip(item);
  const staticMatch = TRIPS.find(
    (t) =>
      t.slug === item.slug ||
      item.slug.startsWith(t.slug) ||
      t.slug.startsWith(item.slug) ||
      item.slug.split("-")[0] === t.slug.split("-")[0],
  );
  return {
    ...base,
    continent: item.continent ?? base.continent,
    dates: item.dates ?? base.dates,
    price:
      item.price && item.price !== "On request"
        ? item.price
        : (metaValue(item.meta, "Price") ?? staticMatch?.price ?? base.price),
    status: normalizeTripStatus(item.status ?? base.status, item.returnDate ?? item.departureDate),
    duration: item.duration ?? metaValue(item.meta, "Duration") ?? staticMatch?.duration,
    intro: item.description?.map(cleanRawMarkup).filter(Boolean).join("\n\n") || staticMatch?.intro,
    program: item.program?.length
      ? item.program.map((p) => ({
          ...p,
          title: cleanRawMarkup(p.title),
          body: cleanRawMarkup(p.body),
          date: cleanRawMarkup(p.date),
          images: p.images?.map((img) => fixImageUrl(img)),
        }))
      : (staticMatch?.program ?? []),
    highlights: item.highlights?.length
      ? item.highlights.map(cleanRawMarkup)
      : (staticMatch?.highlights ?? []),
    hotels: item.hotels?.length
      ? item.hotels.map((h) =>
          typeof h === "object" && h
            ? { ...h, image: h.image ? fixImageUrl(h.image) : h.image }
            : h,
        )
      : (staticMatch?.hotels ?? []),
    // Transport is purely dynamic — no static/mock fallback, unlike the other fields above.
    transport: item.transport ?? [],
    bookingConditions: item.bookingConditions?.length
      ? item.bookingConditions.map(cleanRawMarkup)
      : (staticMatch?.bookingConditions ?? []),
    cancellation: item.cancellation?.length
      ? item.cancellation.map(cleanRawMarkup)
      : (staticMatch?.cancellation ?? []),
    included: item.included?.length
      ? item.included.map(cleanRawMarkup)
      : (staticMatch?.included ?? []),
    notIncluded: item.notIncluded?.length
      ? item.notIncluded.map(cleanRawMarkup)
      : (staticMatch?.notIncluded ?? []),
    addons: item.addons?.length ? item.addons.map(cleanRawMarkup) : (staticMatch?.addons ?? []),
    // Structured — no static/mock fallback, only ever real trip_metadata data.
    packages: item.packages ?? [],
    addonsDetailed: item.addonsDetailed ?? [],
    checkoutQuestions: item.checkoutQuestions,
    tasks: item.tasks,
  };
}

const apiMemoryCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 2000;

async function fetchWithMemoryCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = apiMemoryCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }
  try {
    const data = await fetcher();
    if (data !== undefined && data !== null) {
      apiMemoryCache.set(key, { data, timestamp: Date.now() });
    }
    return data;
  } catch (err) {
    if (cached) return cached.data;
    throw err;
  }
}

async function fetchTripsInternal(params: TripListParams = {}): Promise<Trip[]> {
  const key = `trips_${JSON.stringify(params)}_${getSiteLang()}`;
  return fetchWithMemoryCache(key, async () => {
    const search = new URLSearchParams();
    search.set("limit", params.limit ? String(params.limit) : "2000");
    search.set("site", "trip");
    search.set("lang", getSiteLang());
    if (params.source) search.set("source", params.source);
    if (params.slugs?.length) search.set("slugs", params.slugs.join(","));
    const qs = search.toString();
    const res = await apiFetch<PublicTourListResponse>(`/tours${qs ? `?${qs}` : ""}`);
    const trips = res.data.map((item) => toTrip(item));
    return params.exclude ? trips.filter((t) => t.slug !== params.exclude) : trips;
  });
}

async function fetchTripInternal(slug: string): Promise<Trip | undefined> {
  const key = `trip_${slug}_${getSiteLang()}`;
  return fetchWithMemoryCache(key, async () => {
    const item = await apiFetch<PublicTourDetail>(
      `/tours/${encodeURIComponent(slug)}?site=trip&lang=${getSiteLang()}`,
    );
    return toTripDetail(item);
  });
}

async function fetchDestinationsInternal(): Promise<Destination[]> {
  const key = `destinations_${getSiteLang()}`;
  return fetchWithMemoryCache(key, async () => {
    const res = await apiFetch<DestinationListResponse>(`/destinations?lang=${getSiteLang()}`);
    return res.data.map((d) => ({
      ...d,
      image: fixImageUrl(d.image),
    }));
  });
}

export type SiteStats = {
  countriesVisited: string;
  clientsPerYear: string;
};

export type SiteReview = {
  id: string;
  tripTitle?: string | null;
  month?: string | null;
  year?: number | null;
  content: string;
  // Present only for Google-sourced reviews — manually entered ones never set these.
  authorName?: string | null;
  rating?: number | null;
};

async function fetchReviewsInternal(): Promise<SiteReview[]> {
  try {
    const res = await apiFetch<
      {
        id: string;
        trip_title?: string | null;
        month?: string | null;
        year?: number | null;
        content: string;
        author_name?: string | null;
        rating?: number | null;
      }[]
    >("/site-reviews", undefined, WE_TRAVEL_API_ROOT_URL);
    return res.map((r) => ({
      id: r.id,
      tripTitle: r.trip_title,
      month: r.month,
      year: r.year,
      content: r.content,
      authorName: r.author_name,
      rating: r.rating,
    }));
  } catch {
    return [];
  }
}

// Manually entered from the WeTravel CRM (Website Trips page) — never computed
// from trip/booking counts. Falls back to the site's long-standing marketing
// numbers if the CRM hasn't set a value yet or the request fails.
const SITE_STATS_FALLBACK: SiteStats = { countriesVisited: "50", clientsPerYear: "20,000" };

async function fetchSiteStatsInternal(): Promise<SiteStats> {
  try {
    const res = await apiFetch<{
      countries_visited?: string | null;
      clients_per_year?: string | null;
    }>("/site-stats", undefined, WE_TRAVEL_API_ROOT_URL);
    return {
      countriesVisited: res.countries_visited || SITE_STATS_FALLBACK.countriesVisited,
      clientsPerYear: res.clients_per_year || SITE_STATS_FALLBACK.clientsPerYear,
    };
  } catch {
    return SITE_STATS_FALLBACK;
  }
}

export type CmsSectionItem = {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
};

export type CmsSection = {
  sectionKey: string;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
  imageUrl?: string | null;
  mediaJson?: string | null;
  items: CmsSectionItem[];
};

export type HeroMedia = {
  mode: "image" | "video" | "videos";
  items: string[];
};

export function parseHeroMedia(section: CmsSection | undefined): HeroMedia {
  const fallback: HeroMedia = {
    mode: "image",
    items: section?.imageUrl ? [section.imageUrl] : [],
  };
  if (!section?.mediaJson) return fallback;
  try {
    const raw = JSON.parse(section.mediaJson) as { mode?: string; items?: unknown };
    const mode = raw.mode === "video" || raw.mode === "videos" ? raw.mode : "image";
    const urls = Array.isArray(raw.items)
      ? raw.items
          .filter((u): u is string => typeof u === "string" && u.trim().length > 0)
          .map((u) => fixImageUrl(u) as string)
      : [];
    if (urls.length === 0) return fallback;
    return { mode, items: mode === "videos" ? urls.slice(0, 3) : urls.slice(0, 1) };
  } catch {
    return fallback;
  }
}

export type CmsPage = {
  slug: string;
  title?: string | null;
  sections: CmsSection[];
};

async function fetchCmsPageInternal(slug: string, lang?: string): Promise<CmsPage | undefined> {
  try {
    const query = lang ? `?lang=${encodeURIComponent(lang)}` : "";
    const res = await apiFetch<{
      slug: string;
      title?: string | null;
      sections: {
        section_key: string;
        title?: string | null;
        subtitle?: string | null;
        body?: string | null;
        image_url?: string | null;
        media_json?: string | null;
        items?: {
          id: string;
          title?: string | null;
          subtitle?: string | null;
          body?: string | null;
          image_url?: string | null;
          link_url?: string | null;
        }[];
      }[];
    }>(`/cms/pages/${slug}${query}`, undefined, WE_TRAVEL_API_ROOT_URL);
    return {
      slug: res.slug,
      title: res.title,
      sections: (res.sections || []).map((sec) => ({
        sectionKey: sec.section_key,
        title: sec.title,
        subtitle: sec.subtitle,
        body: sec.body,
        imageUrl: fixImageUrl(sec.image_url),
        mediaJson: sec.media_json ?? null,
        items: (sec.items || []).map((item) => ({
          id: item.id,
          title: item.title,
          subtitle: item.subtitle,
          body: item.body,
          imageUrl: fixImageUrl(item.image_url),
          linkUrl: item.link_url,
        })),
      })),
    };
  } catch {
    // Page not seeded yet, or the CMS is unreachable — caller falls back to hardcoded copy.
    return undefined;
  }
}

export function getCmsSection(
  page: CmsPage | undefined,
  sectionKey: string,
): CmsSection | undefined {
  return page?.sections.find((sec) => sec.sectionKey === sectionKey);
}

export function getCmsSectionItems(
  page: CmsPage | undefined,
  sectionKey: string,
): CmsSectionItem[] {
  return page?.sections.find((sec) => sec.sectionKey === sectionKey)?.items ?? [];
}

export type BankTransferSettings = {
  bankAccountHolder?: string | null;
  bankIban?: string | null;
  bankSwift?: string | null;
  bankName?: string | null;
  // Snake_case aliases some responses use; the checkout page reads either form.
  account_holder?: string | null;
  iban?: string | null;
  swift_bic?: string | null;
  bank_name?: string | null;
};

// Company-wide bank transfer receiving account, shown at checkout -- database-driven
// (we_travel.company_settings), not hardcoded. Returns undefined if unreachable so the
// caller can show an empty/loading state rather than fabricated bank details.
export async function fetchBankTransferSettings(): Promise<BankTransferSettings | undefined> {
  try {
    return await apiFetch<BankTransferSettings>("/settings/bank-transfer");
  } catch {
    return undefined;
  }
}

export type CmsFormField = {
  name: string;
  label: string;
  fieldType: string;
  required: boolean;
  options: string[] | null;
};

export type CmsForm = {
  formKey: string;
  title?: string | null;
  fields: CmsFormField[];
};

async function fetchCmsFormInternal(formKey: string, lang?: string): Promise<CmsForm | undefined> {
  try {
    const query = lang ? `?lang=${encodeURIComponent(lang)}` : "";
    const res = await apiFetch<{
      form_key: string;
      title?: string | null;
      fields: {
        name: string;
        label: string;
        field_type: string;
        required: boolean;
        options?: string[] | null;
      }[];
    }>(`/cms/forms/${formKey}${query}`, undefined, WE_TRAVEL_API_ROOT_URL);
    return {
      formKey: res.form_key,
      title: res.title,
      fields: (res.fields || []).map((f) => ({
        name: f.name,
        label: f.label,
        fieldType: f.field_type,
        required: f.required,
        options: f.options ?? null,
      })),
    };
  } catch {
    return undefined;
  }
}

// A select option can be encoded as "value::Label" when the submitted value
// must differ from the displayed text (e.g. a yes/no select whose value is
// the literal string "true"/"false"); otherwise the same string is both.
export function parseCmsOption(raw: string): { value: string; label: string } {
  const sep = raw.indexOf("::");
  return sep === -1
    ? { value: raw, label: raw }
    : { value: raw.slice(0, sep), label: raw.slice(sep + 2) };
}

export type PublicParticipant = {
  firstName: string;
  lastName: string;
  email?: string;
  passportNumber?: string;
  address?: string;
  phone?: string;
  dob?: string;
  notes?: string;
  vatNumber?: string;
};

export type PublicAddon = {
  name: string;
  quantity: number;
  price?: number;
};

export type BookingPayload = {
  tripSlug: string;
  name: string;
  email: string;
  phone: string;
  travelers: number;
  paymentMethod: "paypal" | "bank";
  paymentToken?: string;
  tourId?: string;
  departureDate?: string;
  participants?: PublicParticipant[];
  addons?: PublicAddon[];
  paymentAmountType?: "full" | "deposit";
  // id of one of Trip.packages, selected on the "Select Package" step.
  packageId?: string;
  discountCode?: string;
  // Site language the booking was made from ("en" | "es" | "fr"); stored on the booking.
  language?: string;
  // Customer's access token (see src/lib/auth.ts) — Trip Registration requires
  // being logged in; the backend rejects this call without it. Stripped out
  // before the rest of the payload is sent as the JSON body, sent instead as
  // an Authorization header.
  authToken?: string;
};

export type BookingResult = {
  id: string;
  status: string;
  message: string;
  clientSecret?: string | null;
  paymentIntentId?: string | null;
  paypalOrderId?: string | null;
};

async function createBookingInternal(payload: BookingPayload): Promise<BookingResult> {
  // This function runs server-side via createServerFn, so authToken must be
  // forwarded explicitly. We keep this for SSR compatibility but the exported
  // createBooking() calls directly from the browser to avoid header stripping.
  const { authToken, ...body } = payload;
  return apiFetch<BookingResult>("/bookings", {
    method: "POST",
    body: JSON.stringify(body),
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
  });
}

async function confirmBookingPaymentInternal(paymentIntentId: string) {
  return apiFetch<{
    status: string;
    paymentStatus: string;
    bookingId: string;
    bookingStatus: string | null;
  }>("/bookings/confirm-payment", { method: "POST", body: JSON.stringify({ paymentIntentId }) });
}

export type InquiryPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  destination?: string;
  groupSize?: number;
  inquiryType: string;
  message: string;
  language: string;
  subscribeNewsletter?: boolean;
};

async function syncBrevoSubscriber(email: string, firstName?: string, lastName?: string) {
  try {
    await apiFetch(
      "/public/subscribe",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          first_name: firstName || undefined,
          last_name: lastName || undefined,
          source: "artchitectours-grid-journey",
        }),
      },
      BREVO_API_BASE_URL,
    );
  } catch (err) {
    console.error("[brevo] subscriber sync failed (non-blocking):", err);
  }
}

async function createInquiryInternal(payload: InquiryPayload) {
  const result = await apiFetch<{ id: string; status: string }>(
    "/inquiries",
    { method: "POST", body: JSON.stringify(payload) },
    TRIP_SERVICE_API_BASE_URL,
  );
  await syncContactToBrevo({
    email: payload.email,
    first_name: payload.firstName,
    last_name: payload.lastName,
    phone: payload.phone,
    source: "Trips Portal Inquiry",
  });
  return result;
}

export type NewsletterPayload = {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  destination: string;
  groupSize: number;
  inquiryType: string;
  message?: string;
  subscribeNewsletter: boolean;
  language: string;
};

async function subscribeNewsletterInternal(payload: NewsletterPayload) {
  let result = { status: "subscribed" };

  // 1. If user checked "Yes, subscribe me", register email in the newsletter list (triggers welcome email)
  if (payload.subscribeNewsletter) {
    try {
      result = await apiFetch<{ status: string }>(
        "/newsletter",
        { method: "POST", body: JSON.stringify({ email: payload.email }) },
        TRIP_SERVICE_API_BASE_URL,
      );
    } catch (err) {
      console.error("[newsletter] subscription call failed:", err);
    }
  }

  // 2. Register as a complete inquiry lead in the backend so it maps to the CRM, lists, etc.
  try {
    await apiFetch(
      "/inquiries",
      {
        method: "POST",
        body: JSON.stringify({
          firstName: payload.firstName,
          lastName: payload.lastName,
          email: payload.email,
          phone: payload.phone || "",
          destination: payload.destination,
          groupSize: payload.groupSize,
          inquiryType: payload.inquiryType,
          message: payload.message || "Newsletter subscription request.",
          language: payload.language,
          subscribeNewsletter: payload.subscribeNewsletter,
        }),
      },
      TRIP_SERVICE_API_BASE_URL,
    );
  } catch (err) {
    console.error("[newsletter] inquiry sync failed:", err);
  }

  // 3. Sync to Brevo-clone database
  await syncContactToBrevo({
    email: payload.email,
    first_name: payload.firstName,
    last_name: payload.lastName,
    phone: payload.phone,
    source: `Trips Portal Newsletter (${payload.destination})`,
  });

  return result;
}

const getTripsServer = createServerFn({ method: "GET" })
  .validator((params: TripListParams) => params)
  .handler(async ({ data }) => {
    return fetchTripsInternal(data);
  });

const getTripServer = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data }) => {
    return fetchTripInternal(data);
  });

const getDestinationsServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchDestinationsInternal();
});

const getSiteStatsServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchSiteStatsInternal();
});

const getReviewsServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchReviewsInternal();
});

const getCmsPageServer = createServerFn({ method: "GET" })
  .validator((params: { slug: string; lang?: string }) => params)
  .handler(async ({ data }) => {
    const lang = data.lang || getSiteLang();
    return fetchCmsPageInternal(data.slug, lang);
  });

const getCmsFormServer = createServerFn({ method: "GET" })
  .validator((params: { formKey: string; lang?: string }) => params)
  .handler(async ({ data }) => {
    const lang = data.lang || getSiteLang();
    return fetchCmsFormInternal(data.formKey, lang);
  });

const createBookingServer = createServerFn({ method: "POST" })
  .validator((payload: BookingPayload) => payload)
  .handler(async ({ data }) => {
    return createBookingInternal(data);
  });

const confirmBookingPaymentServer = createServerFn({ method: "POST" })
  .validator((paymentIntentId: string) => paymentIntentId)
  .handler(async ({ data }) => {
    return confirmBookingPaymentInternal(data);
  });

const createInquiryServer = createServerFn({ method: "POST" })
  .validator((payload: InquiryPayload) => payload)
  .handler(async ({ data }) => {
    return createInquiryInternal(data);
  });

const subscribeNewsletterServer = createServerFn({ method: "POST" })
  .validator((payload: NewsletterPayload) => payload)
  .handler(async ({ data }) => {
    return subscribeNewsletterInternal(data);
  });

const MAP_UPCOMING_SLUGS: readonly string[] = [
  "architecture-trip-to-chicago",
  "architecture-trip-to-helsinki-alvar-aalto",
  "architecture-trip-to-japan-tradition-contemporary-copy",
  "architecture-trip-to-japan-2",
  "architectural-trip-to-brazil",
  "a-journey-through-moroccan-architecture-rabat-casablanca-marrakech",
  "trip-architecture-south-of-france",
  "architecture-trip-to-argentinauruguay",
];

const MAP_COMPLETED_SLUGS: readonly string[] = [
  "architecture-trip-to-dubai-and-abu-dhabi",
  "architecture-trip-andalusia",
  "trip-of-architecture-and-design-milan",
  "venice-art-biennale-architecture-2024",
  "study-trip-to-copenhagen-2023",
  "workshop-for-architectours-in-venice-2023",
  "architecture-trip-to-oslo-norway",
  "architectural-trip-to-seattle-and-vancouver",
  "architecture-trip-to-andalusia-an-architecture-of-the-senses",
  "milan-salone-del-mobile",
  "venice-biennale-architecture-2025",
  "professional-architectural-trip-to-barcelona-uia-congress-special-architectural-tours",
];

const MAP_TRIP_SLUGS: readonly string[] = [...MAP_UPCOMING_SLUGS, ...MAP_COMPLETED_SLUGS];

async function fetchMapTripsInternal(): Promise<Trip[]> {
  const allow = new Set(MAP_TRIP_SLUGS);
  const completed = new Set(MAP_COMPLETED_SLUGS);
  const upcoming = new Set(MAP_UPCOMING_SLUGS);
  let standardTrips: Trip[] = [];
  try {
    const res = await apiFetch<PublicTourListResponse>(
      `/tours?site=trip&source=wordpress_import&limit=2000`,
    );
    standardTrips = res.data
      .filter((item) => allow.has(item.slug))
      .map((item) => {
        const base = toTrip(item);
        const staticMatch = TRIPS.find((t) => t.slug === item.slug);
        if (upcoming.has(item.slug) && staticMatch) {
          return {
            ...base,
            price: staticMatch.price ?? base.price,
            status: (staticMatch.status ?? "Open") as "Open" | "Completed" | "Sold out",
            // Merge departures from static data if API returned none
            departures:
              base.departures && base.departures.length > 0
                ? base.departures
                : (staticMatch.departures ?? []),
          };
        }
        return {
          ...base,
          status: completed.has(item.slug)
            ? ("Completed" as const)
            : normalizeTripStatus(item.status, item.returnDate ?? item.departureDate),
        };
      });

    // Any other published trip with a destination, a real price and a scheduled date --
    // e.g. one created via Admin Portal -> Destination -> Trip -- also gets an "Open"
    // (orange) pin on the map automatically, even if it isn't in the curated
    // MAP_TRIP_SLUGS list above, and even though it was never a WordPress import
    // (the `source=wordpress_import` filter above only ever returns the curated
    // set, so a second, unfiltered fetch is required to find these at all).
    try {
      const allRes = await apiFetch<PublicTourListResponse>(`/tours?site=trip&limit=2000`);
      const extraOpenTrips = allRes.data
        .filter((item) => {
          if (allow.has(item.slug)) return false;
          const hasDestination = !!(item.city || item.country || item.title);
          const hasPrice =
            !!item.price && !/on request|a petici[oó]n|sur demande/i.test(item.price);
          const hasDate =
            (item.departures && item.departures.length > 0) || !!item.departureDate || !!item.dates;
          const hasCoords = item.lat != null && item.lng != null;
          return hasDestination && hasPrice && hasDate && hasCoords;
        })
        .map((item) => ({ ...toTrip(item), status: "Open" as const }));
      standardTrips = [...standardTrips, ...extraOpenTrips];
    } catch {
      // Best effort only — the curated set above still renders.
    }
  } catch {
    standardTrips = TRIPS.filter((t) => allow.has(t.slug)).map((t) => ({
      ...t,
      status: completed.has(t.slug) ? ("Completed" as const) : t.status,
    }));
  }

  const fetchedSlugs = new Set(standardTrips.map((t) => t.slug));
  for (const slug of MAP_UPCOMING_SLUGS) {
    if (!fetchedSlugs.has(slug)) {
      const staticTrip = TRIPS.find((t) => t.slug === slug);
      if (staticTrip) {
        standardTrips.push({
          ...staticTrip,
          status: (staticTrip.status ?? "Open") as "Open" | "Completed" | "Sold out",
        });
      }
    }
  }

  let motTrips: MotTripListItem[] = [];
  let motTripsRawBySlug = new Map<string, MotTripListItem>();
  try {
    motTrips = await fetchMotTrips();
    const raw = await fetchMotTripsRaw().catch(() => []);
    motTripsRawBySlug = new Map(raw.map((r) => [r.slug.toLowerCase(), r]));
  } catch {
    motTrips = [];
  }

  const motList = [...(motTrips || [])];
  const existingSlugs = new Set(motList.map((m) => m.slug.toLowerCase()));

  for (const defMot of DEFAULT_MOT_TRIPS) {
    if (!existingSlugs.has(defMot.slug.toLowerCase())) {
      motList.push(defMot);
    }
  }

  const standardSlugs = new Set(standardTrips.map((t) => t.slug.toLowerCase()));
  const uniqueMotList = motList.filter((m) => {
    const raw = m.slug.toLowerCase();
    const clean = raw.replace(/^(mot-|make-your-own-trip-)/, "");
    return !standardSlugs.has(clean) && !standardSlugs.has(raw);
  });

  const motMapTrips = uniqueMotList.map((m) =>
    motTripToMapTrip(m, motTripsRawBySlug.get(m.slug.toLowerCase())),
  );

  return [...standardTrips, ...motMapTrips];
}

const getMapTripsServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchMapTripsInternal();
});

export async function fetchTrips(params: TripListParams = {}): Promise<Trip[]> {
  return getTripsServer({ data: params });
}

export async function fetchTrip(slug: string): Promise<Trip | undefined> {
  return getTripServer({ data: slug });
}

export async function fetchMapTrips(): Promise<Trip[]> {
  return getMapTripsServer();
}

export async function fetchDestinations(): Promise<Destination[]> {
  return getDestinationsServer();
}

export async function fetchSiteStats(): Promise<SiteStats> {
  return getSiteStatsServer();
}

export async function fetchReviews(): Promise<SiteReview[]> {
  return getReviewsServer();
}

export function getLanguageFromCookie(): string {
  if (typeof document !== "undefined") {
    const match = document.cookie.match(/trips_lang=([^;]+)/);
    return match ? match[1] : "ENG";
  }
  return "ENG";
}

export async function fetchCmsPage(slug: string, lang?: string): Promise<CmsPage | undefined> {
  const resolvedLang = lang || getSiteLang();
  return getCmsPageServer({ data: { slug, lang: resolvedLang } });
}

export async function fetchCmsForm(formKey: string, lang?: string): Promise<CmsForm | undefined> {
  const resolvedLang = lang || getSiteLang();
  return getCmsFormServer({ data: { formKey, lang: resolvedLang } });
}

// Called directly from the browser (bypasses createServerFn) so that the
// Authorization: Bearer <token> header is sent straight to the backend.
// createServerFn proxies through Node which caused the token to not reach
// the we_travel_service's require_customer_login guard reliably.
export async function createBooking(payload: BookingPayload): Promise<BookingResult> {
  const { authToken, ...body } = payload;
  const BOOKING_API_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : "http://localhost:8000/we-travel/api/v1/public";
  const res = await fetch(`${BOOKING_API_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? err.error ?? `Booking failed with status ${res.status}`);
  }
  return res.json() as Promise<BookingResult>;
}

export type PublicDiscountResult = {
  valid: boolean;
  type?: "percent" | "amount";
  value?: number;
  message?: string;
};

export async function validatePublicDiscount(
  code: string,
  tripSlug: string,
): Promise<PublicDiscountResult> {
  const BOOKING_API_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : "http://localhost:8000/we-travel/api/v1/public";
  const res = await fetch(`${BOOKING_API_URL}/bookings/validate-discount`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, tripSlug }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { valid: false, message: err.detail ?? "Could not validate discount code." };
  }
  return res.json() as Promise<PublicDiscountResult>;
}

export async function confirmBookingPayment(paymentIntentId: string) {
  const BOOKING_API_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : "http://localhost:8000/we-travel/api/v1/public";
  const res = await fetch(`${BOOKING_API_URL}/bookings/confirm-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentIntentId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.detail ?? err.error ?? `Payment confirmation failed with status ${res.status}`,
    );
  }
  return res.json();
}

export async function confirmPaypalOrder(orderId: string) {
  const BOOKING_API_URL = import.meta.env.VITE_API_BASE_URL
    ? `${import.meta.env.VITE_API_BASE_URL}/public`
    : "http://localhost:8000/we-travel/api/v1/public";
  const res = await fetch(`${BOOKING_API_URL}/bookings/confirm-payment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      err.detail ?? err.error ?? `Payment confirmation failed with status ${res.status}`,
    );
  }
  return res.json();
}

export async function createInquiry(payload: InquiryPayload) {
  return createInquiryServer({ data: payload });
}

export async function subscribeNewsletter(payload: NewsletterPayload) {
  return subscribeNewsletterServer({ data: payload });
}

// ── Make Your Own Trip (MOT) Integration ──
const MOT_API_URL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/mot/public`
  : "http://localhost:8000/we-travel/api/v1/mot/public";

export interface MotAddon {
  id: string;
  config_id: string;
  title: string;
  description?: string | null;
  image_url?: string | null;
  price: number;
  currency: string;
  pricing_type: "PER_PERSON" | "PER_BOOKING" | "PER_ROOM" | "PER_NIGHT";
  category: string;
  is_default: boolean;
  max_quantity: number;
  is_active: boolean;
}

export interface MotCityNight {
  city: string;
  country?: string | null;
  nights: number;
}

export interface MotPackage {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  deposit_amount?: number | null;
  currency?: string;
  min_pax?: number | null;
  max_pax?: number | null;
}

export interface MotItineraryDay {
  id: string;
  day_number: number;
  title?: string | null;
  body?: string | null;
  image_url?: string | null;
}

export interface MotHighlight {
  id: string;
  sort_order: number;
  title?: string | null;
  description?: string | null;
  image_url?: string | null;
}

export interface MotTripListItem {
  id: string;
  slug: string;
  title: string;
  destination?: string | null;
  status: string;
  currency: string;
  starting_price: number;
  min_days: number;
  hero_image?: string | null;
  gallery?: string[];
}

export interface MotTrip {
  id: string;
  slug: string;
  title: string;
  destination?: string | null;
  country?: string | null;
  summary?: string | null;
  hero_image?: string | null;
  gallery: string[];
  currency: string;
  min_days: number;
  starting_price: number;
  season_months: string[];
  start_weekdays: string[];
  booking_lead_days: number;
  min_pax: number;
  max_pax: number;
  activity_level: string;
  city_nights: MotCityNight[];
  deposit_per_person: number;
  pre_night_price_per_person: number;
  booking_conditions: string[];
  cancellation_terms: string[];
  packages?: MotPackage[];
  duration_flex_days?: number;
  extra_night_land_price_per_person?: number;
  flight_service_fee?: number;
  flight_card_fee_percent?: number;
  addons: MotAddon[];
  itinerary: MotItineraryDay[];
  highlights: MotHighlight[];
}

export interface MotAvailableDates {
  slug: string;
  year: number;
  allowed_months: string[];
  allowed_weekdays: string[];
  min_lead_days: number;
  available_dates: string[];
}

export interface MotQuoteBreakdown {
  currency: string;
  land: number;
  hotels: number;
  flights: number;
  flight_fees: number;
  addons: number;
  pre_night: number;
  duration_adjust: number;
  discount: number;
  deposit: number;
  grand_total: number;
  due_now: number;
  pending_balance: number;
}

export interface MotScheduleRow {
  name: string;
  kind: string;
  due_date?: string | null;
  amount: number;
  currency: string;
}

export interface MotQuoteResponse {
  quote_id: string;
  expires_at: string;
  currency: string;
  breakdown: MotQuoteBreakdown;
  schedule: MotScheduleRow[];
  warnings: string[];
}

export interface MotQuotePayload {
  slug: string;
  start_date: string;
  num_pax: number;
  room_selection?: { single: number; double: number; twin: number };
  wants_pre_night?: boolean;
  pre_night_date?: string;
  selected_addons?: Array<{ addon_id: string; quantity: number }>;
  selected_hotels?: Array<{
    city: string;
    hotel_id?: string;
    name?: string;
    nights: number;
    price_per_night: number;
    image_url?: string;
    stars?: number;
    board?: string;
  }>;
  selected_flight?: {
    offer_id?: string;
    provider?: string;
    total_price: number;
    summary?: string;
  } | null;
  flight_needed?: boolean;
  flight_mode?: "own" | "recommended" | "arrange";
  selected_package_id?: string;
  duration_adjust_nights?: number;
  payment_plan?: "full" | "deposit";
  discount_code?: string;
}

export interface MotCheckoutPayload {
  quote_id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone?: string;
  passengers: Array<{
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    passport_number?: string;
    nationality?: string;
    date_of_birth?: string;
    address?: string;
  }>;
  flight_notes?: string;
  flight_mode?: "own" | "recommended" | "arrange";
  payment_method: "paypal" | "bank";
  authToken?: string;
}

export interface MotScheduleOut {
  id: string;
  sort_order: number;
  name?: string | null;
  kind: string;
  due_date?: string | null;
  amount: number;
  currency: string;
  status: string;
  paid_at?: string | null;
}

export interface MotCheckoutResponse {
  id: string;
  reference?: string | null;
  status: string;
  payment_status: string;
  currency: string;
  grand_total: number;
  due_now: number;
  pending_balance: number;
  client_secret?: string | null;
  payment_intent_id?: string | null;
  paypal_order_id?: string | null;
  schedule: MotScheduleOut[];
}

export interface MotHotelResult {
  hotel_id: string;
  name: string;
  stars?: number;
  rating?: number;
  address?: string;
  image_url?: string;
  room_type?: string;
  price_per_night: number;
  total_price?: number;
  currency?: string;
  cancellation_policy?: string;
}

export interface MotFlightResult {
  offer_id?: string;
  flight_ref?: string;
  search_id?: string;
  provider?: string;
  airline?: string;
  flight_number?: string;
  origin?: string;
  destination?: string;
  departure_time?: string;
  arrival_time?: string;
  return_departure_time?: string | null;
  return_arrival_time?: string | null;
  duration?: string;
  stops?: number;
  cabin_class?: string;
  baggage_included?: string;
  is_fare_families?: boolean;
  ticket_issue_date_limit?: string | null;
  price_per_passenger?: number;
  total_price?: number;
  price?: number;
  currency?: string;
  summary?: string;
  [k: string]: unknown;
}

export interface MotFlightSearchResult {
  flights: MotFlightResult[];
  alternatives: MotFlightResult[];
  message: string | null;
  search_id: string | null;
}

export interface MotAirport {
  iata: string;
  name?: string | null;
  country?: string | null;
  is_city?: boolean;
  is_train_or_bus?: boolean;
}

export interface MotFlightLeg {
  origin: string;
  destination: string;
  departure_date: string;
}

export interface MotFlightPaxInput {
  adults: number;
  children?: number;
  youths?: number;
  infants?: number;
  adult_residents?: number;
  child_residents?: number;
  youth_residents?: number;
  infant_residents?: number;
}

export const DEFAULT_MOT_TRIPS: MotTripListItem[] = [
  {
    id: "mot-southern-france",
    slug: "southern-france",
    title: "Sur de Francia — de Marsella a Firminy",
    destination: "Marsella, Firminy y Ronchamp",
    status: "active",
    currency: "EUR",
    starting_price: 1490,
    min_days: 4,
    hero_image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "mot-lyon-and-basel",
    slug: "lyon-and-basel",
    title: "Lyon y Basilea — Le Corbusier y el Rin",
    destination: "Lyon, La Tourette y Basilea",
    status: "active",
    currency: "EUR",
    starting_price: 1850,
    min_days: 5,
    hero_image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
  },
];

export const DEFAULT_MOT_TRIP_DETAILS: Record<string, MotTrip> = {
  "southern-france": {
    id: "mot-southern-france",
    slug: "southern-france",
    title: "Sur de Francia — de Marsella a Firminy",
    destination: "Marsella, Firminy y Ronchamp",
    country: "Francia",
    summary:
      "Descubre obras maestras icónicas de Le Corbusier y maestros modernos franceses a lo largo de la costa mediterránea por Provenza y Firminy.",
    hero_image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80",
    ],
    currency: "EUR",
    min_days: 4,
    starting_price: 1490,
    season_months: ["May", "Jun", "Jul", "Aug", "Sep", "Oct"],
    start_weekdays: ["Mon", "Thu"],
    booking_lead_days: 14,
    min_pax: 2,
    max_pax: 16,
    activity_level: "Moderado",
    city_nights: [
      { city: "Marsella", nights: 2 },
      { city: "Firminy", nights: 2 },
    ],
    deposit_per_person: 300,
    pre_night_price_per_person: 150,
    booking_conditions: ["Cancelación flexible hasta 30 días antes de la salida."],
    cancellation_terms: ["Reembolso completo menos depósito hasta 30 días antes del inicio."],
    packages: [
      {
        id: "pkg-std",
        name: "Paquete Estándar",
        description: "Hoteles de 4 estrellas y visitas arquitectónicas guiadas",
        price: 1490,
      },
    ],
    addons: [],
    itinerary: [
      {
        id: "day-1",
        day_number: 1,
        title: "Llegada a Marsella y Unité d'Habitation",
        body: "Check-in en el hotel y visita a la famosa Cité Radieuse de Le Corbusier.",
      },
      {
        id: "day-2",
        day_number: 2,
        title: "Arquitectura de Marsella y MuCEM",
        body: "Visita guiada al MuCEM y a las intervenciones arquitectónicas del puerto viejo.",
      },
      {
        id: "day-3",
        day_number: 3,
        title: "Viaje a Firminy y Complejo Le Corbusier",
        body: "Descubre el mayor conjunto arquitectónico de Le Corbusier en Europa.",
      },
      {
        id: "day-4",
        day_number: 4,
        title: "Excursión a la Capilla de Ronchamp y Salida",
        body: "Visita a Notre Dame du Haut en Ronchamp antes del traslado de salida.",
      },
    ],
    highlights: [
      {
        id: "h-1",
        sort_order: 1,
        title: "Unité d'Habitation Marsella",
        description: "La pionera ciudad vertical de vivienda moderna de Le Corbusier.",
      },
      {
        id: "h-2",
        sort_order: 2,
        title: "Complejo Firminy-Vert",
        description:
          "El mayor sitio urbano de Le Corbusier en Europa incluyendo la Iglesia de San Pedro.",
      },
    ],
  },
  "lyon-and-basel": {
    id: "mot-lyon-and-basel",
    slug: "lyon-and-basel",
    title: "Lyon y Basilea — Le Corbusier y el Rin",
    destination: "Lyon, La Tourette y Basilea",
    country: "Francia / Suiza",
    summary:
      "Explora el Convento de Sainte Marie de La Tourette, el Vitra Design Campus en Weil am Rhein y joyas de la arquitectura contemporánea de Basilea.",
    hero_image:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80",
    ],
    currency: "EUR",
    min_days: 5,
    starting_price: 1850,
    season_months: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"],
    start_weekdays: ["Mon", "Wed"],
    booking_lead_days: 14,
    min_pax: 2,
    max_pax: 16,
    activity_level: "Moderado",
    city_nights: [
      { city: "Lyon", nights: 2 },
      { city: "Basilea", nights: 3 },
    ],
    deposit_per_person: 350,
    pre_night_price_per_person: 180,
    booking_conditions: ["Cancelación flexible hasta 30 días antes de la salida."],
    cancellation_terms: ["Reembolso completo menos depósito hasta 30 días antes del inicio."],
    packages: [
      {
        id: "pkg-std",
        name: "Paquete Estándar",
        description: "Hoteles de 4 estrellas, entrada al Vitra Campus y visitas guiadas",
        price: 1850,
      },
    ],
    addons: [],
    itinerary: [
      {
        id: "day-1",
        day_number: 1,
        title: "Llegada a Lyon y Casco Antiguo",
        body: "Check-in en el hotel de Lyon y paseo de orientación.",
      },
      {
        id: "day-2",
        day_number: 2,
        title: "Convento Sainte Marie de La Tourette",
        body: "Excursión de día completo al monasterio obra maestra de Le Corbusier en Éveux.",
      },
      {
        id: "day-3",
        day_number: 3,
        title: "Traslado a Basilea y Paseo por el Rin",
        body: "Viaje escénico en tren cruzando la frontera hacia Basilea, Suiza.",
      },
      {
        id: "day-4",
        day_number: 4,
        title: "Vitra Design Campus y Weil am Rhein",
        body: "Explora edificios de Frank Gehry, Zaha Hadid, Herzog & de Meuron y Tadao Ando.",
      },
      {
        id: "day-5",
        day_number: 5,
        title: "Arquitectura Contemporánea de Basilea y Salida",
        body: "Visita a la Fondation Beyeler y al Kunstmuseum Basel antes de la salida.",
      },
    ],
    highlights: [
      {
        id: "h-1",
        sort_order: 1,
        title: "Convento de La Tourette",
        description: "El monasterio brutalista dominico de Le Corbusier.",
      },
      {
        id: "h-2",
        sort_order: 2,
        title: "Vitra Campus",
        description:
          "Parque arquitectónico de nivel mundial con arquitectos de renombre internacional.",
      },
    ],
  },
};

// Approximate map coordinates for the canonical Make-Your-Own-Trip routes, so
// they always get a pin on the homepage world map even when the text-based
// coordinate lookup below can't place them (e.g. "lyon-and-basel").
const MOT_MAP_COORDS: Record<
  string,
  { lat: number; lng: number; country: string; continent: string }
> = {
  "southern-france": { lat: 43.2965, lng: 5.3698, country: "France", continent: "Europe" }, // Marseille
  "lyon-and-basel": { lat: 45.764, lng: 4.8357, country: "France", continent: "Europe" }, // Lyon
};

// Known destination coordinates so a newly admin-created Make Your Own Trip still
// gets plotted on the world map from its destination/title text, without needing
// the backend to store lat/lng for MOT trips.
const MOT_KNOWN_DESTINATION_COORDS: Record<
  string,
  { lat: number; lng: number; country?: string; continent?: string }
> = {
  "los angeles": { lat: 34.0522, lng: -118.2437, country: "USA", continent: "North America" },
  california: { lat: 36.7783, lng: -119.4179, country: "USA", continent: "North America" },
  "san francisco": { lat: 37.7749, lng: -122.4194, country: "USA", continent: "North America" },
  seattle: { lat: 47.6062, lng: -122.3321, country: "USA", continent: "North America" },
  vancouver: { lat: 49.2827, lng: -123.1207, country: "Canada", continent: "North America" },
  chicago: { lat: 41.8781, lng: -87.6298, country: "USA", continent: "North America" },
  "new york": { lat: 40.7128, lng: -74.006, country: "USA", continent: "North America" },
  miami: { lat: 25.7617, lng: -80.1918, country: "USA", continent: "North America" },
  boston: { lat: 42.3601, lng: -71.0589, country: "USA", continent: "North America" },
  "mexico city": { lat: 19.4326, lng: -99.1332, country: "Mexico", continent: "North America" },
  brazil: { lat: -15.7975, lng: -47.8919, country: "Brazil", continent: "South America" },
  brasil: { lat: -15.7975, lng: -47.8919, country: "Brazil", continent: "South America" },
  india: { lat: 20.5937, lng: 78.9629, country: "India", continent: "Asia" },
  mumbai: { lat: 19.076, lng: 72.8777, country: "India", continent: "Asia" },
  delhi: { lat: 28.6139, lng: 77.209, country: "India", continent: "Asia" },
  jaipur: { lat: 26.9124, lng: 75.7873, country: "India", continent: "Asia" },
  "buenos aires": {
    lat: -34.6037,
    lng: -58.3816,
    country: "Argentina",
    continent: "South America",
  },
  montevideo: { lat: -34.9011, lng: -56.1645, country: "Uruguay", continent: "South America" },
  "rio de janeiro": { lat: -22.9068, lng: -43.1729, country: "Brazil", continent: "South America" },
  "sao paulo": { lat: -23.5505, lng: -46.6333, country: "Brazil", continent: "South America" },
  helsinki: { lat: 60.1699, lng: 24.9384, country: "Finland", continent: "Europe" },
  marseille: { lat: 43.2965, lng: 5.3698, country: "France", continent: "Europe" },
  firminy: { lat: 45.3985, lng: 4.2919, country: "France", continent: "Europe" },
  lyon: { lat: 45.764, lng: 4.8357, country: "France", continent: "Europe" },
  basel: { lat: 47.5596, lng: 7.5886, country: "Switzerland", continent: "Europe" },
  nice: { lat: 43.7102, lng: 7.262, country: "France", continent: "Europe" },
  paris: { lat: 48.8566, lng: 2.3522, country: "France", continent: "Europe" },
  barcelona: { lat: 41.3851, lng: 2.1734, country: "Spain", continent: "Europe" },
  madrid: { lat: 40.4168, lng: -3.7038, country: "Spain", continent: "Europe" },
  seville: { lat: 37.3891, lng: -5.9845, country: "Spain", continent: "Europe" },
  porto: { lat: 41.1579, lng: -8.6291, country: "Portugal", continent: "Europe" },
  lisbon: { lat: 38.7223, lng: -9.1393, country: "Portugal", continent: "Europe" },
  london: { lat: 51.5074, lng: -0.1278, country: "United Kingdom", continent: "Europe" },
  rome: { lat: 41.9028, lng: 12.4964, country: "Italy", continent: "Europe" },
  milan: { lat: 45.4642, lng: 9.19, country: "Italy", continent: "Europe" },
  venice: { lat: 45.4408, lng: 12.3155, country: "Italy", continent: "Europe" },
  berlin: { lat: 52.52, lng: 13.405, country: "Germany", continent: "Europe" },
  amsterdam: { lat: 52.3676, lng: 4.9041, country: "Netherlands", continent: "Europe" },
  rotterdam: { lat: 51.9244, lng: 4.4777, country: "Netherlands", continent: "Europe" },
  vienna: { lat: 48.2082, lng: 16.3738, country: "Austria", continent: "Europe" },
  copenhagen: { lat: 55.6761, lng: 12.5683, country: "Denmark", continent: "Europe" },
  oslo: { lat: 59.9139, lng: 10.7522, country: "Norway", continent: "Europe" },
  stockholm: { lat: 59.3293, lng: 18.0686, country: "Sweden", continent: "Europe" },
  zurich: { lat: 47.3769, lng: 8.5417, country: "Switzerland", continent: "Europe" },
  athens: { lat: 37.9838, lng: 23.7275, country: "Greece", continent: "Europe" },
  istanbul: { lat: 41.0082, lng: 28.9784, country: "Turkey", continent: "Europe" },
  marrakech: { lat: 31.6295, lng: -7.9811, country: "Morocco", continent: "Africa" },
  casablanca: { lat: 33.5731, lng: -7.5898, country: "Morocco", continent: "Africa" },
  dubai: { lat: 25.2048, lng: 55.2708, country: "UAE", continent: "Asia" },
  doha: { lat: 25.2854, lng: 51.531, country: "Qatar", continent: "Asia" },
  "abu dhabi": { lat: 24.4539, lng: 54.3773, country: "UAE", continent: "Asia" },
  tokyo: { lat: 35.6762, lng: 139.6503, country: "Japan", continent: "Asia" },
  kyoto: { lat: 35.0116, lng: 135.7681, country: "Japan", continent: "Asia" },
  osaka: { lat: 34.6937, lng: 135.5023, country: "Japan", continent: "Asia" },
  beijing: { lat: 39.9042, lng: 116.4074, country: "China", continent: "Asia" },
  shanghai: { lat: 31.2304, lng: 121.4737, country: "China", continent: "Asia" },
  "hong kong": { lat: 22.3193, lng: 114.1694, country: "Hong Kong", continent: "Asia" },
  singapore: { lat: 1.3521, lng: 103.8198, country: "Singapore", continent: "Asia" },
  sydney: { lat: -33.8688, lng: 151.2093, country: "Australia", continent: "Oceania" },
  melbourne: { lat: -37.8136, lng: 144.9631, country: "Australia", continent: "Oceania" },
  // Broader country-level fallbacks, Spanish spellings. These only help when the
  // English textSource fetch (below) is unavailable and matching falls back to
  // the already-translated `mot` fields directly.
  francia: { lat: 43.7102, lng: 7.262, country: "France", continent: "Europe" },
  españa: { lat: 40.4168, lng: -3.7038, country: "Spain", continent: "Europe" },
  italia: { lat: 41.9028, lng: 12.4964, country: "Italy", continent: "Europe" },
  alemania: { lat: 52.52, lng: 13.405, country: "Germany", continent: "Europe" },
  portugal: { lat: 38.7223, lng: -9.1393, country: "Portugal", continent: "Europe" },
  dinamarca: { lat: 55.6761, lng: 12.5683, country: "Denmark", continent: "Europe" },
  noruega: { lat: 59.9139, lng: 10.7522, country: "Norway", continent: "Europe" },
  grecia: { lat: 37.9838, lng: 23.7275, country: "Greece", continent: "Europe" },
  turquía: { lat: 41.0082, lng: 28.9784, country: "Turkey", continent: "Europe" },
  marruecos: { lat: 31.6295, lng: -7.9811, country: "Morocco", continent: "Africa" },
  japón: { lat: 35.6762, lng: 139.6503, country: "Japan", continent: "Asia" },
  china: { lat: 39.9042, lng: 116.4074, country: "China", continent: "Asia" },
  finlandia: { lat: 60.1699, lng: 24.9384, country: "Finland", continent: "Europe" },
  // Same fallbacks, English spellings -- this is the set that actually matches,
  // since resolveMotCoords is always given the untranslated (English) title/
  // destination as its primary textSource. Mirrors KNOWN_DESTINATION_COORDS
  // above (used for regular, non-MOT trips).
  finland: { lat: 60.1699, lng: 24.9384, country: "Finland", continent: "Europe" },
  aalto: { lat: 60.1699, lng: 24.9384, country: "Finland", continent: "Europe" },
  france: { lat: 43.7102, lng: 7.262, country: "France", continent: "Europe" },
  "south of france": { lat: 43.7102, lng: 7.262, country: "France", continent: "Europe" },
  spain: { lat: 40.4168, lng: -3.7038, country: "Spain", continent: "Europe" },
  andalusia: { lat: 37.3891, lng: -5.9845, country: "Spain", continent: "Europe" },
  italy: { lat: 41.9028, lng: 12.4964, country: "Italy", continent: "Europe" },
  germany: { lat: 52.52, lng: 13.405, country: "Germany", continent: "Europe" },
  denmark: { lat: 55.6761, lng: 12.5683, country: "Denmark", continent: "Europe" },
  norway: { lat: 59.9139, lng: 10.7522, country: "Norway", continent: "Europe" },
  greece: { lat: 37.9838, lng: 23.7275, country: "Greece", continent: "Europe" },
  turkey: { lat: 41.0082, lng: 28.9784, country: "Turkey", continent: "Europe" },
  morocco: { lat: 31.6295, lng: -7.9811, country: "Morocco", continent: "Africa" },
  rabat: { lat: 34.0209, lng: -6.8416, country: "Morocco", continent: "Africa" },
  qatar: { lat: 25.2854, lng: 51.531, country: "Qatar", continent: "Asia" },
  emirates: { lat: 25.2048, lng: 55.2708, country: "UAE", continent: "Asia" },
  japan: { lat: 35.6762, lng: 139.6503, country: "Japan", continent: "Asia" },
  shenzhen: { lat: 22.5431, lng: 114.0579, country: "China", continent: "Asia" },
};

// Resolves a pin position for any Make Your Own Trip -- the two canonical routes
// (Southern France / Lyon & Basel) use exact coordinates, everything else (including
// trips created later from the Admin Portal) is matched from its destination/title
// text against MOT_KNOWN_DESTINATION_COORDS so it still gets plotted automatically.
function resolveMotCoords(
  mot: MotTripListItem,
  // Untranslated (English) title/destination for the same trip, when available --
  // MOT_KNOWN_DESTINATION_COORDS keys are English/Spanish city+country names, but
  // once /mot/public/trips is fetched with ?lang=es the title/destination fields
  // come back translated ("España"), so English-only trip text (e.g. "Japan")
  // would otherwise never match. Falls back to `mot` itself when omitted.
  textSource?: { title?: string | null; destination?: string | null },
): {
  lat: number | null;
  lng: number | null;
  country?: string;
  continent?: string;
} {
  const cleanSlug = mot.slug
    .toLowerCase()
    .replace(/^(mot-|make-your-own-trip-|make-your-own-trip\/)/, "");
  const forced = MOT_MAP_COORDS[normalizeMotSlug(cleanSlug)] ?? MOT_MAP_COORDS[cleanSlug];
  if (forced) return forced;
  const src = textSource ?? mot;
  const text = `${src.title || ""} ${src.destination || ""} ${mot.slug || ""}`.toLowerCase();
  const sorted = Object.entries(MOT_KNOWN_DESTINATION_COORDS).sort(
    (a, b) => b[0].length - a[0].length,
  );
  for (const [key, coords] of sorted) {
    if (text.includes(key)) return coords;
  }
  return { lat: null, lng: null };
}

export function motTripToMapTrip(
  mot: MotTripListItem,
  textSource?: { title?: string | null; destination?: string | null },
): Trip {
  const destination = mot.destination || mot.title || "Viaje de arquitectura a medida";
  const coords = resolveMotCoords(mot, textSource);
  return {
    slug:
      mot.slug.startsWith("make-your-own-trip") || mot.slug.startsWith("mot")
        ? mot.slug
        : `mot-${mot.slug}`,
    destination: mot.title || destination,
    country: coords.country || mot.destination || "Internacional",
    continent: coords.continent,
    image:
      mot.hero_image ||
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80",
    month: "Fechas flexibles",
    dates: "Elija sus fechas",
    price: mot.starting_price ? `Desde €${Math.round(mot.starting_price)}` : "Bajo petición",
    status: "Open",
    duration: `${mot.min_days || 3}+ días`,
    lat: coords.lat,
    lng: coords.lng,
    map:
      coords.lat != null && coords.lng != null
        ? latLngToMapPercent(coords.lat, coords.lng)
        : undefined,
    departures: [],
    // Green "customize" pin on the world map, routes to the MYO booking page.
    mapCategoryOverride: "customize",
  };
}

async function motFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${MOT_API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const detail = Array.isArray(body?.detail)
      ? body.detail.map((d: { msg?: string }) => d?.msg ?? "").join("; ")
      : body?.detail;
    throw new Error(detail || body?.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function normalizeMotSlug(slug: string): string {
  if (!slug) return "";
  const s = slug
    .toLowerCase()
    .replace(/^(mot-|make-your-own-trip-|make-your-own-trip\/)/, "")
    .trim();
  if (
    s === "sur-de-francia" ||
    s === "sud-de-la-france" ||
    s === "trip-architecture-south-of-france" ||
    s === "southern-france"
  ) {
    return "southern-france";
  }
  if (
    s === "lyon-y-basilea" ||
    s === "lyon-et-bale" ||
    s === "lyon-et-bâle" ||
    s === "lyon-and-basel"
  ) {
    return "lyon-and-basel";
  }
  return s;
}

const MOT_MONTH_MAP: Record<string, number> = {
  jan: 0,
  january: 0,
  ene: 0,
  enero: 0,
  janv: 0,
  janvier: 0,
  feb: 1,
  february: 1,
  febr: 1,
  febrero: 1,
  fevr: 1,
  fevrier: 1,
  mar: 2,
  march: 2,
  marzo: 2,
  mars: 2,
  apr: 3,
  april: 3,
  abr: 3,
  abril: 3,
  avr: 3,
  avril: 3,
  may: 4,
  mayo: 4,
  mai: 4,
  jun: 5,
  june: 5,
  junio: 5,
  juin: 5,
  jul: 6,
  july: 6,
  julio: 6,
  juil: 6,
  juillet: 6,
  aug: 7,
  august: 7,
  ago: 7,
  agosto: 7,
  aout: 7,
  sep: 8,
  september: 8,
  septiembre: 8,
  sept: 8,
  septembre: 8,
  oct: 9,
  october: 9,
  octubre: 9,
  octobre: 9,
  nov: 10,
  november: 10,
  noviembre: 10,
  novembre: 10,
  dec: 11,
  december: 11,
  dic: 11,
  diciembre: 11,
  decembre: 11,
};

const MOT_WEEKDAY_MAP: Record<string, number> = {
  sun: 0,
  sunday: 0,
  dom: 0,
  domingo: 0,
  dim: 0,
  dimanche: 0,
  mon: 1,
  monday: 1,
  lun: 1,
  lunes: 1,
  lundi: 1,
  tue: 2,
  tuesday: 2,
  mar: 2,
  martes: 2,
  mardi: 2,
  wed: 3,
  wednesday: 3,
  mie: 3,
  miercoles: 3,
  mer: 3,
  mercredi: 3,
  thu: 4,
  thursday: 4,
  jue: 4,
  jueves: 4,
  jeu: 4,
  jeudi: 4,
  fri: 5,
  friday: 5,
  vie: 5,
  viernes: 5,
  ven: 5,
  vendredi: 5,
  sat: 6,
  saturday: 6,
  sab: 6,
  sabado: 6,
  sam: 6,
  samedi: 6,
};

export function computeAvailableDatesForTrip(trip: MotTrip, targetYear?: number): string[] {
  const allowedMonthNums = new Set<number>();
  for (const m of trip.season_months || []) {
    const key = m.toLowerCase().slice(0, 3);
    if (MOT_MONTH_MAP[key] !== undefined) {
      allowedMonthNums.add(MOT_MONTH_MAP[key]);
    }
  }
  if (allowedMonthNums.size === 0) {
    for (let i = 0; i < 12; i++) allowedMonthNums.add(i);
  }

  const allowedWeekdayNums = new Set<number>();
  for (const w of trip.start_weekdays || []) {
    const key = w.toLowerCase().slice(0, 3);
    if (MOT_WEEKDAY_MAP[key] !== undefined) {
      allowedWeekdayNums.add(MOT_WEEKDAY_MAP[key]);
    }
  }
  if (allowedWeekdayNums.size === 0) {
    allowedWeekdayNums.add(1);
    allowedWeekdayNums.add(4);
  }

  const leadDays = trip.booking_lead_days ?? 14;
  const now = new Date();
  const earliestDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + leadDays);

  const currentYear = now.getFullYear();
  const years = targetYear ? [targetYear] : [currentYear, currentYear + 1];

  const results: string[] = [];
  for (const y of years) {
    for (let m = 0; m < 12; m++) {
      if (!allowedMonthNums.has(m)) continue;
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const testDate = new Date(y, m, d);
        if (testDate < earliestDate) continue;
        if (allowedWeekdayNums.has(testDate.getDay())) {
          const mStr = String(m + 1).padStart(2, "0");
          const dStr = String(d).padStart(2, "0");
          results.push(`${y}-${mStr}-${dStr}`);
        }
      }
    }
  }
  return results;
}

async function fetchMotTripsInternal(lang?: string): Promise<MotTripListItem[]> {
  // Live catalogue of Make Your Own Trips from the admin portal (mot_service.list_public_trips,
  // PUBLISHED only). Falls back to the two built-in defaults if the backend is unreachable so
  // the MOT page/map never go empty.
  try {
    const list = await apiFetch<MotTripListItem[]>(
      `/mot/public/trips${lang ? `?lang=${lang}` : ""}`,
      undefined,
      WE_TRAVEL_API_ROOT_URL,
    );
    if (Array.isArray(list) && list.length > 0) {
      return list.map((t) => ({
        ...t,
        hero_image: t.hero_image ? fixImageUrl(t.hero_image) : t.hero_image,
        gallery: (t.gallery ?? []).map((u) => fixImageUrl(u)),
      }));
    }
  } catch (error) {
    console.warn("[fetchMotTripsInternal] falling back to defaults:", error);
  }
  return DEFAULT_MOT_TRIPS;
}

const getMotTripsServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchMotTripsInternal(getSiteLang());
});

// Untranslated (English) MOT list, used only to resolve map-pin coordinates --
// MOT_KNOWN_DESTINATION_COORDS below is keyed in English, and the public/translated
// endpoint returns title/destination already translated ("España", "Marruecos"),
// which never matches those keys. See resolveTripCoords()'s identical textSource
// pattern for regular (non-MOT) trips.
const getMotTripsRawServer = createServerFn({ method: "GET" }).handler(async () => {
  return fetchMotTripsInternal();
});

export async function fetchMotTrips(): Promise<MotTripListItem[]> {
  return getMotTripsServer();
}

async function fetchMotTripsRaw(): Promise<MotTripListItem[]> {
  return getMotTripsRawServer();
}

export async function fetchMotTripDetail(slug: string): Promise<MotTrip | undefined> {
  if (!slug) return undefined;
  const normalizedSlug = normalizeMotSlug(slug);
  const cleanSlug = slug.replace(/^mot-/, "");
  const lang = getSiteLang();
  try {
    const t = await apiFetch<MotTrip>(
      `/mot/public/trips/${encodeURIComponent(normalizedSlug)}?lang=${lang}`,
      undefined,
      WE_TRAVEL_API_ROOT_URL,
    )
      .catch(() =>
        apiFetch<MotTrip>(
          `/mot/public/trips/${encodeURIComponent(cleanSlug)}?lang=${lang}`,
          undefined,
          WE_TRAVEL_API_ROOT_URL,
        ),
      )
      .catch(() =>
        apiFetch<MotTrip>(
          `/mot/public/trips/${encodeURIComponent(slug)}?lang=${lang}`,
          undefined,
          WE_TRAVEL_API_ROOT_URL,
        ),
      );
    if (t) {
      return {
        ...t,
        hero_image: t.hero_image ? fixImageUrl(t.hero_image) : t.hero_image,
        gallery: (t.gallery ?? []).map((u) => fixImageUrl(u)),
        itinerary: (t.itinerary ?? []).map((d) => ({
          ...d,
          image_url: d.image_url ? fixImageUrl(d.image_url) : d.image_url,
        })),
        highlights: (t.highlights ?? []).map((h) => ({
          ...h,
          image_url: h.image_url ? fixImageUrl(h.image_url) : h.image_url,
        })),
        addons: (t.addons ?? []).map((a) => ({
          ...a,
          image_url: a.image_url ? fixImageUrl(a.image_url) : a.image_url,
        })),
      };
    }
  } catch (error) {
    console.warn(`[fetchMotTripDetail] no MOT trip "${slug}":`, error);
  }
  return (
    DEFAULT_MOT_TRIP_DETAILS[normalizedSlug] ??
    DEFAULT_MOT_TRIP_DETAILS[cleanSlug] ??
    DEFAULT_MOT_TRIP_DETAILS[slug]
  );
}

export const fetchMotTrip = fetchMotTripDetail;

// ── MOT booking calls go through server functions ──────────────────────────
// These run server-side (SSR proxy), so the request to the backend is made from
// Node, never the browser. The production backend's CORS allow-list only covers
// a subset of origins (e.g. localhost:8080 / the English deploy), so the old
// browser-direct `motFetch` calls failed CORS from the ES/FR frontends
// ("No 'Access-Control-Allow-Origin' header ... preflight"). Proxying removes
// the browser from the request path entirely. `motFetch` itself is unchanged
// and is fine server-side (no CORS server-to-server).

async function fetchMotAvailableDatesInternal(
  slug: string,
  year?: number,
): Promise<MotAvailableDates> {
  return motFetch<MotAvailableDates>(
    `/trips/${encodeURIComponent(slug)}/available-dates${year ? `?year=${year}` : ""}`,
  );
}
const getMotAvailableDatesServer = createServerFn({ method: "GET" })
  .validator((p: { slug: string; year?: number }) => p)
  .handler(async ({ data }) => fetchMotAvailableDatesInternal(data.slug, data.year));
export async function fetchMotAvailableDates(
  slug: string,
  year?: number,
): Promise<MotAvailableDates> {
  return getMotAvailableDatesServer({ data: { slug, year } });
}

type MotHotelSearchPayload = {
  slug: string;
  city: string;
  checkin: string;
  checkout: string;
  guests: number;
  rooms: number;
};
async function searchMotHotelsInternal(payload: MotHotelSearchPayload): Promise<MotHotelResult[]> {
  const r = await motFetch<{ hotels: MotHotelResult[] }>("/hotels/search", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return r.hotels || [];
}
const searchMotHotelsServer = createServerFn({ method: "POST" })
  .validator((p: MotHotelSearchPayload) => p)
  .handler(async ({ data }) => searchMotHotelsInternal(data));
export async function searchMotHotels(payload: MotHotelSearchPayload): Promise<MotHotelResult[]> {
  return searchMotHotelsServer({ data: payload });
}

type MotFlightSearchPayload = {
  legs: MotFlightLeg[];
  pax: MotFlightPaxInput;
  return_date?: string;
  one_way?: boolean;
  direct_only?: boolean;
  low_cost?: boolean;
  multi_destination?: boolean;
};
async function searchMotFlightsInternal(
  payload: MotFlightSearchPayload,
): Promise<MotFlightSearchResult> {
  const r = await motFetch<MotFlightSearchResult>("/flights/search", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return {
    flights: r.flights || [],
    alternatives: r.alternatives || [],
    message: r.message ?? null,
    search_id: r.search_id ?? null,
  };
}
const searchMotFlightsServer = createServerFn({ method: "POST" })
  .validator((p: MotFlightSearchPayload) => p)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  .handler(async ({ data }): Promise<any> => searchMotFlightsInternal(data));
export async function searchMotFlights(
  payload: MotFlightSearchPayload,
): Promise<MotFlightSearchResult> {
  // MotFlightResult's `[k: string]: unknown` index signature defeats createServerFn's
  // serialisable-return inference, so the server fn is typed loosely and re-cast here.
  return (await searchMotFlightsServer({ data: payload })) as MotFlightSearchResult;
}

async function searchMotAirportsInternal(q: string): Promise<MotAirport[]> {
  return motFetch<MotAirport[]>(`/flights/airports?q=${encodeURIComponent(q.trim())}&limit=20`);
}
const searchMotAirportsServer = createServerFn({ method: "GET" })
  .validator((q: string) => q)
  .handler(async ({ data }) => searchMotAirportsInternal(data));
export async function searchMotAirports(q: string): Promise<MotAirport[]> {
  if (!q || q.trim().length < 2) return [];
  return searchMotAirportsServer({ data: q.trim() });
}

async function requestMotQuoteInternal(payload: MotQuotePayload): Promise<MotQuoteResponse> {
  return motFetch<MotQuoteResponse>("/quote", { method: "POST", body: JSON.stringify(payload) });
}
const requestMotQuoteServer = createServerFn({ method: "POST" })
  .validator((p: MotQuotePayload) => p)
  .handler(async ({ data }) => requestMotQuoteInternal(data));
export async function requestMotQuote(payload: MotQuotePayload): Promise<MotQuoteResponse> {
  return requestMotQuoteServer({ data: payload });
}

async function createMotBookingInternal(payload: MotCheckoutPayload): Promise<MotCheckoutResponse> {
  const { authToken, ...body } = payload;
  return motFetch<MotCheckoutResponse>("/checkout", {
    method: "POST",
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    body: JSON.stringify(body),
  });
}
const createMotBookingServer = createServerFn({ method: "POST" })
  .validator((p: MotCheckoutPayload) => p)
  .handler(async ({ data }) => createMotBookingInternal(data));
export async function createMotBooking(payload: MotCheckoutPayload): Promise<MotCheckoutResponse> {
  return createMotBookingServer({ data: payload });
}

async function confirmMotPaymentInternal(
  bookingId: string,
  paymentIntentId: string,
): Promise<MotCheckoutResponse> {
  return motFetch<MotCheckoutResponse>("/checkout/confirm", {
    method: "POST",
    body: JSON.stringify({ booking_id: bookingId, payment_intent_id: paymentIntentId }),
  });
}
const confirmMotPaymentServer = createServerFn({ method: "POST" })
  .validator((p: { bookingId: string; paymentIntentId: string }) => p)
  .handler(async ({ data }) => confirmMotPaymentInternal(data.bookingId, data.paymentIntentId));
export async function confirmMotPayment(
  bookingId: string,
  paymentIntentId: string,
): Promise<MotCheckoutResponse> {
  return confirmMotPaymentServer({ data: { bookingId, paymentIntentId } });
}

async function confirmMotPaypalPaymentInternal(orderId: string): Promise<MotCheckoutResponse> {
  // No booking_id needed — the backend finds the booking from order_id alone, so this
  // only depends on data.orderID from PayPalButtons' onApprove callback, not on anything
  // remembered client-side across the popup's async round-trip.
  return motFetch<MotCheckoutResponse>("/checkout/confirm", {
    method: "POST",
    body: JSON.stringify({ order_id: orderId }),
  });
}
const confirmMotPaypalPaymentServer = createServerFn({ method: "POST" })
  .validator((p: { orderId: string }) => p)
  .handler(async ({ data }) => confirmMotPaypalPaymentInternal(data.orderId));
export async function confirmMotPaypalPayment(orderId: string): Promise<MotCheckoutResponse> {
  return confirmMotPaypalPaymentServer({ data: { orderId } });
}
