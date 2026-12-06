/**
 * Client feedback 02/12 §1.3 — the Artchitectours Passport is a benefit of the
 * Architecture Trips Club. There is no separate passport registration: joining
 * the Club (the membership form on /club) gives you the Passport. Every
 * passport link or CTA therefore resolves to the Club membership form, never to
 * the old WordPress passport page (artchitectourstravel.com/passport-artchitectours/,
 * a Caldera form) nor to the retired /contact#passport form.
 */
import { getSiteLang } from "@/lib/i18n";

/** Anchor ids on the Club page. */
export const CLUB_JOIN_ID = "join";
export const CLUB_PASSPORT_ID = "passport";
/** Where every passport CTA goes: the Club membership application form. */
export const CLUB_JOIN_HREF = `/club#${CLUB_JOIN_ID}`;

const PASSPORT_WORD = /passport|pasaporte|passeport|passaporte|passaport/i;

/**
 * True when a link points at a passport registration page or section: the old
 * WordPress passport page, `/contact#passport`, `/passport…` paths. Links within
 * the Club page itself (e.g. `/club#passport`, the benefit block) are not.
 */
export function isPassportLink(href: string | null | undefined): boolean {
  const value = (href ?? "").trim();
  if (!value || !PASSPORT_WORD.test(value)) return false;
  let pathname: string;
  let hash: string;
  try {
    const url = new URL(value, "https://site.invalid");
    pathname = url.pathname;
    hash = url.hash;
  } catch {
    return true;
  }
  // A bare "#passport" on the Club page, or any anchor of /club, stays in the Club.
  if (value.startsWith("#") || /^\/club\/?$/i.test(pathname)) return false;
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    /* keep raw */
  }
  return PASSPORT_WORD.test(decoded) || PASSPORT_WORD.test(hash);
}

/** Code-level guard for CMS-provided links: a passport link always becomes the Club form. */
export function passportSafeHref(href: string, clubForm = CLUB_JOIN_HREF): string {
  return isPassportLink(href) ? clubForm : href;
}

/** Outcome of a failed Club membership submission. */
export type ClubSubmitError = "already_registered" | "error";

/**
 * Classifies an error from `createInquiry` for a Club application.
 * Backend contract: POST /api/v1/trip/inquiries (inquiryType "Club Membership
 * Application") for an e-mail that already applied → HTTP 409
 * `{"detail": {"code": "club_already_registered", "message": "…"}}`.
 * Works whether the error carries `status`/`code` (api.ts patched to keep them)
 * or only the backend's message; anything else is a real error (never a success).
 */
export function classifyClubSubmitError(err: unknown): ClubSubmitError {
  if (err && typeof err === "object") {
    const e = err as { status?: unknown; code?: unknown; detail?: unknown };
    const detail = e.detail as { code?: unknown } | undefined;
    if (e.code === "club_already_registered" || detail?.code === "club_already_registered")
      return "already_registered";
    if (e.status === 409 || e.status === "409") return "already_registered";
  }
  const message =
    err instanceof Error ? err.message : typeof err === "string" ? err : String(err ?? "");
  if (/club_already_registered|already registered/i.test(message)) return "already_registered";
  return "error";
}

/** Client 27/10 #4: the passport collects "stamps", never "visas". */
export function stampWording(text: string): string {
  const lang = getSiteLang();
  if (lang === "es")
    return text.replace(
      /\b([Vv])isado(s?)\b/g,
      (_m, v, pl) => (v === "V" ? "S" : "s") + "ello" + pl,
    );
  if (lang === "fr")
    return text.replace(
      /\b([Vv])isa(s?)\b/g,
      (_m, v, pl) => (v === "V" ? "T" : "t") + "ampon" + pl,
    );
  return text.replace(/\b([Vv])isa(s?)\b/g, (_m, v, pl) => (v === "V" ? "S" : "s") + "tamp" + pl);
}

/** Some Spanish/French passport texts were saved in English: never show English there. */
export function looksEnglish(text: string): boolean {
  return (text.match(/\b(the|you|your|thank|every|with|for|what)\b/gi) ?? []).length >= 3;
}

/** Discount tiers shown when Admin → Content → Contact Page → Passport tiers is empty. */
export const DEFAULT_PASSPORT_TRIPS: [string, string][] = [
  ["From 2 trips", "5% off"],
  ["From 3–4 trips", "10% off"],
  ["From 5–6 trips", "15% off"],
  ["From 7–8 trips", "20% off"],
];
export const DEFAULT_PASSPORT_VISITS: [string, string][] = [
  ["From 2 visits", "10% off"],
  ["From 3–4 visits", "20% off"],
  ["From 5–6 visits", "25% off"],
  ["From 7–8 visits", "Free tour"],
];
