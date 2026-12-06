import { Calendar, Car, Users, Tag, Clock, MapPin, Activity } from "lucide-react";

export interface MotTripHeaderProps {
  minDays?: number;
  startingPrice?: number;
  seasonMonths?: string[];
  startWeekdays?: string[];
  minPax?: number;
  maxPax?: number;
  activityLevel?: string;
  transportation?: string;
  cityNights?: Array<{ city: string; nights: number }>;
  onCustomizeClick?: () => void;
}

export function MotTripHeader({
  minDays = 5,
  startingPrice = 1500,
  seasonMonths = ["April", "May", "June", "July", "August", "September", "October"],
  startWeekdays = ["Monday", "Wednesday", "Friday"],
  minPax = 1,
  maxPax = 20,
  activityLevel = "MEDIUM",
  transportation,
  cityNights = [{ city: "Basel", nights: 2 }, { city: "La Tourette", nights: 1 }, { city: "Lyon", nights: 2 }],
  onCustomizeClick,
}: MotTripHeaderProps) {
  const seasonLabel = seasonMonths.length > 0
    ? `${seasonMonths[0]} – ${seasonMonths[seasonMonths.length - 1]}`
    : "Year Round";

  const weekdaysLabel = startWeekdays.join(", ");

  const totalNights = cityNights.reduce((sum, c) => sum + (c.nights || 0), 0);

  return (
    <div className="bg-[var(--paper)] border-b border-[var(--ink)] p-4 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[var(--coral)] bg-[var(--coral)]/10 px-3 py-1 rounded-full border border-[var(--coral)]/30">
            Make Your Own Trip · Customizer Available
          </span>
          <h2 className="text-xl md:text-3xl font-extrabold uppercase mt-2 text-[var(--ink)]">
            Trip Characteristics & Flexible Customization
          </h2>
        </div>

        {onCustomizeClick && (
          <button
            type="button"
            onClick={onCustomizeClick}
            className="px-5 py-3 rounded-md bg-[var(--coral)] text-[var(--paper)] font-extrabold uppercase text-xs md:text-sm tracking-wider border border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--ink)] transition-all cursor-pointer"
          >
            Customize & Book This Trip →
          </button>
        )}
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Clock className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Duration</span>
          </div>
          <span className="text-sm md:text-base font-extrabold text-[var(--ink)] mt-1 uppercase">
            Min {minDays} Days
          </span>
        </div>

        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Tag className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Starting From</span>
          </div>
          <span className="text-sm md:text-base font-extrabold text-[var(--ink)] mt-1 uppercase">
            {startingPrice > 0 ? `€${startingPrice} / person` : "On request"}
          </span>
        </div>

        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Calendar className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Season</span>
          </div>
          <span className="text-xs md:text-sm font-extrabold text-[var(--ink)] mt-1 uppercase truncate" title={seasonLabel}>
            {seasonLabel}
          </span>
        </div>

        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Calendar className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Start Days</span>
          </div>
          <span className="text-xs md:text-sm font-extrabold text-[var(--ink)] mt-1 uppercase truncate" title={weekdaysLabel}>
            {weekdaysLabel}
          </span>
        </div>

        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Users className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Group Size</span>
          </div>
          <span className="text-xs md:text-sm font-extrabold text-[var(--ink)] mt-1 uppercase">
            {minPax} – {maxPax} Pax
          </span>
        </div>

        <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
            <Activity className="w-3.5 h-3.5 text-[var(--coral)]" />
            <span>Activity</span>
          </div>
          <span className="text-xs md:text-sm font-extrabold text-[var(--ink)] mt-1 uppercase">
            {activityLevel} Level
          </span>
        </div>

        {transportation && (
          <div className="bg-[oklch(0.97_0.008_235)] p-3 rounded-md border border-[var(--ink)]/20 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/60 uppercase">
              <Car className="w-3.5 h-3.5 text-[var(--coral)]" />
              <span>Transport</span>
            </div>
            <span className="text-xs md:text-sm font-extrabold text-[var(--ink)] mt-1 uppercase truncate" title={transportation}>
              {transportation}
            </span>
          </div>
        )}
      </div>

      {/* City Nights Breakdown */}
      {cityNights.length > 0 && (
        <div className="bg-[var(--paper)] border border-[var(--ink)] p-3.5 rounded-md flex items-center gap-2 flex-wrap text-xs md:text-sm font-extrabold uppercase">
          <MapPin className="w-4 h-4 text-[var(--coral)] shrink-0" />
          <span className="text-[var(--ink)]/70">City Nights Breakdown ({totalNights} Nights Total):</span>
          {cityNights.map((cn, i) => (
            <span key={i} className="bg-[var(--paleblue)] text-[var(--ink)] px-2.5 py-1 rounded-md border border-[var(--ink)]/30">
              {cn.nights} {cn.nights === 1 ? "Night" : "Nights"} {cn.city}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
