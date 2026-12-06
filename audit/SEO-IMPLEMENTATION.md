# Trips website — SEO backlog implementation

Backlog: *SEO development backlog — WEDOIT* (`seo-development-backlog-wedoit-en.csv`, 32 tickets; Spanish twin `backlog-seo-wedoit.csv`). The audit reviewed the tours site (`architectural-canvas`, implemented 3–4 Nov 2026 — see that repo's `audit/`). This document applies the same backlog to the **trips website** (this repo, replacement for artchitectourstravel.com).

Work done 6 Nov 2026 on a local Node build pointed at the production backend (`https://3-111-170-250.sslip.io`). **Nothing deployed, no DNS change, no backend or CMS content written.**

Status: **Done** (code + check passed locally) · **Partial** (code done, needs an external input) · **Decision** (business/legal input needed) · **N/A** (does not apply to the trips site).

## 0. Before / after (local build, same backend data)

| Check | Before | After |
|---|---|---|
| Trip-page links in `/trips` server HTML | 1 (cards were `div onClick`) | 44 real `<a href>` + 5 region links |
| Pages without an H1 | `/trips`, `/trips/next-departures`, `/services`, every trip page, booking | none (all public templates) |
| Unknown trip URL | HTTP 500 | 404 + `noindex` |
| robots meta / X-Robots-Tag | none; preview fully indexable | `noindex,nofollow` + header on every non-production build; production: `index,follow` |
| Canonical / og:url | canonical on the Vercel host; no og:url | from `VITE_SITE_URL`; self-canonical incl. `?service=`; no canonical on noindex pages |
| og:image | the same Lovable preview screenshot on every page | trip / region photo, else a 1200×630 brand image |
| Sitemap | static file built at deploy time with test trips (`hello`, `qa-testing`), 53 URLs | generated per request from the public API: 59 URLs, each verified 200 + self-canonical + indexable |
| robots.txt | static, always "Allow", preview host | per environment (review build = `Disallow: /`) |
| JSON-LD | TravelAgency, WebSite, FAQPage (home only) | + BreadcrumbList, ItemList (catalogue, regions, departures), TouristTrip (trip pages); FAQPage removed |
| Legacy URLs (old artchitectourstravel.com) | none handled | 147 inventoried; 140 × 301, 7 × 410, attachment pages → parent; **153/153 checks pass** |
| `/trips` HTML | 387 KB (full destination records incl. base64 FareHarbor payloads serialised) | 205 KB |
| Home HTML | 1.11 MB (world map inlined as a 950 KB data: URI) | 167 KB (+ map served once, 24 KB gzip, cached 1 year) |
| axe WCAG 2.2 AA (12 pages × 320/390/1440 px) | colour contrast (coral 2.86–2.99:1), scrollable region, target size | **0 violations** |
| Hydration errors / horizontal overflow | — | **0 / 0** on all 36 page-width combinations |

Validation scripts: `audit/scripts/validate-redirects.mjs` (writes `audit/redirect-validation-report.json`). Crawl/axe/hydration were run with Playwright + axe-core 4.10 against `node .output/server/index.mjs`.

## 1. Ticket by ticket

| ID | Trips-site finding | Change (files) | Status |
|---|---|---|---|
| SEO-01 | Server data already serialised via route loaders; 0 hydration errors measured | Destination payload trimmed to the fields used (`src/lib/api.ts`) | Done |
| SEO-02 | Trip cards were click handlers on `<div>` → no crawlable links; unknown slug → 500 | Card = `<article>` with one stretched `<a>` (`TripCard.tsx`); `fetchTrip` returns undefined on backend 404 → `notFound()`; hover slideshow no longer downloads every gallery photo up front | Done |
| SEO-03 | No encoded text in visible HTML; base64 only in serialised destination data | Raw destination `description` no longer sent to the browser; developer messages ("No … returned from API") replaced with visitor copy | Done |
| SEO-04 | Barcelona/India entity is a tours-site destination | — | N/A |
| SEO-05 | Preview indexable, canonical on Vercel host | `src/lib/site.ts` (`VITE_SITE_URL`, `VITE_SEO_INDEXABLE`), `src/lib/seo.ts` (`buildHead`), `src/start.ts` (X-Robots-Tag) | Done — set the variables per Vercel environment |
| SEO-06 | Old site has 147 page URLs (+1 277 attachment pages) in its Yoast sitemaps; nothing redirected | `audit/MIGRATION-MATRIX.csv` (old URL, title, target, match type, note), `audit/scripts/build-matrix.py`, `gen-redirects.mjs` → `src/lib/redirects.generated.ts`, middleware in `src/start.ts`; `/trips?region=x` → `/destinations/x`; trailing-slash normalisation | Partial — 63 *inferred* and 13 *fallback-review* rows need owner approval; final domain pending |
| SEO-07 | No internal i18n keys in HTML | — | Done (verified) |
| SEO-08 | Site serves English only; the cookie language selector exists but is never rendered | Kept English-only; no hreflang (nothing to pair) | Decision — if languages are published, reuse the tours site's URL-locale model |
| SEO-09 | See table above | `src/routes/robots[.]txt.ts`, `sitemap[.]xml.ts`, `llms[.]txt.ts`; static copies and the `prebuild` sitemap script removed | Done |
| SEO-10 | No 404 resources from the app; **39 of 44 trip cover images are hot-linked from artchitectourstravel.com/wp-content/uploads**, which disappears when the domain points here (the old host also timed out intermittently during the tests) | `VITE_LEGACY_UPLOADS_ORIGIN`: `/wp-content/uploads/*` 301s to wherever the WordPress media library is kept | Partial — **launch blocker**: keep the old media online (or migrate it) and set the variable |
| SEO-11 | No videos; 950 KB inline map SVG | `src/routes/world-map[.]svg.ts`, `components/ui/world-map.tsx` | Done |
| SEO-12 | Trip photos served as originals | `src/lib/images.ts`, `image-hosts.ts`, `vite.config.ts` (Vercel `images` config, 7 hosts, widths 480–1600); `srcset/sizes`, lazy below the fold, `fetchpriority` on heroes. Verified: with `VITE_IMAGE_OPTIMIZER=vercel` every remote `<img>` in SSR HTML is a `/_vercel/image` URL | Partial — set `VITE_IMAGE_OPTIMIZER=vercel` on Vercel; resizing only measurable there |
| SEO-13 | White on coral 2.99:1, coral text 2.86:1 | Text on coral = ink (≈7:1), coral used as text = `--coral-ink #c0392b` (≈5.5:1) — same rule as the tours site | Done |
| SEO-14 | Clickable divs, tabs without state | Real links, `aria-expanded/aria-controls` on trip tabs, focusable scroll panel, decorative images `alt=""` | Done |
| SEO-15 | Mobile nav scrolled horizontally (4th item cut at 390 px); no hero CTA | 2×2 mobile nav; hero CTAs "See next departures" / "Plan a group trip" | Done |
| SEO-16 | No breadcrumbs, no region pages, trips not linked to their region | `Breadcrumbs.tsx` + BreadcrumbList; region hubs `/destinations/{region}` (`destinations_.$region.tsx`) replacing the old category pages; trip → region link | Done |
| SEO-17 | Titles like "Dutch architecture Architectural Trip"; descriptions cut mid-word ("…al.") | Per-template titles/descriptions; trip descriptions = facts + intro at a word boundary; real duration (`duration_days` or dates) instead of the imported "4h" placeholder | Done (copy owner may refine) |
| SEO-18 | CTA labels come from the data ("Book this tour", "Get my budget") | Not changed | Decision — CTA/booking matrix (same as tours decision 4) |
| SEO-19 | Editorial issues found — see §3 | About page "world's reference" claim neutralised | Partial (content owners) |
| SEO-20 | No privacy notice; CMS privacy block rendered as an empty text input labelled "Label", double-encoded ("LÃºdica"), "Legal Notice" linked to /about; CMS marks the newsletter checkbox *required* | CMS `content` blocks rendered as text, encoding repaired, legal/privacy links → legal note; short notice where a form has none; newsletter never mandatory; footer "Legal note & privacy" link | Partial — legal text/entity and a trips legal page are a legal decision |
| SEO-21 | GA4 loaded without consent | `src/lib/analytics.ts` + `ConsentBanner.tsx`: tags only after consent, one `page_view` per navigation (fixes the "first page lost after late consent" bug of the shared helper), `view_trip`, `generate_lead` only after server success, `form_error`; no PII | Partial — measurement ID + consent copy |
| SEO-22 | See table above | `src/lib/seo.ts` helpers; no offers/prices/ratings in structured data (prices are free text) | Done |
| SEO-23 | "4.9", "verified" claims are on the tours site; trips uses live Google review count | About "world's reference" removed; legalName left out of JSON-LD (two different company names in use) | Partial (evidence for CSR/CO₂ claims) |
| SEO-24 | Global OG + Lovable screenshot | Per-page OG/Twitter, absolute images, `/og/artchitectours-trips.jpg` | Done |
| SEO-25 | FAQ already in `<details>`; FAQPage schema | Schema removed, `id="faq"` anchor (old `/faqs/` redirects there); decorative marquees `aria-hidden` | Done |
| SEO-26 | Old trips site has no blog | — | N/A |
| SEO-27 / 29 / 31 | Guidelines, UX review and SEO plan delivered for the tours site apply to both | This document + tours `audit/` | Done (shared) |
| SEO-28 | 12 city pages are tours-site content | — | N/A |
| SEO-30 | Coordination | Pending items in §4 | Decision |
| SEO-32 | Old trips site only has **Universal Analytics `UA-109934064-1`** (no GA4) — UA stopped processing in July 2023 | Use Search Console (12 months) to rank pages; the matrix already lists every URL | Blocked (GSC access) |

## 2. Environment variables (see `.env.example`)

| Variable | Production | Preview |
|---|---|---|
| `VITE_SITE_URL` | final origin, e.g. `https://artchitectourstravel.com` | preview origin |
| `VITE_SEO_INDEXABLE` | `true` | unset |
| `VITE_TOURS_SITE_URL` | tours production origin | tours preview |
| `VITE_LEGACY_UPLOADS_ORIGIN` | host that keeps `/wp-content/uploads/` | unset |
| `VITE_IMAGE_OPTIMIZER` | `vercel` | `vercel` |
| `VITE_GA4_MEASUREMENT_ID` | GA4 ID | unset |

## 3. Content and data issues found (not changed — owners to fix in the CMS/backend)

1. Home hero H1 (CMS `home › hero`): "TRIPS FOCUSE IN ARCHITECTURE…" (typo) — it is the page's H1.
2. Footer copyright (CMS `global-footer`): "© Artchitectours 2027".
3. Past events still published as **Open**: `study-trip-to-copenhagen-2023`, `venice-art-biennale-architecture-2024`, `venice-biennale-architecture-2025`, `professional-architectural-trip-to-barcelona-uia-congress-…` (UIA 2026 congress).
4. `architecture-trip-to-chicago`: programme days dated July 2026, trip dates May 2027.
5. Slugs ending in `-copy` (`milan-salone-del-mobile-2026-copy`, `architecture-trip-to-japan-tradition-contemporary-copy`) — rename **before** launch (then add a 301), otherwise they get indexed.
6. 35 trips carry a placeholder `Duration: 4h` meta (display now ignores it; clean the data).
7. Country field mixes languages/typos: "Chicago, Illinois, Ee. Uu.", "Marrocco", "Copenhague, Dinamarca", "Brasil".
8. `jakarta-the-old-city-of-batavia` has no continent (falls back to the destination mapping).
9. Company name: tours site states "Artchitectours Travel S.L.", the CMS privacy block "Arquitectura Lúdica S.L." — legal to confirm.
10. CMS contact form: `subscribeNewsletter` flagged required (frontend ignores it; fix the flag); privacy block stored double-encoded.
11. About page: "offset 100 % of the CO₂ emissions… STI" — needs evidence (SEO-23).

## 4. Pending decisions for launch

| # | Decision | Owner |
|---|---|---|
| T1 | Final domain for the trips site → `VITE_SITE_URL`, `VITE_SEO_INDEXABLE=true` there only | Client |
| T2 | Approve the 63 inferred and 13 fallback rows of `MIGRATION-MATRIX.csv` (winery trips, South Africa, Tbilisi, "Sur de Europa", booking conditions, legal note) and the 7 proposed 410s | Business / SEO |
| T3 | Keep the WordPress media library reachable after DNS switch (set `VITE_LEGACY_UPLOADS_ORIGIN`) or migrate the files | Dev / hosting |
| T4 | Review the trips site's own `/legal-note` (added on `main`; it names a third company, "Artchitectours Educational & Cultural Travel S.L.") and decide on a separate booking-conditions page | Legal |
| T5 | GA4 ID + consent wording; Search Console access for the SEO-32 inventory (no GA4 history exists) | Client |
| T6 | Publish other languages? (selector is hidden; URL-based locales needed first) | Client / WEDOIT |
| T7 | Fix the CMS/backend items of §3 | Content owners |
| T8 | Backend CORS: the browser realtime stream is refused for non-allow-listed origins — add the final domain | Backend |

After deployment: run `node audit/scripts/validate-redirects.mjs https://<staging-or-final-origin>` and re-check robots/sitemap on the real host.

## 5. Merge with `main` (6 November 2026, PR #110)

`main` gained 111 commits after this branch started (Make Your Own Trip, Club, CMS pages, legal note, trip filters, CMS-driven hero and map colours). Conflicts were resolved keeping all of `main`'s features, with the SEO layer re-applied on top:

- **Legal note:** `main` now serves `/legal-note` on the trips site, so the consent banner, contact privacy text and old `/legal-note/` + `/booking-conditions/` URLs point there instead of the tours site. The redirect generator now skips rows whose target equals the old path (trailing-slash case), which would otherwise loop.
- **New routes:** `/club`, `/legal-note`, `/make-your-own-trip` and each `/make-your-own-trip/{slug}` use `buildHead` (canonical, social tags, environment noindex) and are in the sitemap. The MOT booking step is noindex and disallowed in robots.txt. `/pages/{slug}` is noindex because its content loads in the browser only (no server-rendered text, one shared title); move its fetch into a route loader to make those pages indexable.
- **Headings:** `main` removed the hero blocks that carried the H1 on About and Contact; their first heading is now the H1. MOT trip pages get an H1 and breadcrumbs.
- **Kept from `main`:** the `/trips` filter panel, CMS hero media and CTA (the SEO CTAs show when the CMS sets none), the calendar redesign, the footer (without street address, by design), and `main`'s trip data fallbacks. `<html lang>` now follows `VITE_SITE_LANG`.
- **Fixed from this branch:** the earlier coral-contrast pass had turned white text on a few dark (ink) backgrounds into ink, making it invisible; restored.

Validation after the merge (production configuration, live backend): 153/153 redirects, 67/67 sitemap URLs 200 + self-canonical + one H1, no hydration or console errors, no horizontal overflow at 390/1440 px, build OK. The type check shows the same 26 errors as `main` (none added), and one `main` unit test (`co2Offset.test.ts`) fails on `main` too.

Follow-up (not changed in the merge, to avoid rewriting `main`'s new components): axe reports colour-contrast issues in sections added on `main` — white text on coral (`--coral` is now #f76046), coral/#f05d3b text on white, CMS-configured map colours (e.g. #0891b2), plus an unlabelled `<select>` on `/club` and an empty-text contact button on `/about`. Same fix pattern as SEO-21: ink text on coral, `--coral-ink` for coral text.
