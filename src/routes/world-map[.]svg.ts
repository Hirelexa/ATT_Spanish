import { createFileRoute } from "@tanstack/react-router";
import DottedMap from "dotted-map";

/**
 * The dotted world-map background (SEO-11/12 performance). It used to be inlined
 * into every home-page HTML response as a ~950 KB URL-encoded data: URI (85 % of
 * the document). Served here once, cacheable for a year; the output only depends
 * on the validated colour/radius query, so the URL itself is the cache key.
 */
const cache = new Map<string, string>();

function render(color: string, radius: number): string {
  const key = `${color}|${radius}`;
  let svg = cache.get(key);
  if (!svg) {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    svg = map.getSVG({ radius, color, shape: "circle", backgroundColor: "transparent" });
    cache.set(key, svg);
  }
  return svg;
}

export const Route = createFileRoute("/world-map.svg")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const params = new URL(request.url).searchParams;
        const color = params.get("color") ?? "#1f1f23";
        const radius = Number(params.get("radius") ?? "0.34");
        if (
          !/^#[0-9a-fA-F]{3,8}$/.test(color) ||
          !Number.isFinite(radius) ||
          radius < 0.05 ||
          radius > 1
        ) {
          return new Response("Bad request", { status: 400 });
        }
        return new Response(render(color, radius), {
          status: 200,
          headers: {
            "content-type": "image/svg+xml; charset=utf-8",
            "cache-control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
