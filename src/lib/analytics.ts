/**
 * Measurement layer (SEO-21).
 *
 *  - GA4 loads ONLY when VITE_GA4_MEASUREMENT_ID is configured AND the visitor
 *    has granted analytics consent (ConsentBanner). Nothing is sent otherwise.
 *  - page_view is emitted manually on router navigation (send_page_view:false),
 *    so SPA navigations are counted once — no duplicate from the initial load.
 *  - Events carry identifiers only (slugs, form keys, CTA labels): never names,
 *    e-mails, phones or free text.
 *  - generate_lead is emitted by the forms only after the server confirms the
 *    submission (a click on "Send" is not a lead).
 */
export type AnalyticsEvent =
  | "page_view"
  | "select_destination"
  | "view_trip"
  | "cta_click"
  | "form_start"
  | "form_error"
  | "generate_lead"
  | "begin_checkout";

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Both names are accepted: VITE_GA4_MEASUREMENT_ID (shared with the tours site)
// and the older VITE_GA_MEASUREMENT_ID this project already documented.
export const GA_MEASUREMENT_ID: string | undefined =
  (
    (import.meta.env.VITE_GA4_MEASUREMENT_ID ?? import.meta.env.VITE_GA_MEASUREMENT_ID) as
      string | undefined
  )?.trim() || undefined;

const CONSENT_KEY = "artch_trips_consent_v1";
const CONSENT_EVENT = "artch:consent";

export type ConsentState = "granted" | "denied" | null;

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(state: Exclude<ConsentState, null>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, state);
  } catch {
    /* storage unavailable — session-only consent */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  if (state === "granted") loadAnalytics();
}

export function onConsentChange(handler: (state: ConsentState) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (e: Event) => handler((e as CustomEvent<ConsentState>).detail);
  window.addEventListener(CONSENT_EVENT, listener);
  return () => window.removeEventListener(CONSENT_EVENT, listener);
}

let loaded = false;

/** Injects gtag.js once consent is granted. Safe to call repeatedly. */
export function loadAnalytics(): void {
  if (loaded || typeof window === "undefined" || !GA_MEASUREMENT_ID) return;
  if (getConsent() !== "granted") return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, { send_page_view: false, anonymize_ip: true });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function isAnalyticsActive(): boolean {
  return Boolean(GA_MEASUREMENT_ID) && getConsent() === "granted";
}

export function track(event: AnalyticsEvent, params: Params = {}): void {
  if (typeof window === "undefined" || !isAnalyticsActive()) return;
  loadAnalytics();
  const clean: Params = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    clean[key] = typeof value === "string" ? value.slice(0, 100) : value;
  }
  window.gtag?.("event", event, clean);
}

let lastPageViewPath: string | null = null;

/** Emits one page_view per distinct location (initial load + client navigations). */
export function trackPageView(pathname: string, search = ""): void {
  // Only remember the path once a hit can actually be sent; otherwise the first
  // page of a visitor who accepts consent later would never be counted.
  if (!isAnalyticsActive()) return;
  const path = `${pathname}${search}`;
  if (path === lastPageViewPath) return;
  lastPageViewPath = path;
  track("page_view", {
    page_path: path,
    page_title: typeof document !== "undefined" ? document.title : undefined,
    page_location: typeof window !== "undefined" ? window.location.href : undefined,
  });
}
