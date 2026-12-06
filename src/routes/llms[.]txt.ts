import { createFileRoute } from "@tanstack/react-router";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";

// Plain-text site summary for LLM crawlers, on the configured origin (it used to
// be a static file hard-coding the preview host).
function body(): string {
  const u = (p: string) => `${SITE_URL}${p}`;
  return `# Artchitectours

> Travel agency specialised in architecture trips, curated and guided by architects. Focus on architecture, urbanism and design.

Artchitectours designs and runs architecture trips worldwide: scheduled group departures and tailor-made itineraries for students, professionals and companies, across Europe, the Americas, Asia and the Middle East.

## Pages

- [Home](${u("/")}): Scheduled and proposed architecture trips, map of destinations, FAQ.
- [Trips](${u("/trips")}): Full catalogue of architecture trips.
- [Next departures](${u("/trips/next-departures")}): Upcoming departures with confirmed future dates, soonest first.
- [Destinations](${u("/destinations")}): Trips grouped by region.
- [Travel services](${u("/services")}): Student trips, custom itineraries and corporate journeys.
- [Architecture Trips Club](${u("/club")}): Club benefits and membership application; the Artchitectours Passport (stamps and loyalty discounts) is included with membership.
- [About](${u("/about")}): Mission, network, reviews and CSR.
- [Contact](${u("/contact")}): Enquiry form and newsletter.

## Contact

- Email: info@artchitectours.com
- Phone: +34 935 196 690
- Headquarters: Barcelona, Spain
`;
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(IS_INDEXABLE ? body() : "# Review environment - not for indexing\n", {
          status: 200,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
