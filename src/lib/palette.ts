import { useRouterState } from "@tanstack/react-router";

/**
 * Site colour palettes (client comments 27/10 #2.1). The tokens live in
 * styles.css under :root[data-palette="…"]; the palette is chosen in
 * Admin → Content → Global Header → Colour palette, and can be previewed on
 * any page with ?palette=soft|terracotta|stone|classic.
 */
export const PALETTES = ["classic", "soft", "terracotta", "stone"] as const;
export type Palette = (typeof PALETTES)[number];

export function asPalette(value: unknown): Palette | null {
  const v = String(value ?? "")
    .trim()
    .toLowerCase();
  return (PALETTES as readonly string[]).includes(v) ? (v as Palette) : null;
}

/** Palette for this render: ?palette= preview, then the Admin choice, then VITE_PALETTE, then classic. */
export function resolvePalette(search: unknown, cmsValue: unknown): Palette {
  return (
    asPalette(search) ??
    asPalette(cmsValue) ??
    asPalette(import.meta.env.VITE_PALETTE) ??
    "classic"
  );
}

export function usePalette(): Palette {
  return useRouterState({
    select: (s) =>
      asPalette((s.matches[0]?.loaderData as { palette?: string } | undefined)?.palette) ??
      "classic",
  });
}
