// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { loadEnv } from "vite";
import { defineConfig, type LovableViteTanstackOptions } from "@lovable.dev/vite-tanstack-config";
import { IMAGE_WIDTHS, imageHosts } from "./src/lib/image-hosts";

// Vercel Image Optimization (SEO-12). With VITE_IMAGE_OPTIMIZER=vercel the site requests
// `/_vercel/image?url=…&w=…&q=…` for trip photos and Vercel resizes them at the edge.
// The host allow-list is shared with src/lib/images.ts. Other Nitro presets ignore it.
const buildEnv = loadEnv("production", process.cwd(), "VITE_");
const vercelImageFormats: Array<"image/avif" | "image/webp"> = ["image/avif", "image/webp"];
const vercelImages = {
  sizes: [...IMAGE_WIDTHS],
  domains: [] as string[],
  remotePatterns: imageHosts(buildEnv.VITE_API_BASE_URL).map((hostname) => ({ hostname })),
  formats: vercelImageFormats,
  minimumCacheTTL: 60 * 60 * 24 * 7,
};
// The wrapper spreads this object into nitro() unchanged but only types its own keys.
const nitroOptions = {
  vercel: { config: { images: vercelImages } },
} as unknown as LovableViteTanstackOptions["nitro"];

export default defineConfig({
  define: {
    "import.meta.env.VITE_SITE_LANG": JSON.stringify("en"),
    "process.env.VITE_SITE_LANG": JSON.stringify("en"),
  },
  tanstackStart: {
    server: { entry: "server" },
  },
  nitro: nitroOptions,
  vite: {
    ssr: {
      noExternal: [
        "dotted-map",
        "@turf/boolean-point-in-polygon",
        "proj4",
        "motion",
        "motion/react",
      ],
    },
  },
});
