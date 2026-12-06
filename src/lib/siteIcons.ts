import type { LucideIcon } from "lucide-react";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  CalendarDays,
  Camera,
  Compass,
  FileText,
  Globe,
  GraduationCap,
  Handshake,
  Hotel,
  Key,
  Landmark,
  Map as MapIcon,
  MapPin,
  Mic,
  PenTool,
  Plane,
  Presentation,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Stamp,
  Star,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react";

/**
 * The line-icon set the Admin icon picker offers (A-T-T src/components/IconPicker.jsx).
 * A card stores the icon NAME ("Ticket") — or an uploaded image URL — in image_url.
 * Keep both lists in sync.
 */
export const SITE_ICONS: Record<string, LucideIcon> = {
  Building2,
  Users,
  Compass,
  Award,
  Ticket,
  Hotel,
  Map: MapIcon,
  MapPin,
  BookOpen,
  Search,
  Briefcase,
  Presentation,
  Handshake,
  Plane,
  Landmark,
  CalendarDays,
  Stamp,
  Globe,
  Key,
  Star,
  Sparkles,
  ShieldCheck,
  Camera,
  PenTool,
  Route,
  GraduationCap,
  Mic,
  FileText,
  Bus,
  TrainFront,
};

const BY_LOWER = new Map(Object.entries(SITE_ICONS).map(([k, v]) => [k.toLowerCase(), v]));

// Older values were free words ("users icon", "building") — keep them working.
const LEGACY: [RegExp, LucideIcon][] = [
  [/user|people|group/, Users],
  [/compass/, Compass],
  [/award|medal/, Award],
  [/shield/, ShieldCheck],
  [/sparkle/, Sparkles],
  [/star/, Star],
  [/globe|world/, Globe],
  [/key/, Key],
  [/build/, Building2],
  [/ticket/, Ticket],
  [/calendar|event/, CalendarDays],
  [/stamp|passport/, Stamp],
];

/** True when the stored value is an uploaded image rather than an icon name. */
export function isIconImage(value?: string | null): boolean {
  const v = (value || "").trim();
  return /^(https?:)?\/\//i.test(v) || v.startsWith("/") || v.startsWith("data:image");
}

/** The icon for a stored name, or null when there is none (or it is an image URL). */
export function siteIcon(value?: string | null): LucideIcon | null {
  const v = (value || "").trim();
  if (!v || isIconImage(v)) return null;
  const exact = BY_LOWER.get(v.toLowerCase().replace(/[\s_-]+/g, ""));
  if (exact) return exact;
  const lower = v.toLowerCase();
  return LEGACY.find(([re]) => re.test(lower))?.[1] ?? null;
}
