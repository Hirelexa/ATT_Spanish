import { createFileRoute } from "@tanstack/react-router";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";

/**
 * SEO-09 / SEO-05: robots.txt generated per environment.
 *  - production (VITE_SEO_INDEXABLE=true): crawl allowed, sitemap declared
 *  - any other deployment: disallow everything AND every page carries noindex
 *    (Disallow alone would not remove already-discovered URLs from the index)
 */
function robotsBody(): string {
  if (!IS_INDEXABLE) {
    return ["# Review environment - not for indexing", "User-agent: *", "Disallow: /", ""].join(
      "\n",
    );
  }
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /login",
    "Disallow: /register",
    "Disallow: /create-trip",
    "Disallow: /book/",
    "Disallow: /my-trip/",
    "Disallow: /make-your-own-trip/*/book",
    "Disallow: /_serverFn/",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(robotsBody(), {
          status: 200,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
