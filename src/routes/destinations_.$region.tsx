import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { TripCard } from "@/components/site/TripCard";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { fetchTrips, fetchDestinations } from "@/lib/api";
import { groupTripsByRegion } from "@/lib/regions";
import { breadcrumbJsonLd, buildHead, graphJsonLd, itemListJsonLd, privateHead } from "@/lib/seo";

/**
 * Region hub (SEO-06 / SEO-16 / SEO-17): one crawlable, server-rendered page per
 * region with links to every trip in it. Replaces the old category pages of
 * artchitectourstravel.com (/european-architecture/, /american-architecture/…)
 * and the former /trips?region= filter, which now 301s here.
 */
const REGION_COPY: Record<string, { h1: string; title: string; intro: string }> = {
  "european-architecture": {
    h1: "European architecture trips",
    title: "European Architecture Trips Guided by Architects",
    intro:
      "Architecture trips through Central and Northern Europe, designed and guided by architects: masters of modernism, contemporary practices and the cities that shaped them.",
  },
  "mediterranean-european-architecture": {
    h1: "Mediterranean architecture trips",
    title: "Mediterranean Architecture Trips Guided by Architects",
    intro:
      "Architecture trips around the Mediterranean and Southern Europe, designed and guided by architects: historic centres, modernism and contemporary landmarks.",
  },
  america: {
    h1: "Architecture trips in the Americas",
    title: "Architecture Trips in the Americas Guided by Architects",
    intro:
      "Architecture trips across North, Central and South America, designed and guided by architects: from skyscraper cities to Latin American modernism.",
  },
  "asia-and-oceania": {
    h1: "Architecture trips in Asia and Oceania",
    title: "Architecture Trips in Asia and Oceania Guided by Architects",
    intro:
      "Architecture trips in Asia and Oceania, designed and guided by architects: traditional building cultures alongside contemporary architecture.",
  },
  "africa-and-middle-east": {
    h1: "Architecture trips in Africa and the Middle East",
    title: "Architecture Trips in Africa and the Middle East",
    intro:
      "Architecture trips in Africa and the Middle East, designed and guided by architects: historic medinas, new cities and contemporary landmarks.",
  },
};

function copyFor(slug: string, name: string) {
  return (
    REGION_COPY[slug] ?? {
      h1: `Architecture trips: ${name}`,
      title: `${name} Architecture Trips`,
      intro: `Architecture trips in ${name}, designed and guided by architects.`,
    }
  );
}

export const Route = createFileRoute("/destinations_/$region")({
  staleTime: 0,
  loader: async ({ params }) => {
    const [trips, destinations] = await Promise.all([fetchTrips(), fetchDestinations()]);
    const regions = groupTripsByRegion(trips, destinations).filter((r) => r.trips.length > 0);
    const region = regions.find((r) => r.slug === params.region);
    if (!region) throw notFound();
    return {
      region,
      others: regions
        .filter((r) => r.slug !== region.slug)
        .map((r) => ({ slug: r.slug, name: r.name, count: r.trips.length })),
    };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return privateHead("Destination not found");
    const { region } = loaderData;
    const copy = copyFor(region.slug, region.name);
    const path = `/destinations/${params.region}`;
    return buildHead({
      title: copy.title,
      description: `${copy.intro} ${region.trips.length} trips.`,
      path,
      image: region.image,
      jsonLd: graphJsonLd([
        breadcrumbJsonLd([
          { name: "Destinations", path: "/destinations" },
          { name: region.name, path },
        ]),
        itemListJsonLd(
          copy.h1,
          region.trips.map((t) => ({ name: t.destination, path: `/trips/${t.slug}` })),
        ),
      ]),
    });
  },
  component: RegionPage,
  notFoundComponent: () => (
    <PageFrame>
      <div className="p-10">
        <h1 className="text-2xl font-bold uppercase">Destination not found</h1>
        <p className="mt-3">
          <Link to="/destinations" className="underline font-bold">
            See all destinations
          </Link>
        </p>
      </div>
    </PageFrame>
  ),
});

const KICKER = "text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]";

function RegionPage() {
  const { region, others } = Route.useLoaderData();
  const copy = copyFor(region.slug, region.name);
  const count = region.trips.length;

  return (
    <PageFrame
      marquee="coral"
      marqueeMessage={`${region.name.toUpperCase()} · ARCHITECTURE TRIPS · CURATED BY ARCHITECTS`}
    >
      <section className="px-6 md:px-10 py-10 border-b border-[var(--ink)]">
        <Breadcrumbs
          items={[{ name: "Destinations", path: "/destinations" }, { name: region.name }]}
        />
        <h1 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95] mt-4">{copy.h1}</h1>
        <p className="mt-3 text-sm md:text-base leading-relaxed max-w-2xl text-[var(--ink)] font-medium">
          {copy.intro}
        </p>
        <p className={`${KICKER} mt-4`}>
          {count} {count === 1 ? "trip" : "trips"}
        </p>
      </section>

      <section
        aria-label={`Trips: ${region.name}`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
      >
        {region.trips.map((t) => (
          <div key={t.slug} className="border-b border-r border-[var(--ink)] flex flex-col h-full">
            <TripCard trip={t} />
          </div>
        ))}
      </section>

      {others.length > 0 && (
        <section className="px-6 md:px-10 py-8 border-t border-[var(--ink)]">
          <h2 className="text-xl md:text-2xl font-bold uppercase">Other regions</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  to="/destinations/$region"
                  params={{ region: o.slug }}
                  className="inline-block border border-[var(--ink)] px-4 py-2 text-xs md:text-sm font-bold uppercase tracking-[0.14em] hover:bg-[var(--paleblue)]"
                >
                  {o.name} ({o.count})
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link to="/trips" className="underline font-bold text-sm uppercase tracking-[0.14em]">
              Browse all trips
            </Link>
          </p>
        </section>
      )}
    </PageFrame>
  );
}
