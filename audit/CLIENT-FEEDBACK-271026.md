# Client feedback "Web + Admin comments 27/10" — dev notes

Branch `client-feedback-021126-v2` in all three repos (grid-journey, A-T-T, backend), on top of the
02/11 work (see `CLIENT-FEEDBACK-021126-V2.md`). Nothing committed yet (waiting for the client's B2 answer).
Client report: https://claude.ai/artifact/2TsnNFZzZSELhjjpVcUXr6

## Deploy order (backend first)

1. Backend code. New table `we_travel.site_settings` is created by `Base.metadata.create_all` at startup.
   Optional env: `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` (live Google rating/total, 24 h cache);
   `STAFF_ROLES` (default `admin,manager,staff`).
2. Scripts (all dry-run by default; run from the repo root, read the output, then `--apply`):
   - `python backend/we_travel_service/scripts/seed_booking_conditions.py` — copies the About › Clients
     texts and every booking condition (word for word, `scripts/data/booking_conditions_en.json`)
     into the CMS. Only fills EMPTY sections; ESP/FRA come from the server's auto-translation.
   - `python backend/we_travel_service/scripts/fix_itinerary_text.py [--apply] [--retranslate]` —
     26 typo corrections, 53 day headings split from the body, spacing, "(COPY)" titles. JSON backup + CSV.
   - `python backend/we_travel_service/scripts/apply_cms_content_2710.py --apply` — ONLY after the client
     approves the texts: Club card 04, Passport card, services descriptions + icons, home tiles
     titles/links, ESP "SER VISITADO", Passport intro EN/ES/FR ("stamp"), ESP "Visita gratuita",
     home map marquee top line, ES/FR "CSR" → RSC/RSE.
3. Admin (A-T-T) build. 4. Trips site build (per language: `VITE_SITE_LANG=en|es|fr`).

## What changed (by area)

- **Security (B1):** `middleware/auth.py` `staff_for_writes` / `require_staff`; router deps in
  `we_travel_service/app/app.py` and `main.py`; tours middleware `_staff_only_writes`; trip-service
  `require_admin` now checks the bearer token (no more `X-User-Roles` trust).
  Test: `backend/tests_feedback/test_write_endpoints_require_login.py` (route introspection + 13 HTTP refusals).
- **Settings (B2–B4, 6.2):** `app/site_settings.py`, `routers/v1/site_settings.py` (`/api/v1/settings/{key}`,
  `/settings/reminders/upcoming`), reminders gate in `services.run_all_scheduled_reminders`, team
  recipients in trip-service `send_team_notification`, email footer `email_templates._company()`.
  Admin page `A-T-T/src/pages/SiteSettingsPage.jsx` (`/site-settings`).
- **Reviews (6.2/6.3):** newest-first sort + `GET /site-reviews/summary` (Google or CMS `about/reviews_summary`);
  site `fetchReviewsSummary`, `stripReviewQuotes`; footer badge uses the same summary.
- **Itinerary text (2.4):** `utils/itinerary_text.py` (`split_day_heading`, `tidy_spacing`) applied at read
  time in `crud._trip_program`; permanent fix via the script above.
- **Site:** palettes (`src/lib/palette.ts`, `styles.css` `[data-palette]`, root loader reads ENG
  `global-header/theme` or `media_json.palette`); home tiles by role (`CalendarGrid.tsx`); shared line
  icons (`src/lib/siteIcons.ts`, same 30 names as `A-T-T/src/components/IconPicker.jsx`); Club passport
  card; Services descriptions matched by title keyword; About 01–05 eyebrows, booking labels/tabs/licence
  from CMS with exact-wording i18n defaults; Passport stamp wording + ES/FR fallback; trip tabs hidden when
  empty + translated; friendly error state; `friendlyError()` for form errors; footer translated, bottom bar
  fixed on phones/tablets; "(COPY)" stripped (`cleanTripTitle`).

## Verification (local build against the caching proxy)

- Site: 42/42 checks for this round (`scratchpad/verify_2710.py`), 53/53 for 02/11, Spanish build 17/18
  (the remaining English is About content until `seed_booking_conditions.py` runs), layout audit at
  375/768/1440 on 15 pages with no horizontal overflow.
- Backend: 30 tests in `backend/tests_feedback`; both CMS scripts exercised on a throwaway SQLite DB
  (seed twice → second run keeps everything, Admin edits survive).
- Admin: `vite build` passes; agent smoke test 50/50.
- Known, not from this round: `src/lib/co2Offset.test.ts` minimum-amount test fails on HEAD too.

## Open (client)

Palette choice · Passport 5–6 visits 15% < 3–4 visits 20% · reminders on/off · extra enquiry recipients ·
company details + licence number (GC-002758 emails / GC-002148 site / GC-002939 booking) · Chinese
architecture trip type · Milan 2027 Past duplicate · footer SSL/PCI and carbon-neutral claims · RSC/RSE ·
texts to approve · reviews file (B6).
