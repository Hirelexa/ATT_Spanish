# Database audit — client feedback 02/12 §1.6

> "Create a unique, complete database. Forms must comply with the database. Unique fields."

Branch `client-feedback-021226`, all 4 repos. Nothing is committed.

Production was checked with read-only public GETs only. There are no database credentials, so inquiries, contacts, users and bookings could not be inspected. Run `report_duplicates_021226.py` on the server for those (section 7).

Builds on the 01/12 round (`D:\Projects\ATT\form-fields-011226\FIELDS.md`: 43 form fields, each with its own column).

---

## 1. Status before this round

**PARTIALLY implemented.**

| Area | Before 02/12 | Evidence |
|---|---|---|
| Every form field has a column | **Done** (01/12) | `person_fields.py`, `form_fields_migrations.py`, FIELDS.md |
| Club application unique per email | **Not done.** Any number of applications were accepted. | `trip-service/app/main.py create_inquiry` had no check. `club.tsx` swallowed every error (`.catch(console.warn)`) and showed success. |
| Newsletter unique per email | **Partial.** Unique only as typed (`ix_trip_newsletter_subscriptions_email`). | `Ana@x.com` and `ana@x.com` created two subscriptions. The lookup was an exact `email ==`. |
| Trip ID unique | **Partial.** Case-insensitive at API level since 25/11. | The database only had an exact unique index (`ix_we_travel_trips_trip_ref`). The API compared `lower(trip_ref)` without trimming. |
| Users unique per email | **Partial.** Exact-match unique. | Login, register and public-booking lookups were exact. A returning customer typing a different case got a 2nd account. |
| CRM contacts unique per email | **Not done.** No unique in `we_travel.contacts`. | `identity._upsert_we_travel_contact` used an exact `WHERE email = :email`, so a contact imported as `Ana@X.com` was duplicated by the next enquiry. |
| Marketing contacts | **Partial.** Exact unique. | The identity lookup was exact. |
| UNIQUE declared in models but missing in DB | **Unknown / likely.** | `create_all` never alters existing tables. Columns added later by `ALTER … ADD COLUMN` (`blog_posts.wp_post_id`, `contacts.crm_contact_id`) have no unique index in production. |
| Payment idempotency key, MOT booking reference | **Not enforced.** | Indexed only. |
| Dry-run / duplicate report tooling | **None.** | |

---

## 2. Schema summary

There are **166 model tables** in the 4 business schemas:

- `we_travel` 103
- `tours` 33
- `brevo` 23
- `trip` 7

They have **154 foreign keys** and **75 unique column sets** declared in the models. There are also the legacy schemas `auth`, `booking`, `catalogue`, `crm` and `operations`; only `auth.users` is still used, for website logins.

### People / identity: 4 separate stores (redundancy)

| Store | What it is | Unique key | Linked by |
|---|---|---|---|
| `auth.users` (legacy auth-service) | Website customer login (trips/tours register + login) | email (exact) | email only |
| `we_travel.users` | Admin staff, and booking customers (`bookings.customer_id` FK) | email (exact + **new CI index**) | email (public booking finds the account by email) |
| `we_travel.contacts` | CRM contact / lead / customer | **new CI partial index** on email | email; `brevo.contacts.we_travel_contact_id` |
| `brevo.contacts` | Marketing contact (consent, lists, tags) | email (exact + **new CI index**) | `we_travel_contact_id` (soft); `trip.inquiries.brevo_contact_id` (soft) |

A website account (`auth.users`) and the booking customer (`we_travel.users`) are different rows linked only by email. Merging them is a larger project; see recommendations.

### Relationships

**Trips → departures → bookings**

- `we_travel.trips` 1-n `tours` (departures) 1-n `bookings` (`tour_id` FK) 1-n `booking_participants` (`booking_id` FK, **now NOT NULL**).
- `bookings` 1-n `booking_addons`, `payments` and `invoices` (`number` unique).
- `bookings` 1-1 `participant_task_links`.
- `bookings` → `users` (`customer_id`), `trip_packages` (`package_id`, **no FK in prod**, added by ALTER) and `discounts` (`discount_id`, **no FK in prod**).

**Make-Your-Own-Trip**

- `mot_trip_configs` 1-n `mot_bookings` 1-n `mot_booking_passengers` / `mot_booking_addons` / `mot_payment_schedules`.
- `mot_bookings.reference` is **now unique**.

**Enquiries**

- `trip.inquiries` (all trips + tours site forms) → `brevo.contacts` via `brevo_contact_id` (soft) → `we_travel.contacts` via `we_travel_contact_id` (soft).
- The legacy tours fallback writes to `tours.inquiries`.

**Club / Passport**

- A Club application is a `trip.inquiries` row (`inquiry_type` "Club Membership Application", `destination` "Club Membership"). Its contact gets the **new tag `club_applicant`**.
- A Passport registration is a `trip.inquiries` row (`inquiry_type` "Passport Registration"), tagged `passport_member`.
- There is **no member / passport / stamp table and no membership number**.
- The admin `PassportPage.jsx` is dead code: it is not routed and its submit only sets local state.

**Reviews**

- `we_travel.site_reviews` (manual / Google; `trip_slug` soft link, no FK).
- `we_travel.trip_reviews` (FK trip, booking, user).
- `tours.reviews` and `tours.testimonials` are separate.

**Trip catalogue duplicates**

- `we_travel.trips` (296 rows live) is the real catalogue.
- `trip.trips` (legacy trip-service listing, 18 rows) mirrors it via `we_travel_trip_id` (unique).
- `we_travel.site_stats` is mapped by two models (trip-service `TripSiteStats` and we_travel `SiteStats`).

### Duplicate / redundant fields and naming inconsistencies (documented, not changed)

| Where | Issue | Risk if changed now |
|---|---|---|
| `trip.inquiries.message` vs columns | The Club form and tours forms repeat profession / city / interests / dates inside `message` text. Since 01/12 they also have their own columns. | Low value; `message` is what the team reads in emails. Keep. |
| `trip.inquiries.extra_fields` (`{"fields":…}`) vs columns | CMS answers promoted to columns (postal code, company…) stay in `extra_fields` too. | Harmless duplicate; removing it breaks older admin readers. |
| `trip.inquiries.destination` | Overloaded: trip destination, the Passport form's **country**, and the literal "Club Membership". | The Club rule depends on it. Recommend a dedicated `form` column later. |
| `language` values | Names ("English"): inquiries, club, chatbot. Codes ("en"): bookings, MOT, PDF `lang`. CMS codes ("ENG"/"ESP"/"FRA"): translations. "en": email overrides. | Reports must normalise. Recommend one ISO code column per table. |
| `booking_participants.dob` (DateTime) vs `date_of_birth` (Date) elsewhere | Name and type differ. | Rename needs a coordinated admin change. |
| `booking_participants.extra_data` JSON (addons, dietary) vs `booking_addons` table | Add-ons in both. | Old readers. |
| `mot_bookings.passenger_details_json` vs `mot_booking_passengers` | Kept "for older readers" (01/12). | Same. |
| `bookings.notes` vs `customer_comments` | Comments in both. | Same. |
| `payments.provider_ref` vs `stripe_payment_intent_id` | The same id is stored twice for Stripe link payments. | No change. |
| `tours.inquiries` vs `trip.inquiries` | `name` (full) vs `first_name`/`last_name`; `date` vs `preferred_date`; `group_size` VARCHAR vs INTEGER. Status vocabularies mixed (`received/in_review…` vs `New/In Progress…`). | The legacy table is only a fallback. |
| CMS | `we_travel.cms_*` and `tours.cms_*` are parallel. Per-form field tables (`form_contact_fields`, `form_newsletter_fields`, …) exist next to generic `cms_form_fields`. | Content migration project. |
| Destinations | `we_travel.destinations` (140) and `tours.destinations` (126) are two catalogues. Names repeat across types (Tokyo, Milan, Barcelona: one "trips", one "tours"), which is legitimate. | |
| `trip.inquiries.phone` | The model said NOT NULL; the DB has been nullable since 02/11 (PDF leads). | **Fixed**: the model now says nullable. |

---

## 3. Duplicates found in live public data (read-only GETs, 02/12)

| Data | Rows | Duplicates |
|---|---|---|
| `we_travel.trips` (`/we-travel/api/v1/trips?limit=5000`) | 296 | trip_ref: **0** (case-insensitive). slug: **0**. **1 trip has no Trip ID**: `417f4d3f-4187-4054-bd42-70c8aec04597`, "London contemporary architecture", slug `contemporary-architecture-london-olympics`, UPCOMING. |
| `we_travel.destinations` | 140 | slug: 0. name: 3 (Tokyo, Milan, Barcelona), each once as "trips" and once as "tours". **Legitimate.** |
| `we_travel.blog_posts` (`/cms/posts`) | 371 | slug: 0; wp_post_id: 0. The drift unique on `wp_post_id` will be created. |
| `tours.destinations` | 126 | slug: 0; name: 0 |
| `trip.trips` (legacy listing) | 18 | slug: 0 |
| `tours.cms_pages` | 140 | slug: 0 |
| `site_reviews` | 4 | — |

Inquiries, newsletter, contacts, users, bookings and payments are admin-only and could not be checked. The migration is defensive (section 5), and the dry-run report must be run on the server.

---

## 4. Forms → endpoint → table (and what is unique)

Full inventory with line numbers was produced for this audit. Short version:

| Site | Form | Endpoint | Table(s) | Uniqueness rule |
|---|---|---|---|---|
| Trips | Club application (`club.tsx`) | POST `/api/v1/trip/inquiries` | `trip.inquiries`, `brevo.contacts` (+tag `club_applicant`), `we_travel.contacts` | **One per email (CI) → 409** |
| Trips | Contact / tailor-made (`contact.tsx`, CMS form) | same | same | repeats allowed |
| Trips | Passport (`contact.tsx`, now also Club page) | same | same (+tag `passport_member`) | repeats allowed; counted in report |
| Trips | Newsletter (contact page, NewsletterDialog) | POST `/api/v1/trip/newsletter` (+ an inquiry) | `trip.newsletter_subscriptions` | **One per email (CI), idempotent 201** |
| Trips | PDF / catalogue download | POST `/api/v1/trip/leads/download` | `trip.inquiries` (+newsletter if ticked) | repeats allowed |
| Trips | Catalogue "Get my budget", chatbot | POST `/api/v1/trip/inquiries` | `trip.inquiries` | repeats allowed |
| Trips | Trip booking (`book.$slug.tsx`) | POST `/we-travel/api/v1/public/bookings` | `bookings`, `booking_participants`, `booking_addons`, `users` (customer found CI) | user email CI-unique |
| Trips | Make-Your-Own-Trip (`MotBookingWizard.tsx`) | POST `/we-travel/api/v1/mot/public/quote`, `/checkout` | `mot_price_quotes`, `mot_bookings`, `mot_booking_passengers` | `mot_bookings.reference` unique |
| Trips / Tours | Register / login | `/api/v1/auth/*` (legacy auth-service) | `auth.users` | exact unique (CI duplicates counted in report) |
| Trips | My-trip tasks | POST `/we-travel/api/v1/public/participant-tasks/{token}/…` | `participant_task_responses` | unique (booking, task, participant), existing |
| Tours | ContactForm (contact, tour-package, tailor-made, workshop, talk, event, newsletter) | POST `/api/v1/trip/inquiries`; on failure → `/tours/api/inquiries` | `trip.inquiries` / `tours.inquiries` | repeats allowed |
| Tours | TourBookingModal: locked quote | POST `/api/v1/trip/inquiries` | `trip.inquiries` | — |
| Tours | TourBookingModal: booking | POST `/we-travel/api/v1/public/bookings` | `bookings`, lead `booking_participants` | user email CI-unique |
| Brevo | Public contact / subscribe | POST `/brevo/api/v1/public/contacts`, `/subscribe` | `brevo.contacts` | CI-unique |
| Admin | CRM contact create / edit | POST/PUT `/we-travel/api/v1/contacts` | `we_travel.contacts` | 409 (CI) |
| Admin | Inquiry edit | PUT `/api/v1/trip/inquiries/{id}` | `trip.inquiries` | 409 if it would create a 2nd Club application |
| Admin | Staff invite / user edit | `/we-travel/api/v1/users/invite`, PUT `/users/{id}` | `we_travel.users` | 400 "already registered" (now CI) |
| Admin | Trip wizard: Trip ID | POST/PUT `/we-travel/api/v1/trips` | `we_travel.trips.trip_ref` | 409 (CI + trim, DB-enforced) |
| Admin | Discount codes | POST `/we-travel/api/v1/payments/discounts`, `/portal/discounts` | `we_travel.discounts` | 400 "already exists" (now CI) |

### Validation gaps found in the frontends

- Errors were swallowed with success shown anyway:
  - Club, being fixed by the club agent.
  - Chatbot.
  - Newsletter, where both calls are caught in `api.ts`. This is acceptable now that the endpoint is idempotent.
  - Tours locked quote.
  - Tours manual-bank booking (`Promise.allSettled`).
- **Trips `apiFetch` turns an object `detail` into "[object Object]".** A patch is provided (section 8) and is required for the Club 409 message.
- `friendlyError` hides any message containing a 3-digit number, such as "at most 150 characters".
- There was no `maxLength` anywhere on the booking forms. **Fixed** in `book.$slug.tsx`, `MotBookingWizard.tsx` and `TourBookingModal.tsx`.
- The booking page compared the confirm-email case-sensitively. **Fixed** to ignore case and blanks.
- Discount codes are normalised differently by different forms (uppercase / trim / neither). Lookups are now case-insensitive.
- The tours register sends no OTP while the trips register does.
- The admin per-trip discount has no error handling.

---

## 5. Changes made (constraints)

Module: `backend/we_travel_service/app/unique_constraints_021226.py`. It runs at startup from the root `main.py` (production), after every `create_all` including Brevo's, and from `we_travel_service/app/app.py`.

How it runs:

- One transaction per statement, with `SET LOCAL lock_timeout = '5s'`.
- Idempotent (`CREATE UNIQUE INDEX IF NOT EXISTS`).
- Schema-qualified.
- **It never deletes or modifies a row.**

### Planned rules and their skip conditions

| Index / rule | Definition | Skipped (with warning) when |
|---|---|---|
| `uq_trip_inquiries_club_email_ci` | `trip.inquiries (lower(btrim(email))) WHERE lower(btrim(coalesce(inquiry_type,''))) = 'club membership application' OR lower(btrim(coalesce(destination,''))) = 'club membership'` | an email has 2+ Club applications |
| `uq_trip_newsletter_email_ci` | `trip.newsletter_subscriptions (lower(btrim(email)))` | an email is subscribed twice in different case / blanks |
| `uq_we_travel_trips_trip_ref_ci` | `we_travel.trips (lower(btrim(trip_ref))) WHERE trip_ref non-blank` | two Trip IDs differ only by case / blanks |
| `uq_we_travel_users_email_ci` | `we_travel.users (lower(btrim(email))) WHERE email non-blank` | two accounts differ only by case |
| `uq_we_travel_contacts_email_ci` | `we_travel.contacts (lower(btrim(email))) WHERE email non-blank` | the CRM has duplicate contacts (likely after old imports) |
| `uq_brevo_contacts_email_ci` | `brevo.contacts (lower(btrim(email)))` | marketing duplicates differing by case |
| `uq_we_travel_discounts_code_ci` | `we_travel.discounts (lower(btrim(code))) WHERE code non-blank` | `SUMMER` and `summer` both exist |
| `uq_we_travel_payments_idempotency_key` | `we_travel.payments (idempotency_key) WHERE NOT NULL` | a key is repeated |
| `uq_we_travel_mot_bookings_reference` | `we_travel.mot_bookings (reference) WHERE NOT NULL` | a reference is repeated |
| NOT NULL `we_travel.booking_participants.booking_id` | `ALTER … SET NOT NULL` | a traveller row has no booking |
| **Model drift** (75 sets) | plain `UNIQUE` for each column set the models declare (`uq_<schema>_<table>_<cols>`) | duplicates exist, or an equivalent unique index already exists (then it is "present") |

The model drift rule matters most for `we_travel.blog_posts.wp_post_id` and `we_travel.contacts.crm_contact_id`. Both were added by ALTER, so production has no unique on them.

### Why not `CREATE INDEX CONCURRENTLY`

- It cannot run inside a transaction, and every step here runs in `engine.begin()`.
- A failed concurrent build leaves an **INVALID** index. `IF NOT EXISTS` would then treat that index as present, so the rule would silently never be enforced.
- The tables are small (hundreds to a few thousand rows), so a plain build takes milliseconds.
- `lock_timeout` prevents a busy table from stalling startup: the step is skipped and retried at the next start.

### Application rules that match the indexes (409 instead of 500)

**trip-service**

- `create_inquiry`: Club pre-check, plus `IntegrityError` on the club index → **409 contract**. The check runs before anything is written, so there are no emails, CRM sync, webhook or newsletter side effects.
- `update_inquiry` (admin): the same rule, returned as a 409 with a string detail.
- `create_newsletter_subscription`: case-insensitive lookup; an `IntegrityError` race returns the existing row (idempotent).

**we_travel**

- `UserCRUD.get_by_email`: exact match first, then case-insensitive. This covers register, login, invite, user edit, and the public booking customer (`public_bookings._get_or_create_guest`).
- `ContactCRUD.create/update`: `IntegrityError` → 409. The routers already pre-check case-insensitively.
- `DiscountCRUD.get_by_code` is case-insensitive; `create`'s race → 400 "Discount code already exists".
- `TripCRUD.trip_ref_owner` uses `lower(trim())`, exactly like the index. `create`'s unique-slug race → 409 (it used to be a bare 500).

**brevo**

- `identity.resolve_or_create_contact` matches `we_travel.contacts` and `brevo.contacts` case-insensitively, so it no longer creates duplicates of mixed-case imports.
- `ContactCRUD.get_by_email` is case-insensitive.

**Models (documentation + correctness)**

- Comments on every indexed column.
- `booking_participants.booking_id` is `nullable=False`.
- `trip.inquiries.phone` is `nullable=True`, matching the DB.

**Club ↔ contact link**

- Club applications are linked to their contact (`inquiry.brevo_contact_id`) and tagged `club_applicant`.
- No passport automation was added: application is not approval.

---

## 6. API contract

POST `/api/v1/trip/inquiries` is a Club application when `inquiryType` is "Club Membership Application" (case-insensitive) **or** `destination` is "Club Membership". If the normalised email (`trim`, lowercase) already has one, the response is:

```
HTTP 409
{"detail": {"code": "club_already_registered",
            "message": "This email address is already registered for the Architecture Trips Club."}}
```

A 409 has no side effects:

- no inquiry row
- no confirmation or team email
- no Brevo/CRM sync or tag
- no webhook
- no newsletter row

Every other inquiry type may repeat for the same email.

PUT `/api/v1/trip/inquiries/{id}` (admin) returns 409 with `detail` = the message string when the edit would create a second Club application.

POST `/api/v1/trip/newsletter` is **idempotent**: always 201 `{"status": "subscribed"}`, with one row per email ignoring case. Only the first subscription sends the welcome email.

---

## 7. Deploy

1. **Before deploying**, on the server (read-only; prints duplicates / NULLs / orphans with row ids, emails masked):

   ```
   python backend/we_travel_service/scripts/report_duplicates_021226.py
   ```

   Exit code 1 means at least one rule will be SKIPPED. Use `--show-emails` to see the actual addresses and `--samples 50` for more groups.

2. Deploy the backend and restart. The log shows, for each rule:
   - `Unique constraints 02/12: created …`, or
   - `[Warning] … SKIPPED … the data has N duplicate group(s)`,
   - and then a summary line.

3. For each SKIPPED rule, merge the listed rows by hand. The ids are in the report. Typical cases are a contact imported twice, or a Club application submitted twice. Then restart: the next start creates the index. Until then the **application rule still applies**: the Club 409 and newsletter idempotency work without the index.

4. Then deploy the frontends. Apply the trips `api.ts` patch so the Club page shows the 409 message.

Rollback is safe. The indexes can be dropped with `DROP INDEX we_travel.uq_…` (no data involved). The NOT NULL can be undone with `ALTER TABLE we_travel.booking_participants ALTER COLUMN booking_id DROP NOT NULL`.

---

## 8. Patches for files owned by other agents

`client-feedback-021226` trips `src/lib/api.ts`: `apiFetch` keeps the structured `detail.message`, `code` and the HTTP status. It is **required** for the Club 409 to reach the visitor: the message contains "already registered", which `classifyClubSubmitError` matches.

The patch file is `C:\Users\Hirelexa\AppData\Local\Temp\claude\24a45802dd098590\caebe365-df45-423a-a844-1813e4cedb52\scratchpad\db\patches\trips-api-apiFetch-structured-detail.patch`. It was checked with `git apply --check` against the current working copy.

No change is needed in `club.tsx` (the club agent already classifies 409), `contact.tsx` (Passport repeats are allowed), or `Footer.tsx` (it has no form).

---

## 9. Recommendations / decisions for the client

1. **Club membership and Passport.** Today the Club is just an enquiry, with no member record or membership number. Recommended design (a separate project):
   - `trip.club_members` (id, `membership_number` UNIQUE from a sequence, email UNIQUE `lower(btrim)`, `application_inquiry_id` UNIQUE FK → `trip.inquiries`, `we_travel_contact_id` FK, `brevo_contact_id`, `status` applied/approved/declined/cancelled, `approved_at/by`, `passport_code` UNIQUE, timestamps).
   - `trip.passport_stamps` (member FK, trip FK, booking FK, `stamped_at`, UNIQUE(member, booking)).
   - Backfill from the oldest Club application per email.
   - The admin approves → membership number + passport. Stamps come automatically from paid bookings.
2. **Passport registrations** may repeat per email; the count is in the report. Decide whether they should become unique once the Passport is a Club benefit.
3. **Merge duplicate CRM / marketing contacts** listed by the report, so the CI indexes can be created.
4. **Two login stores** (`auth.users` for the website, `we_travel.users` for bookings and admin). Recommend one identity table.
5. **Foreign keys missing in production** on `bookings.package_id` / `discount_id`; orphans are counted in the report. Adding them changes delete behaviour (trip-package deletion), so it is not done automatically.
6. One ISO **language** code per table; a dedicated **form/source** column instead of overloading `destination`.
7. The MOT reference has 6 hex chars (16.7 M values). A collision now fails the checkout instead of duplicating the reference. Recommend a retry loop in `mot_service._gen_reference` (that file was outside this round's ownership).
