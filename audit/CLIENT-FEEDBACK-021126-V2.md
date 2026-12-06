# Client feedback "Comments Web Trips 02/11" — v2 (complete pass)

Client report (checklist 1–18, answers, admin locations, email previews):
https://claude.ai/artifact/16W8hVCrNAaBG9joJAB2j1

Branch `client-feedback-021126-v2` in three repos (built on `client-feedback-231126`;
the admin branch also merges `origin/catalogue-dateless`, PR #189). **Not committed / not deployed.**

## What changed, by repo

### Trips site (this repo)
- `src/lib/i18n.ts` — EN/ES/FR strings for all new UI (`tf()` with `{vars}`, `siteLanguageName()`).
- `TripCard.tsx` — `tripKind()` / `tripKindLabel()`: Open trip · Past trip · Catalogue (backend `tripType` first, legacy flags as fallback); "Full" is an extra marker.
- `lib/api.ts` — reads `tripType`, `searchText`, `galleryItems`, `descriptionHtml`, `customParagraphs[].contentHtml`, `allowOwnAccommodation`; reviews' new fields; participant-task client; lead payload (`privacyConsent`, `lang`, `pageUrl`); destinations failure no longer 500s `/trips`.
- `TripGridDetail.tsx` — slideshow rebuilt (cover + every gallery photo, captions, counter, arrows, swipe, keyboard, auto-advance); scroll-linked day photos (bug fixed: the listener re-subscribed every render and reset the slide); mobile photo above each day; desktop tabs as a row above a full-width panel (itinerary text ~270 → ~550 px); accommodation note behind the per-trip switch, never on Open trips.
- `trips.$slug.tsx` + `lib/richText.ts` — "About this trip" as sanitized HTML; "Click to download the Programme" (EN/ES/FR/CA) opens the email-gated programme dialog.
- `PdfLeadDialog.tsx` — required privacy consent, optional newsletter, site language, download opens immediately.
- `CalendarGrid.tsx` — calendar = Open trips only (no hard-coded one-trip-per-month filter, static dates never re-added to catalogue trips), translated past-trips toggle, catalogue PDF button in the section heading, tile image fallback, statement + "Customize your trip" block.
- `trips.index.tsx` + `lib/tripSearch.ts` — autocomplete combobox, localized place names/demonyms, exact matches first, city matching via backend `searchText`, "We don't have a trip to X yet" + "Customize your trip to X".
- `ReviewsSection.tsx` — carousel with name/place/trip/date/photo/rating, dots, pause, "Read more".
- `contact.tsx` — new layout, required privacy checkbox, CMS button label, translated headings; `PageFrame`/`BackButton` — back button in its own row (no overlap anywhere).
- New route `my-trip.tasks.$token.tsx` ("My trip tasks"), disallowed in robots.txt.
- Layout fixes: `club.tsx` (card grid), `trips.next-departures.tsx` (price badge on phones).

### Backend (`https-artchitectourstravel.com-architecture-travel-services-`)
- we_travel `crud.py`: `trip_type_of()`, `galleryItems`, `descriptionHtml` (sanitized, `utils/rich_text.py`), `searchText`, per-language `programPdfs`, `allowOwnAccommodation`; catalogue trips never expose dates (also after the translation overlay).
- `programme_pdf.py` + `GET /we-travel/api/v1/public/tours/{slug}/programme.pdf?lang=` (reportlab, brand style, CJK font).
- `jobs.py` (`mark_past_trips`, participant-task notifications) run by `main.py` every 3 h (`INPROCESS_SCHEDULER`, default on) and Celery beat `tasks.trips_scheduled_jobs`.
- `email_registry.py` + `routers/v1/email_templates.py` (17 templates, per-language overrides in `we_travel.email_template_overrides`, preview, test send); built-in booking/payment emails use the override when customised (`services.EmailService._custom`).
- `participant_tasks.py` + `routers/v1/participant_tasks.py` (private link per booking, stage unlocks, answers, private file storage, admin view, resend); hooks on booking confirmation and payment receipt.
- `routers/v1/leads.py` (list / stats / CSV export, admin auth).
- Reviews: new `site_reviews` columns, bulk import, reorder, hidden reviews admin-only, Google reviews appended after manual ones.
- trip-service: lead endpoint (consent, language, per-language PDFs, generated PDF fallback, attachment, lead details in `extra_fields`), registry-based emails in EN/ES/FR, new team notification for contact-form enquiries.
- Fix: `run_all_scheduled_reminders(db, target_days)` — every scheduled reminder run used to raise a TypeError.

### Admin (`A-T-T`)
Photo manager, rich-text editor (About + custom paragraphs), programme PDF per language, trip type + automatic Past badge, accommodation switch, task types/help/example, itinerary → trip conversion, Leads page, Email templates page, Manage trip → Participant tasks, Trips reviews manager with bulk import, catalogue PDF per language.

## Deploy checklist
1. Review and merge the three branches; deploy the server first (new endpoints and columns are created on startup), then the admin and the website.
2. Server environment:
   - `TRIPS_SITE_URL` — the public trips site (links in task emails / lead emails).
   - `APP_URL` (or `PUBLIC_API_BASE_URL` for trip-service) — the API's public origin (generated programme PDF and private file links).
   - optional: `TEAM_NOTIFICATION_EMAIL` (default info@artchitectours.com), `TEAM_NOTIFICATION_LANG`, `PARTICIPANT_FILES_DIR` (default `private_uploads/participant_tasks` next to `uploads/` — include it in backups), `INPROCESS_BOOKING_REMINDERS=1` only if no Celery beat runs.
3. After deploy: `python backend/we_travel_service/scripts/mark_legacy_past_trips.py` (dry run), then `--apply`.
4. In the admin: upload the catalogue PDF(s), check Email templates → "Send test email" for one native and one booking email.
5. Note: payment and pre-departure reminders will start sending once deployed (they were failing silently before).

## Verification done (local)
- Production build of the site against the live data through a local proxy that adds the new fields: 53/53 behaviour checks (photos/scroll, About HTML, PDF dialog + lead payload, calendar, tiles, search, contact, tasks page, reviews). Layout audit of 13 pages at 375/768/1440 px: no overflow, no cramped text blocks.
- `tsc`: no new errors (only routeTree-generated ones before build); vitest 37/38 (the failing `co2Offset` test fails on the base branch too); eslint: no new errors.
- Backend: app imports, 17 email templates × 3 languages render, rich-text sanitizer, trip-type rules, gallery/PDF helpers; programme PDF on reportlab 4.0.8; existing pytest suites 35/35.
- Admin: `vite build` OK; agents' Playwright + jsdom checks against a mocked API.
- Not possible here: real email delivery, the live database, the live preview.
