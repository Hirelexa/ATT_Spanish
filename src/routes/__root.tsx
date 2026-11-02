import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { subscribeRealtime } from "../lib/realtime";
import { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, canonicalUrl } from "../lib/seo";

// Unset until a real GA4 property exists — see VITE_GA_MEASUREMENT_ID in .env.
// The loader below is a no-op whenever this is empty, so it's safe to ship ahead of time.
const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

const TRIP_RELATED_EVENTS = new Set([
  "trip.created", "trip.updated", "trip.deleted",
  "booking.created", "booking.updated",
  "payment.completed", "invoice.created",
  "destination.created", "destination.updated", "destination.deleted",
  "review.created", "review.updated", "review.deleted",
  "availability.updated",
]);

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Artchitectours — Travel: Live the Architecture Worldwide" },
      {
        name: "description",
        content:
          "Artchitectours is a travel agency specialized in architectural trips, curated by architects. Explore scheduled and proposed tours worldwide.",
      },
      { name: "author", content: "Artchitectours" },
      { property: "og:title", content: "Artchitectours — Travel: Live the Architecture Worldwide" },
      {
        property: "og:description",
        content:
          "Artchitectours is a travel agency specialized in architectural trips, curated by architects. Explore scheduled and proposed tours worldwide.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Artchitectours" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Artchitectours — Travel: Live the Architecture Worldwide" },
      {
        name: "twitter:description",
        content:
          "Artchitectours is a travel agency specialized in architectural trips, curated by architects. Explore scheduled and proposed tours worldwide.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/6d4823fe-69d5-4579-8499-48d13e4219de/id-preview-cb318c79--252dc9de-1cf8-478a-8a5f-d71fba941271.lovable.app-1783427817900.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/6d4823fe-69d5-4579-8499-48d13e4219de/id-preview-cb318c79--252dc9de-1cf8-478a-8a5f-d71fba941271.lovable.app-1783427817900.png",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "canonical", href: canonicalUrl(matches[matches.length - 1]?.pathname ?? "/") },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-192x192.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon-512x512.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head suppressHydrationWarning>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  // Trips/bookings/payments are edited live from the WeTravel admin. Re-run the
  // current route's loader(s) the moment a relevant event arrives, so the page
  // updates in place instead of waiting for the next navigation/refresh.
  useEffect(() => {
    return subscribeRealtime(({ event_type }) => {
      if (TRIP_RELATED_EVENTS.has(event_type)) {
        router.invalidate();
      }
    });
  }, [router]);

  // GA4 is initialized with send_page_view:false, so client-side route changes
  // (which don't trigger a full page load) need an explicit page_view per navigation.
  useEffect(() => {
    if (!GA_MEASUREMENT_ID) return;
    return router.subscribe("onResolved", () => {
      (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.("event", "page_view", {
        page_path: window.location.pathname + window.location.search,
        page_location: window.location.href,
        page_title: document.title,
      });
    });
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Structured data describing the business entity, present on every page so
          Search Engines and LLMs can attribute and cite Artchitectours reliably. */}
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify([ORGANIZATION_SCHEMA, WEBSITE_SCHEMA]) }}
      />
      {GA_MEASUREMENT_ID && (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} suppressHydrationWarning />
          <script
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{send_page_view:false});`,
            }}
          />
        </>
      )}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
