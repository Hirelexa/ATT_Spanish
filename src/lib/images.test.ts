import { afterEach, describe, expect, it, vi } from "vitest";
import { imageHosts } from "./image-hosts";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("image optimizer allow-list", () => {
  it("includes Cloudinary (migrated legacy images) on the build side too", () => {
    expect(imageHosts("https://api.example.com/we-travel/api/v1")).toContain("res.cloudinary.com");
  });

  it("routes a res.cloudinary.com photo through /_vercel/image", async () => {
    vi.stubEnv("VITE_IMAGE_OPTIMIZER", "vercel");
    vi.resetModules();
    const { optimizedSrc, srcSetFor } = await import("./images");
    const src = "https://res.cloudinary.com/demo/image/upload/v1/trips/japan.jpg";
    expect(optimizedSrc(src, 800)).toBe(`/_vercel/image?url=${encodeURIComponent(src)}&w=800&q=75`);
    expect(srcSetFor(src)).toContain("/_vercel/image?url=");
    // Hosts outside the allow-list are still served as-is.
    expect(optimizedSrc("https://images.unsplash.com/photo.jpg", 800)).toBe(
      "https://images.unsplash.com/photo.jpg",
    );
  });
});
