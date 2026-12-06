import DottedMap from "dotted-map";

export type LatLng = { lat: number; lng: number };

// Reusable dotted map instance for calculating percentage positions on the SVG map
let _sharedDottedMap: DottedMap | null = null;
function getSharedDottedMap(): DottedMap {
  if (!_sharedDottedMap) {
    _sharedDottedMap = new DottedMap({ height: 100, grid: "diagonal" });
  }
  return _sharedDottedMap;
}

/**
 * DottedMap.getPin() only does coordinate math against the grid — it never checks
 * whether that grid cell actually has a rendered land dot. A city whose exact
 * projection lands in a gap between dots (common right at coastlines) ends up
 * with a pin floating in open water even though the lat/lng itself is correct.
 * This snaps to the nearest cell that IS an actual rendered dot, so pins always
 * sit on land.
 */
function snapToNearestLandDot(map: DottedMap, x: number, y: number): { x: number; y: number } {
  // map.points is keyed by grid col/row index ("94;37"), not by the x/y pixel
  // values a Point stores — so points can only be searched by their x/y fields,
  // never looked up directly by the pixel coordinates we're snapping.
  const points = (map as unknown as { points: Record<string, { x: number; y: number }> }).points;

  let best: { x: number; y: number } | null = null;
  let bestDist = Infinity;
  for (const p of Object.values(points)) {
    const dist = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (dist === 0) return p;
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  // Only snap if the nearest land dot is within 25 dist^2 (approx 5 grid units).
  // Prevents coastal or edge coordinates from being pulled far off their accurate location.
  return bestDist <= 25 && best ? best : { x, y };
}

/**
 * Projects lat/lng to percentage coordinates (0-100%) matching DottedMap SVG.
 */
export function latLngToMapPercent(lat: number, lng: number): { x: number; y: number } {
  try {
    const map = getSharedDottedMap();
    const pin = map.getPin({ lat, lng });
    if (pin) {
      const snapped = snapToNearestLandDot(map, pin.x, pin.y);
      return {
        x: Math.min(98, Math.max(2, (snapped.x / 198) * 100)),
        y: Math.min(96, Math.max(4, (snapped.y / 100) * 100)),
      };
    }
  } catch {
    // ignore
  }

  // Fallback linear mapping
  const x = ((lng + 180) / 360) * 100;
  const y = ((90 - lat) / 180) * 100;
  return {
    x: Math.min(98, Math.max(2, Math.round(x * 100) / 100)),
    y: Math.min(96, Math.max(4, Math.round(y * 100) / 100)),
  };
}

/**
 * Same land-dot snapping as latLngToMapPercent, but for a position that's already
 * in percent space — used to fix up pins that started on land but were nudged into
 * a water gap afterwards (e.g. the same-coordinate fan-out ring in MapSection,
 * which offsets pins geometrically with no idea where the coastline actually is).
 */
export function snapMapPercentToLandDot(xPercent: number, yPercent: number): { x: number; y: number } {
  try {
    const map = getSharedDottedMap();
    const snapped = snapToNearestLandDot(map, (xPercent / 100) * 198, (yPercent / 100) * 100);
    return {
      x: Math.min(98, Math.max(2, (snapped.x / 198) * 100)),
      y: Math.min(96, Math.max(4, (snapped.y / 100) * 100)),
    };
  } catch {
    return { x: xPercent, y: yPercent };
  }
}
