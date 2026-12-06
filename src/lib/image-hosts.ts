/**
 * Image-optimizer allow-list (SEO-12).
 *
 * Shared by the runtime helpers (src/lib/images.ts) and the build-time Vercel
 * configuration (vite.config.ts) so both sides agree exactly: a host that is
 * missing from Vercel's `images.remotePatterns` makes `/_vercel/image` answer
 * 400 and the picture would break instead of being resized.
 *
 * Keep this module free of `import.meta.env` — vite.config.ts imports it before
 * the Vite environment exists.
 */

/** Legacy WordPress hosts that still serve `wp-content/uploads` for destinations and articles. */
export const LEGACY_IMAGE_HOSTS = [
  "www.artchitectours.com",
  "artchitectours.com",
  "www.artchitectourstravel.com",
  "artchitectourstravel.com",
  "www.artchitectours.es",
  "www.artchitectours.fr",
] as const;

/**
 * New-platform media storage: admin uploads and the migrated legacy images
 * (trip, destination and blog photos) live on Cloudinary.
 */
export const PLATFORM_IMAGE_HOSTS = ["res.cloudinary.com"] as const;

/**
 * Every width requested through `optimizedSrc` / `srcSetFor` must be listed here:
 * Vercel only renders the widths declared in `images.sizes`.
 */
export const IMAGE_WIDTHS = [480, 640, 768, 800, 960, 1200, 1600] as const;

export function hostnameOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Legacy hosts, platform media hosts and the backend host (admin uploads), de-duplicated. */
export function imageHosts(backendUrl?: string | null): string[] {
  const hosts = new Set<string>([...LEGACY_IMAGE_HOSTS, ...PLATFORM_IMAGE_HOSTS]);
  const backend = hostnameOf(backendUrl);
  if (backend) hosts.add(backend);
  return [...hosts];
}
