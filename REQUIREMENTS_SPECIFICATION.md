# Software Requirements Specification (SRS)
## Artchitectours — Architectural Travel Portal & Management System

**Document Version:** 1.0.0  
**Date:** August 2026  
**Status:** Approved / Active Baseline  
**Project:** Artchitectours Grid Journey  

---

## Table of Contents

1. [Introduction](#1-introduction)
Intro
   - 1.1 [Purpose](#11-purpose)
   - 1.2 [Scope](#12-scope)
   - 1.3 [Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
   - 1.4 [Target Audience & User Personas](#14-target-audience--user-personas)
   - 1.5 [Document Conventions & Standards](#15-document-conventions--standards)
2. [Overall Description](#2-overall-description)
   - 2.1 [Product Perspective](#21-product-perspective)
   - 2.2 [Product Functions Overview](#22-product-functions-overview)
   - 2.3 [User Classes and Roles](#23-user-classes-and-roles)
   - 2.4 [Operating Environment](#24-operating-environment)
   - 2.5 [Design & Implementation Constraints](#25-design--implementation-constraints)
   - 2.6 [Assumptions and Dependencies](#26-assumptions-and-dependencies)
3. [System Architecture & Data Flow](#3-system-architecture--data-flow)
   - 3.1 [Architectural Topology](#31-architectural-topology)
   - 3.2 [Realtime Event Invalidation Architecture](#32-realtime-event-invalidation-architecture)
4. [Specific Functional Requirements](#4-specific-functional-requirements)
   - 4.1 [Module 1: Design System & Core Shell](#41-module-1-design-system--core-shell)
   - 4.2 [Module 2: Home Page & Discovery Hub](#42-module-2-home-page--discovery-hub)
   - 4.3 [Module 3: Destinations & Regional Catalog](#43-module-3-destinations--regional-catalog)
   - 4.4 [Module 4: Trips Directory & Next Departures](#44-module-4-trips-directory--next-departures)
   - 4.5 [Module 5: 3-Column Trip Detail & Itinerary Matrix](#45-module-5-3-column-trip-detail--itinerary-matrix)
   - 4.6 [Module 6: Trip Customization & Configurator](#46-module-6-trip-customization--configurator)
   - 4.7 [Module 7: Customer Authentication & Authorization](#47-module-7-customer-authentication--authorization)
   - 4.8 [Module 8: Booking & Payment Processing](#48-module-8-booking--payment-processing)
   - 4.9 [Module 9: Editorial & Corporate Content](#49-module-9-editorial--corporate-content)
   - 4.10 [Module 10: Inquiries, Passport Loyalty & Newsletter](#410-module-10-inquiries-passport-loyalty--newsletter)
   - 4.11 [Module 11: Realtime Synchronization Engine](#411-module-11-realtime-synchronization-engine)
5. [External Interface Requirements](#5-external-interface-requirements)
   - 5.1 [User Interface (UI/UX) Specifications](#51-user-interface-uiux-specifications)
   - 5.2 [Hardware Interfaces](#52-hardware-interfaces)
   - 5.3 [Software & Third-Party API Interfaces](#53-software--third-party-api-interfaces)
   - 5.4 [Communications Interfaces](#54-communications-interfaces)
6. [Data Models & Schema Specifications](#6-data-models--schema-specifications)
7. [Non-Functional Requirements (NFRs)](#7-non-functional-requirements-nfrs)
   - 7.1 [Performance & Scalability](#71-performance--scalability)
   - 7.2 [Security & Privacy](#72-security--privacy)
   - 7.3 [Reliability, Resilience & Fault Tolerance](#73-reliability-resilience--fault-tolerance)
   - 7.4 [Usability & Accessibility](#74-usability--accessibility)
   - 7.5 [Maintainability & Code Quality](#75-maintainability--code-quality)
8. [Acceptance Criteria & Verification Matrix](#8-acceptance-criteria--verification-matrix)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) document details the complete functional, non-functional, interface, and architectural requirements for the **Artchitectours** web application. It serves as the single source of truth for software engineers, UX/UI designers, QA engineers, project managers, and client stakeholders.

### 1.2 Scope
Artchitectours is a specialized travel agency platform founded in 2005, delivering architect-curated journeys, academic study tours, corporate expeditions, and thematic itineraries. The web application encompasses:
- Responsive, high-performance Server-Side Rendered (SSR) web client.
- Dynamic itinerary discovery via interactive geographical plotting and a 12-month departure calendar matrix.
- Comprehensive 3-column reference trip detail engine with interactive day-by-day schedule, photo hover triggers, hotel rankings, and inclusions/exclusions.
- User authentication and gated booking pipeline integrating Stripe.js (credit card and bank payments).
- CMS-managed pages (Home, About, Services, Contact) with fallback static datasets.
- Event-driven Realtime synchronization with backend CRM microservices via Server-Sent Events (SSE).

### 1.3 Definitions, Acronyms, and Abbreviations
| Term / Acronym | Definition |
| :--- | :--- |
| **SRS** | Software Requirements Specification |
| **SSR** | Server-Side Rendering (via TanStack Start / Nitro runtime) |
| **SSE** | Server-Sent Events (unidirectional push from server to browser) |
| **CRM** | Customer Relationship Management (backend WeTravel / Trip services) |
| **JWT** | JSON Web Token (used for bearer authentication) |
| **OKLCH** | Cylindrical color model offering perceptually uniform palette rendering |
| **PCI-DSS** | Payment Card Industry Data Security Standard (handled via Stripe Elements) |
| **CSR** | Corporate Social Responsibility |

### 1.4 Target Audience & User Personas

1. **Architecture Professional / Enthusiast (Primary)**
   - *Goal*: Browse curated architectural itineraries, evaluate architectural milestones and private studio access, check hotel standards, and reserve spots with custom dates.
2. **Academic Institution / Professor**
   - *Goal*: Review student group study tours valid for university academic credits, examine logistics, and request custom group quotations.
3. **Corporate Organizer / Architecture Firm**
   - *Goal*: Organize bespoke seminar and workshop travel for team development, client relationship enhancement, and continuing professional education.
4. **Agency Administrator / Content Editor**
   - *Goal*: Manage trip dates, pricing, marketing copy, and testimonials from the backend CRM, expecting instant live reflection across the client portal without manual client refresh.

### 1.5 Document Conventions & Standards
- **Requirement IDs**: Categorized as `REQ-FUNC-[MODULE]-[NUM]` for functional requirements and `REQ-NFR-[CATEGORY]-[NUM]` for non-functional requirements.
- **Priority Levels**:
  - **M (Must Have)**: Critical for baseline production operation.
  - **S (Should Have)**: High priority, core feature.
  - **C (Could Have)**: Desirable enhancement.

---

## 2. Overall Description

### 2.1 Product Perspective
The system operates as an edge-ready, full-stack SSR application built on **TanStack Start**, **React 19**, and **Tailwind CSS v4**. It interfaces with a distributed backend comprising `we_travel_service`, `trip_service`, `auth_service`, `brevo_service`, and Stripe APIs.

```text
+-------------------------------------------------------------------------+
|                              CLIENT BROWSER                             |
|  [ Modernist Architectural Grid UI | Monospace Typography | SSE Client ]|
+------------------------------------+------------------------------------+
                                     |
                                HTTPS / SSE
                                     |
+------------------------------------v------------------------------------+
|                         TANSTACK START (SSR)                            |
|  - Nitro Engine Runtime / Server Functions (createServerFn)             |
|  - CSRF & Catastrophic Error Middlewares                                |
|  - In-Memory Data Mapping & Sanitization (sanitizeProgramText.ts)       |
+-------------------+--------------------+-------------------+------------+
                    |                    |                   |
                    v                    v                   v
+-----------------------+ +----------------------+ +----------------------+
|   we_travel_service   | |     trip_service     | |     auth_service     |
| - Tours & Departures  | | - Inquiries          | | - Customer Register  |
| - CMS Content         | | - Newsletter Sync    | | - JWT Token Issuance |
| - Bookings & Payment  | +----------------------+ | - Customer Profile   |
| - SSE Stream Server   |                          +----------------------+
+-----------------------+
```

### 2.2 Product Functions Overview
- **Geographic Exploration**: Plotted interactive world map pins reflecting real tour coordinates.
- **Departure Matrix**: 12-month calendar grid reflecting open scheduled packages and proposed departures.
- **Multi-Region Navigation**: Destination categorization across 5 geographic regions.
- **Deep Trip Itinerary Visualization**: Detailed daily itineraries with contextual imagery, hotel ratings, and downloadable terms.
- **Interactive Trip Configurator**: Dynamic customization of departures, accommodation tiers, and transportation modes.
- **Secure Gated Checkout**: End-to-end booking flow with Stripe card and bank transfer support.
- **Automated CRM & Marketing Sync**: Automatic two-way sync with Brevo CRM and backend inquiry pipelines.
- **Live State Invalidation**: Seamless cache updates via Server-Sent Events without page reloads.

### 2.3 User Classes and Roles
- **Anonymous Visitor**: Can explore all trips, itineraries, destinations, services, reviews, and submit contact/newsletter inquiries.
- **Authenticated Customer**: Can book tours, enter traveler details, complete payments, view reservation confirmations, and access customized proposals.
- **System Administrator (Backend)**: Manages trip content, prices, schedules, and reviews via CRM endpoints.

### 2.4 Operating Environment
- **Client Platforms**: Modern desktop and mobile web browsers (Chromium 100+, Firefox 100+, Safari 15+, Edge 100+).
- **Server Runtime**: Node.js 20+ / Bun runtime on Linux/Windows/Cloudflare Nitro targets.
- **Display Resolution**: Responsive design targeting viewports from 320px (mobile) to 2560px+ (ultra-wide desktop).

### 2.5 Design & Implementation Constraints
- **Aesthetic Guidelines**: Adhere to the editorial architectural design system (warm off-white `--paper`, near-black `--ink`, vibrant `--coral`, and pale blueprint `--paleblue`).
- **Typography**: Strictly use `JetBrains Mono` as the primary font across all headings, badges, body text, and tables.
- **SSR Hydration Safety**: Avoid SSR/Client hydration mismatches by isolating client-only browser storage (`localStorage`) inside post-hydration lifecycle hooks.
- **No Direct Mutation of Lovable Git History**: Maintain clean, non-destructive commits compatible with Lovable deployment sync.

---

## 3. System Architecture & Data Flow

### 3.1 Architectural Topology
```mermaid
graph TD
    subgraph Frontend [Client & SSR Tier]
        AppShell[Root Layout & Shell __root.tsx]
        Router[TanStack File Router]
        ServerFn[TanStack Server Functions api.ts]
        RealtimeSub[SSE Subscriber realtime.ts]
    end

    subgraph Backends [Microservices Architecture]
        WeTravel[we_travel_service :8000/we-travel]
        TripSvc[trip_service :8007/api/v1/trip]
        AuthSvc[auth_service :8000/api/v1/auth]
        Brevo[brevo_service :8000/brevo/api/v1]
        StripeGateway[Stripe Payment Gateway]
    end

    AppShell --> Router
    Router --> ServerFn
    ServerFn -->|Tours, CMS, Bookings| WeTravel
    ServerFn -->|Inquiries, Newsletter| TripSvc
    ServerFn -->|Marketing Sync| Brevo
    Router -->|Client Auth| AuthSvc
    Router -->|Payment Tokens| StripeGateway
    WeTravel -.->|SSE Stream /realtime/stream| RealtimeSub
    RealtimeSub -->|router.invalidate| Router
```

### 3.2 Realtime Event Invalidation Architecture
The client connects to `GET /we-travel/realtime/stream` on mount. When administrative modifications occur:
1. Event received: `trip.created`, `trip.updated`, `trip.deleted`, `booking.created`, `destination.updated`, `review.updated`, `availability.updated`.
2. The SSE handler filters for relevant event types using `TRIP_RELATED_EVENTS`.
3. TanStack Router executes `router.invalidate()`, refetching active route loaders and updating the view immediately.

---

## 4. Specific Functional Requirements

### 4.1 Module 1: Design System & Core Shell
- **REQ-FUNC-SHELL-01 [Priority: M]**: The system shall render a persistent `PageFrame` comprising a top ticker marquee, collapsible vertical navigation sidebar, main content pane, and editorial footer.
- **REQ-FUNC-SHELL-02 [Priority: M]**: The top `HeaderMarquee` shall support two distinct themes: `"paper"` (black text on off-white background) and `"coral"` (white text on coral background).
- **REQ-FUNC-SHELL-03 [Priority: S]**: The `VerticalNav` component shall provide collapsible multi-level navigation on desktop viewports (`md` and above) and persist state to `localStorage` under `nav-collapsed`.
- **REQ-FUNC-SHELL-04 [Priority: S]**: On mobile viewports, navigation shall collapse into a sticky top bar with an accordion drawer menu.
- **REQ-FUNC-SHELL-05 [Priority: C]**: The application shall implement `usePageZoom` to dynamically compute document zoom scaling based on display density and viewport dimensions.

### 4.2 Module 2: Home Page & Discovery Hub
- **REQ-FUNC-HOME-01 [Priority: M]**: The Home route (`/`) shall fetch and display dynamic CMS content for the Hero section, falling back to default editorial copy when CMS is unavailable.
- **REQ-FUNC-HOME-02 [Priority: M]**: The `MapSection` shall render an equirectangular dotted world map canvas and plot all active trips dynamically based on centroid coordinates calculated in `countryToMapPosition()`.
- **REQ-FUNC-HOME-03 [Priority: S]**: Hovering over a map pin or calendar card shall trigger bidirectional highlighting through `MapHighlightContext`, presenting a popover preview card with trip image, title, departure month, and status.
- **REQ-FUNC-HOME-04 [Priority: M]**: The `CalendarGrid` shall parse all trip departure timestamps and organize upcoming packages into a chronological 12-month matrix (`JAN` through `DEC`).
- **REQ-FUNC-HOME-05 [Priority: S]**: The calendar grid shall differentiate between **Scheduled Open Travel Packages** (with confirmed dates and direct booking links) and **Proposed Architecture Trips** (upcoming itineraries in curation).

### 4.3 Module 3: Destinations & Regional Catalog
- **REQ-FUNC-DEST-01 [Priority: M]**: The Destinations route (`/destinations`) shall aggregate all available tours into 5 geographic regions:
  1. *European Architecture*
  2. *Mediterranean-European Architecture*
  3. *America*
  4. *Asia and Oceania*
  5. *Africa and Middle East*
- **REQ-FUNC-DEST-02 [Priority: S]**: Each region tile shall display an authentic architectural banner image, real-time trip count badge, and smooth zoom hover effects.
- **REQ-FUNC-DEST-03 [Priority: M]**: Clicking a destination region tile shall navigate to `/trips?region={region-slug}`, displaying only tours belonging to that region.

### 4.4 Module 4: Trips Directory & Next Departures
- **REQ-FUNC-TRIP-01 [Priority: M]**: The Trips index (`/trips`) shall render tours categorized under numbered regional headers (`01`, `02`, etc.) with responsive 4-column cards.
- **REQ-FUNC-TRIP-02 [Priority: S]**: The Next Departures route (`/trips/next-departures`) shall query exclusively tours with status `"Open"` and present a focused grid with alternating floating price badges.
- **REQ-FUNC-TRIP-03 [Priority: M]**: Every trip card shall present hero photography, destination title, country, date string, and pricing status (`"On request"` or formatted currency amount).

### 4.5 Module 5: 3-Column Trip Detail & Itinerary Matrix
- **REQ-FUNC-DETAIL-01 [Priority: M]**: The Trip Detail route (`/trips/$slug`) shall render a 3-column reference layout:
  - **Column 1 (Sticky Sidebar)**: Hero image, destination, country, departure selector, price display, duration, participants limit, and primary `"Register to this trip"` CTA.
  - **Column 2 (Tabbed Matrix)**: Dedicated tabbed interface hosting 5 distinct panels:
    1. `PROGRAM`: Day-by-day itinerary schedule with dates, titles, sanitized paragraphs, and photo hover triggers.
    2. `HIGHLIGHTS`: Curated list of architectural landmarks, private studio visits, and exclusive access points.
    3. `HOTELS`: Recommended accommodations with hotel name, location, price tier, and star ratings.
    4. `PRICE / TERMS`: Detailed lists of Included services, Not Included items, Booking Conditions, and Cancellation policies.
    5. `ADD ONS`: Optional itinerary excursions and extensions.
  - **Column 3 (Gallery & Media Preview)**: Sticky media panel displaying active day photos upon hover, fallback gallery thumbnails, and architectural context images.
- **REQ-FUNC-DETAIL-02 [Priority: S]**: Program day markup shall be cleansed through `sanitizeAndFormatParagraphs()` and `cleanRawMarkup()` to prevent HTML corruption and remove raw escaped tags.
- **REQ-FUNC-DETAIL-03 [Priority: M]**: The bottom of the trip detail page shall render a `"More Departures"` recommendation grid excluding the currently viewed trip.

### 4.6 Module 6: Trip Customization & Configurator
- **REQ-FUNC-CUSTOM-01 [Priority: S]**: The `/create-trip` route shall allow users to select any destination from a drop-down selector and load its live configuration into the 3-column layout.
- **REQ-FUNC-CUSTOM-02 [Priority: S]**: Users shall be able to toggle departure dates, preview hotel options, and transition directly into the checkout pipeline with customized query parameters.

### 4.7 Module 7: Customer Authentication & Authorization
- **REQ-FUNC-AUTH-01 [Priority: M]**: The system shall enforce customer authentication prior to submitting trip booking orders.
- **REQ-FUNC-AUTH-02 [Priority: M]**: The registration form (`/register`) shall enforce password validation rules:
  - Minimum length: 8 characters.
  - At least one uppercase letter (`[A-Z]`).
  - At least one lowercase letter (`[a-z]`).
  - At least one numerical digit (`[0-9]`).
- **REQ-FUNC-AUTH-03 [Priority: M]**: Upon successful registration, the client shall automatically authenticate the user by acquiring JWT tokens without requiring a separate login step.
- **REQ-FUNC-AUTH-04 [Priority: M]**: Auth state (`access_token`, `refresh_token`, and user profile) shall be securely persisted in `localStorage` under `artchitectours.customer_auth`.
- **REQ-FUNC-AUTH-05 [Priority: S]**: Unauthenticated users attempting to access `/book/:slug` shall be presented with an authentication notice directing them to `/login?redirect=/book/:slug` or `/register?redirect=/book/:slug`.

### 4.8 Module 8: Booking & Payment Processing
- **REQ-FUNC-BOOK-01 [Priority: M]**: The booking route (`/book/$slug`) shall render the tour summary, selected departure date selector, traveler count input, and payment method selector.
- **REQ-FUNC-BOOK-02 [Priority: M]**: The system shall integrate **Stripe Elements** (`CardElement`) with custom styling conforming to the architectural design palette.
- **REQ-FUNC-BOOK-03 [Priority: M]**: The booking pipeline shall support two payment methods:
  1. `card`: Credit/Debit card processed via Stripe `PaymentIntent`.
  2. `bank`: Direct wire/bank transfer generating an invoice reference.
- **REQ-FUNC-BOOK-04 [Priority: M]**: Submitting a booking shall execute `createBooking()`, attaching the customer's Bearer JWT in the `Authorization` header.
- **REQ-FUNC-BOOK-05 [Priority: M]**: For card payments, the client shall confirm the card payment with Stripe using the returned `clientSecret`, followed by calling `confirmBookingPayment()` to mark the booking confirmed.
- **REQ-FUNC-BOOK-06 [Priority: S]**: Upon completion, the UI shall transition to an order confirmation screen presenting the unique Booking Reference ID and instructions.

### 4.9 Module 9: Editorial & Corporate Content
- **REQ-FUNC-EDIT-01 [Priority: M]**: The About Us route (`/about`) shall display:
  - Agency background & architectural focus since 2005.
  - Live site statistics (Countries Visited, Clients per Year) via `/site-stats`.
  - Corporate Social Responsibility (CSR) tabbed modules (UNICEF partnership and CO₂ offset certification).
  - Client reviews & testimonials fetched from `/site-reviews`.
- **REQ-FUNC-EDIT-02 [Priority: M]**: The Services route (`/services`) shall outline three core service streams: Group Study Trips, Thematic Custom Itineraries, and Corporate Journeys.

### 4.10 Module 10: Inquiries, Passport Loyalty & Newsletter
- **REQ-FUNC-INQ-01 [Priority: M]**: The Contact route (`/contact`) shall provide an inquiry submission form capturing first name, last name, email, phone, destination, group size, inquiry type, language, and message.
- **REQ-FUNC-INQ-02 [Priority: S]**: The system shall display the **Artchitectours Passport** discount loyalty scale (tiered 5% to 20% discounts based on trip frequency).
- **REQ-FUNC-INQ-03 [Priority: M]**: Newsletter subscriptions and contact inquiries shall execute a non-blocking background synchronization with Brevo CRM (`syncContactToBrevo`).

### 4.11 Module 11: Realtime Synchronization Engine
- **REQ-FUNC-RT-01 [Priority: S]**: The browser shall establish an SSE connection to `/we-travel/realtime/stream` upon application load.
- **REQ-FUNC-RT-02 [Priority: S]**: The connection shall automatically handle disconnections with an exponential or 3-second reconnect timer (`RECONNECT_DELAY_MS = 3000`).
- **REQ-FUNC-RT-03 [Priority: S]**: Incoming events matching `TRIP_RELATED_EVENTS` shall trigger `router.invalidate()`, updating all loader caches without full-page reloads.

---

## 5. External Interface Requirements

### 5.1 User Interface (UI/UX) Specifications
- **Design System Tokens**:
  - Color Tokens: `--paper` (Base), `--ink` (Foreground/Borders), `--coral` (Accents/CTAs), `--paleblue` (Subtle selection highlights).
  - Borders: 1px solid `var(--ink)` (No rounded bubble cards; strict geometric grid).
  - Typography: `JetBrains Mono`, monospace font weights 400, 600, 700, 800.
- **Responsive Layout Breakpoints**:
  - `sm`: 640px (2-column grids)
  - `md`: 768px (Sidebar nav visible, desktop layout enabled)
  - `lg`: 1024px (4-column trip catalogs)
  - `xl`: 1280px+ (Max container constraint with dynamic margin balancing)

### 5.2 Hardware Interfaces
- No direct hardware interface requirements. Standard touch, mouse, and keyboard input across desktop and mobile devices.

### 5.3 Software & Third-Party API Interfaces

| Service Name | Protocol / Format | Purpose | Endpoints Used |
| :--- | :--- | :--- | :--- |
| **WeTravel Service** | REST / JSON | Tours, bookings, site stats, CMS | `GET /tours`, `GET /tours/:slug`, `POST /bookings`, `POST /bookings/confirm-payment`, `GET /site-stats`, `GET /cms/pages/:slug` |
| **Trip Service** | REST / JSON | Inquiries & Newsletter | `POST /inquiries`, `POST /newsletter` |
| **Auth Service** | REST / JSON | Customer Identity & JWT | `POST /api/v1/auth/register`, `POST /api/v1/auth/token`, `GET /api/v1/auth/me` |
| **Brevo CRM Service** | REST / JSON | Lead & Contact Sync | `POST /public/contacts`, `POST /public/subscribe` |
| **Stripe API** | HTTPS / SDK | Payment tokenization & confirmation | `stripe.confirmCardPayment()` via Stripe.js |
| **SSE Stream Server** | HTTP / EventSource | Live event distribution | `GET /we-travel/realtime/stream` |

### 5.4 Communications Interfaces
- **Protocol**: HTTPS (TLS 1.3) for all client-to-server and server-to-microservice traffic.
- **Data Exchange**: Strict UTF-8 JSON payloads with `Content-Type: application/json`.
- **Streaming**: Server-Sent Events with `text/event-stream`.

---

## 6. Data Models & Schema Specifications

### 6.1 Core TypeScript Interfaces

```typescript
// 1. Trip Model
export type Trip = {
  slug: string;
  destination: string;
  country: string;
  image: string;
  month: string;
  dates: string;
  departureDate?: string;
  returnDate?: string;
  price: string;
  status: "Open" | "Sold Out" | "Guaranteed" | "Completed" | "Planning";
  duration?: string;
  participants?: string;
  highlightsTag?: string;
  intro?: string;
  program: ProgramDay[];
  highlights: string[];
  hotels: HotelItem[];
  transport?: TransportOption[];
  bookingConditions: string[];
  cancellation: string[];
  included: string[];
  notIncluded: string[];
  addons: string[];
  gallery: string[];
  map?: { x: number; y: number };
  departures: DepartureSlot[];
};

// 2. Program Day Model
export type ProgramDay = {
  date: string;
  title: string;
  body: string;
  images?: string[];
};

// 3. Hotel Item Model
export type HotelItem = {
  title: string;
  image?: string | null;
  location?: string | null;
  price?: string | null;
  rating?: string | null;
};

// 4. Booking Payload Model
export type BookingPayload = {
  tripSlug: string;
  name: string;
  email: string;
  phone: string;
  travelers: number;
  paymentMethod: "card" | "bank";
  paymentToken?: string;
  tourId?: string;
  departureDate?: string;
  authToken?: string;
};

// 5. Customer Authentication Model
export type CustomerUser = {
  email: string;
  first_name: string;
  last_name: string;
};

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
};
```

---

## 7. Non-Functional Requirements (NFRs)

### 7.1 Performance & Scalability
- **REQ-NFR-PERF-01**: Initial SSR document delivery time shall be under 500ms under standard network conditions.
- **REQ-NFR-PERF-02**: First Contentful Paint (FCP) shall occur within 1.2s on desktop and 2.0s on 4G mobile networks.
- **REQ-NFR-PERF-03**: All image assets shall employ responsive `srcset` or `width`/`height` dimensions and native `loading="lazy"` to prevent Cumulative Layout Shift (CLS score < 0.1).

### 7.2 Security & Privacy
- **REQ-NFR-SEC-01**: All customer passwords shall be validated client-side and hashed using standard cryptographic algorithms (e.g. bcrypt/argon2) by `auth_service`.
- **REQ-NFR-SEC-02**: All state-modifying server function requests shall pass through `createCsrfMiddleware()` in `src/start.ts`.
- **REQ-NFR-SEC-03**: Payment credentials (credit card numbers, CVCs) shall never touch the application server directly; card data is tokenized exclusively within Stripe PCI-DSS Level 1 compliant iframes.
- **REQ-NFR-SEC-04**: Raw HTML content from backend tour descriptions and itinerary notes shall be sanitized using `cleanRawMarkup()` to prevent Cross-Site Scripting (XSS).

### 7.3 Reliability, Resilience & Fault Tolerance
- **REQ-NFR-REL-01**: In the event of backend API downtime, the application shall gracefully degrade by rendering fallback static catalog data from `src/data/trips.ts`.
- **REQ-NFR-REL-02**: Catastrophic SSR rendering failures shall be captured by `src/server.ts` and `src/lib/error-page.ts`, rendering an error recovery page rather than dropping the HTTP connection.
- **REQ-NFR-REL-03**: The SSE client shall automatically reconnect upon network drops without leaking memory or throwing unhandled browser exceptions.

### 7.4 Usability & Accessibility
- **REQ-NFR-ACC-01**: All interactive UI elements (buttons, links, inputs, popovers) shall support standard keyboard navigation (`Tab`, `Enter`, `Escape`, `Space`).
- **REQ-NFR-ACC-02**: Headings shall follow a logical hierarchy (`h1` through `h4`) with proper ARIA attributes on modals, tabs, and collapsible sidebars.
- **REQ-NFR-ACC-03**: Color contrast between foreground text and backgrounds shall meet WCAG 2.1 AA standards (minimum contrast ratio of 4.5:1 for normal text).

### 7.5 Maintainability & Code Quality
- **REQ-NFR-MAINT-01**: Strict TypeScript type checking must pass with zero compiler errors (`tsc --noEmit`).
- **REQ-NFR-MAINT-02**: All source files shall adhere to Prettier formatting and ESLint rules defined in `eslint.config.js`.

---

## 8. Acceptance Criteria & Verification Matrix

| Req ID | Requirement Summary | Verification Method | Pass / Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **REQ-FUNC-HOME-02** | Plotted Map Coordinates | Visual / Functional | Map pins appear on correct coordinates; hovering a pin highlights corresponding calendar tile. |
| **REQ-FUNC-DETAIL-01** | 3-Column Itinerary Hub | Functional Test | Selecting tabs (Program, Highlights, Hotels, Terms, Addons) switches panel content without page jump. |
| **REQ-FUNC-AUTH-02** | Password Complexity | Automated / Unit | Passwords with `< 8` chars or missing uppercase/lowercase/digits fail with immediate user feedback. |
| **REQ-FUNC-BOOK-04** | Auth-Gated Booking | Integration Test | Booking fails or redirects if unauthenticated; succeeds with valid JWT Bearer header attached. |
| **REQ-FUNC-BOOK-05** | Stripe Card Processing | Sandbox Test | Valid test cards result in confirmed booking and navigation to booking success view. |
| **REQ-FUNC-RT-03** | SSE Live Invalidation | E2E Integration | Triggering a trip update in CRM causes client browser to update data within 3 seconds without reload. |
| **REQ-NFR-REL-01** | Backend Offline Fallback | Chaos / Mock Test | Disconnecting API gateway causes frontend to render static catalog without 500 error page. |

---

*End of Software Requirements Specification Document.*
