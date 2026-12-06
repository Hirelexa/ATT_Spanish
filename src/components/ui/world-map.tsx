import { useId, useMemo, useRef } from "react";
import { motion } from "motion/react";
import DottedMap from "dotted-map";

export interface MapPoint {
  lat: number;
  lng: number;
  label?: string;
}

export interface MapDotPair {
  start: MapPoint;
  end: MapPoint;
}

export interface WorldMapProps {
  dots?: MapDotPair[];
  lineColor?: string;
  className?: string;
  dotColor?: string;
  dotRadius?: number;
  children?: React.ReactNode;
}

export function WorldMap({
  dots = [],
  lineColor = "#f05d3b",
  dotColor = "#222225",
  dotRadius = 0.32,
  className = "",
  children,
}: WorldMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gradientId = useId();

  // Create dotted map instance with crisp resolution
  const map = useMemo(() => new DottedMap({ height: 100, grid: "diagonal" }), []);

  // The dot grid itself is served by src/routes/world-map[.]svg.ts (cached for a
  // year) instead of being inlined as a ~950 KB data: URI in every HTML response.
  const mapSrc = `/world-map.svg?color=${encodeURIComponent(dotColor)}&radius=${dotRadius}`;

  // Project lat/lng accurately to 800x400 SVG viewBox using DottedMap's own grid calculation
  const projectPoint = (lat: number, lng: number) => {
    const pin = map.getPin({ lat, lng });
    if (pin) {
      return {
        x: (pin.x / 198) * 800,
        y: (pin.y / 100) * 400,
      };
    }
    // Fallback equirectangular projection
    const x = (lng + 180) * (800 / 360);
    const y = (90 - lat) * (400 / 180);
    return { x, y };
  };

  const createCurvedPath = (start: { x: number; y: number }, end: { x: number; y: number }) => {
    const midX = (start.x + end.x) / 2;
    const midY = Math.min(start.y, end.y) - 40;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  return (
    <div
      className={`w-full aspect-[198/100] bg-[var(--paper,#faf8f5)] relative font-sans select-none overflow-hidden ${className}`}
    >
      {/* High-contrast crisp dotted map */}
      <img
        src={mapSrc}
        className="h-full w-full object-cover pointer-events-none select-none opacity-90 transition-opacity duration-300"
        alt=""
        aria-hidden
        decoding="async"
        height="400"
        width="800"
        draggable={false}
      />
      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="w-full h-full absolute inset-0 pointer-events-none select-none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={lineColor} stopOpacity="0" />
            <stop offset="10%" stopColor={lineColor} stopOpacity="0.85" />
            <stop offset="90%" stopColor={lineColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);
          return (
            <g key={`path-group-${i}`}>
              <motion.path
                d={createCurvedPath(startPoint, endPoint)}
                fill="none"
                stroke={`url(#${gradientId})`}
                strokeWidth="1.5"
                strokeDasharray="4 2"
                initial={{
                  pathLength: 0,
                  opacity: 0,
                }}
                animate={{
                  pathLength: 1,
                  opacity: 1,
                }}
                transition={{
                  duration: 1.5,
                  delay: 0.3 * i,
                  ease: "easeInOut",
                }}
              />
            </g>
          );
        })}
      </svg>
      {children}
    </div>
  );
}
