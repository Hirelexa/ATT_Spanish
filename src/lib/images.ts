/**
 * Responsive image helpers (SEO-12) — same contract as the tours website.
 *
 * Trip photos are WordPress/admin uploads served as multi-megabyte originals.
 * With an optimizer configured these helpers return a resized `src` and a
 * `srcset` ladder; otherwise the original URL is returned unchanged.
 *
 *   VITE_IMAGE_OPTIMIZER=vercel  Vercel Image Optimization (`/_vercel/image`),
 *                                allow-list declared at build time in vite.config.ts.
 *   VITE_IMAGE_OPTIMIZER=true    backend variant endpoint (GET <api>/public/images).
 *   anything else                off.
 */
import { IMAGE_WIDTHS, imageHosts } from "./image-hosts";

export type ImageOptimizerMode = "off" | "backend" | "vercel";

function readMode(): ImageOptimizerMode {
  const value = String(import.meta.env.VITE_IMAGE_OPTIMIZER ?? "")
    .trim()
    .toLowerCase();
  if (value === "vercel") return "vercel";
  if (value === "true" || value === "backend") return "backend";
  return "off";
}

export const IMAGE_OPTIMIZER_MODE: ImageOptimizerMode = readMode();

const API_BASE: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ||
  "http://localhost:8000/we-travel/api/v1";

const OPTIMIZER_URL: string =
  (import.meta.env.VITE_IMAGE_OPTIMIZER_URL as string | undefined)?.trim() ||
  `${API_BASE}/public/images`;

const VERCEL_QUALITY = 75;
const ALLOWED_HOSTS = new Set(imageHosts(API_BASE));

export const DEFAULT_WIDTHS = [480, 768, 1200] as const;

export function canOptimize(src: string | null | undefined): boolean {
  if (IMAGE_OPTIMIZER_MODE === "off" || !src) return false;
  if (src.startsWith("data:") || src.startsWith("/")) return false;
  try {
    const url = new URL(src);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    if (ALLOWED_HOSTS.has(url.hostname.toLowerCase())) return true;
    return IMAGE_OPTIMIZER_MODE === "backend" && url.pathname.includes("/uploads/");
  } catch {
    return false;
  }
}

/** Vercel only renders the widths listed in `images.sizes`; snap to the next one up. */
function snapWidth(width: number): number {
  for (const w of IMAGE_WIDTHS) if (w >= width) return w;
  return IMAGE_WIDTHS[IMAGE_WIDTHS.length - 1];
}

export function optimizedSrc(src: string, width = 800): string {
  if (!canOptimize(src)) return src;
  if (IMAGE_OPTIMIZER_MODE === "vercel") {
    return `/_vercel/image?url=${encodeURIComponent(src)}&w=${snapWidth(width)}&q=${VERCEL_QUALITY}`;
  }
  return `${OPTIMIZER_URL}?src=${encodeURIComponent(src)}&w=${width}&fmt=webp`;
}

export function srcSetFor(
  src: string | null | undefined,
  widths: readonly number[] = DEFAULT_WIDTHS,
): string | undefined {
  if (!src || !canOptimize(src)) return undefined;
  const effective = IMAGE_OPTIMIZER_MODE === "vercel" ? widths.map(snapWidth) : [...widths];
  return [...new Set(effective)].map((w) => `${optimizedSrc(src, w)} ${w}w`).join(", ");
}

/** Spread onto an <img>: resized src + srcset + sizes (no-ops when the optimizer is off). */
export function responsiveImg(src: string | null | undefined, sizes: string, width = 800) {
  if (!src) return { src: src ?? "" };
  const srcSet = srcSetFor(src);
  return { src: optimizedSrc(src, width), ...(srcSet ? { srcSet, sizes } : {}) };
}

export const SIZES = {
  card: "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
  cardThird: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  half: "(min-width: 1024px) 50vw, 100vw",
  thumb: "96px",
  full: "100vw",
} as const;
