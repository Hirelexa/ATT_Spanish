import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CatalogBudgetDialog } from "@/components/site/CatalogBudgetDialog";
import type { Trip, HotelItem } from "@/components/site/TripCard";
import { sanitizeAndFormatParagraphs, cleanRawMarkup, cleanPriceZeros } from "@/lib/sanitizeProgramText";

type TabKey = "program" | "highlights" | "hotels" | "price" | "addons" | "tasks";

const TABS: { key: TabKey; label: string }[] = [
  { key: "program", label: "PROGRAMA" },
  { key: "highlights", label: "PUNTOS DESTACADOS" },
  { key: "hotels", label: "HOTELES" },
  { key: "price", label: "PRECIO / CONDICIONES" },
  { key: "addons", label: "COMPLEMENTOS" },
  { key: "tasks", label: "REQUISITOS Y TAREAS" },
];

const COLLAPSED_PX = 56;

function hotelTitle(h: HotelItem | string): string {
  return typeof h === "string" ? h : h.title;
}


function TasksPanel({ tasks }: { tasks: any[] }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="p-6 text-sm text-[var(--ink)]/70 uppercase tracking-[0.05em]">
        No hay tareas específicas requeridas para este viaje.
      </div>
    );
  }
  return (
    <div className="p-6 space-y-6 overflow-y-auto max-h-[580px]">
      {tasks.map((task: any, idx: number) => (
        <div key={task.id || idx} className="border-2 border-[var(--ink)] p-5 bg-[var(--paper)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--ink)]/20">
            <div>
              <h4 className="text-base font-bold uppercase tracking-[0.05em] text-[var(--ink)]">
                {task.title}
              </h4>
              <p className="text-xs text-[var(--ink)]/60 font-sans mt-0.5">
                {task.subtitle || "Información recopilada después del pago"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 bg-[oklch(0.96_0.004_90)] border border-[var(--ink)]/30 text-[var(--ink)] flex items-center gap-1.5">
                <span>⏱</span> Vence: {task.dueText || "Justo después del pago"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {(task.questions || []).map((q: any, qIdx: number) => (
              <div key={q.id || qIdx} className="p-3 bg-[oklch(0.98_0.002_90)] border border-[var(--ink)]/20 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs md:text-sm font-bold uppercase tracking-[0.04em] text-[var(--ink)]">
                    {q.label} {q.required && <span className="text-[var(--coral)]">*</span>}
                  </span>
                  {q.type === "file" && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-mono">
                      [Subir Documento]
                    </span>
                  )}
                </div>
                {Array.isArray(q.options) && q.options.length > 0 && (
                  <ul className="text-xs text-[var(--ink)]/70 list-disc list-inside space-y-1 pl-1 font-sans">
                    {q.options.map((opt: string, optIdx: number) => (
                      <li key={optIdx}>{opt}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProgramPanel({
  programDays,
  onDayHover,
}: {
  programDays: NonNullable<Trip["program"]>;
  onDayHover: (images: string[] | undefined) => void;
}) {
  if (programDays.length === 0) {
    return (
      <div className="text-sm font-mono text-[var(--ink)]/80 uppercase tracking-wider font-semibold">
        No se ha encontrado itinerario.
      </div>
    );
  }
  return (
    <>
      {programDays.map((dayItem, index) => {
        const hasImages = (dayItem.images?.length ?? 0) > 0;
        const cleanTitle = cleanRawMarkup(dayItem.title || "");
        const paragraphs = sanitizeAndFormatParagraphs(
          dayItem.body || dayItem.title || ""
        );

        return (
          <div
            key={index}
            onMouseEnter={() => hasImages && onDayHover(dayItem.images)}
            onMouseLeave={() => hasImages && onDayHover(undefined)}
            className={`flex flex-col items-start space-y-2.5 -mx-2 px-2.5 py-2.5 rounded-lg transition-colors ${
              hasImages ? "cursor-pointer hover:bg-[var(--paleblue)]/40" : ""
            }`}
          >
            <span className="bg-[var(--coral)] text-[var(--paper)] font-mono font-bold text-xs md:text-sm px-3.5 py-1.5 rounded-full uppercase tracking-wider">
              {cleanRawMarkup(dayItem.date) || `Día ${index + 1}`}
            </span>
            <div className="pt-1 w-full">
              {cleanTitle && (
                <div className="font-mono text-sm md:text-base font-extrabold uppercase tracking-wide mb-2 text-[var(--ink)]">
                  {cleanTitle}
                </div>
              )}
              <div className="space-y-2.5">
                {paragraphs.map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-mono text-sm md:text-base leading-relaxed text-[var(--ink)] tracking-wide font-normal"
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

export type DetailedItem = { text: string; image?: string | null };

function HighlightsPanel({
  highlights,
  detailed,
  onHover,
}: {
  highlights: string[];
  detailed?: DetailedItem[];
  onHover?: (images: string[] | undefined) => void;
}) {
  if (detailed && detailed.length > 0) {
    return (
      <ul className="space-y-3.5">
        {detailed.map((h, i) => {
          const hasImg = !!h.image;
          return (
            <li
              key={i}
              onMouseEnter={() => hasImg && onHover?.([h.image as string])}
              onMouseLeave={() => hasImg && onHover?.(undefined)}
              className={`flex items-start gap-2.5 text-sm md:text-base leading-relaxed font-medium text-[var(--ink)] -mx-2 px-2.5 py-2 rounded-lg transition-colors ${
                hasImg ? "cursor-pointer hover:bg-[var(--paleblue)]/40" : ""
              }`}
            >
              <span className="text-[var(--coral)] font-bold shrink-0 text-base">·</span>
              <span>{cleanRawMarkup(h.text)}</span>
            </li>
          );
        })}
      </ul>
    );
  }
  if (highlights.length === 0) {
    return (
      <div className="text-sm font-mono text-[var(--ink)]/80 uppercase tracking-wider font-semibold">
        No se han encontrado puntos destacados.
      </div>
    );
  }
  return (
    <ul className="space-y-3.5">
      {highlights.map((h, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm md:text-base leading-relaxed font-medium text-[var(--ink)]">
          <span className="text-[var(--coral)] font-bold shrink-0 text-base">·</span>
          <span>{cleanRawMarkup(h)}</span>
        </li>
      ))}
    </ul>
  );
}

function HotelsPanel({ hotels }: { hotels: NonNullable<Trip["hotels"]> }) {
  if (hotels.length === 0) {
    return (
      <div className="text-sm font-mono text-[var(--ink)]/80 uppercase tracking-wider font-semibold">
        No se han encontrado hoteles.
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {hotels.map((h, i) => {
        const item = typeof h === "string" ? null : h;
        const title = cleanRawMarkup(hotelTitle(h));
        return (
          <div key={i} className="flex items-start gap-3.5 border-b border-[var(--ink)]/20 pb-3.5">
            {item?.image && (
              <img
                src={item.image}
                alt={title}
                className="w-18 h-18 object-cover shrink-0 border border-[var(--ink)]/30"
              />
            )}
            <div className="flex-1 space-y-1.5">
              <div className="font-extrabold text-sm md:text-base uppercase tracking-wide text-[var(--ink)]">{title}</div>
              {item?.location && (
                <div className="text-xs md:text-sm text-[var(--ink)] font-medium">📍 {cleanRawMarkup(item.location)}</div>
              )}
              {item?.rating && <div className="text-xs md:text-sm text-[var(--ink)] font-medium">{cleanRawMarkup(item.rating)}</div>}
              {item?.price && (
                <div className="text-xs md:text-sm font-bold text-[var(--coral)]">{cleanRawMarkup(item.price)}</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PriceTermsPanel({
  trip,
  departures,
  onProceedToBudget,
}: {
  trip: Trip;
  departures: NonNullable<Trip["departures"]>;
  onProceedToBudget: (date?: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-1.5">Precio</div>
        <div className="text-2xl md:text-3xl font-black text-[var(--coral)]">{cleanRawMarkup(trip.price || "A consultar")}</div>
      </div>

      {departures.length > 0 && (
        <div>
          <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-2">Salidas disponibles</div>
          <div className="space-y-2">
            {departures.map((d) => {
              const isFull = (d.availableSlots ?? 0) <= 0;
              return (
                <button
                  key={d.tourId}
                  disabled={isFull}
                  onClick={() => !isFull && onProceedToBudget(d.date)}
                  className={`w-full flex items-center justify-between text-left px-3.5 py-2.5 text-sm font-bold uppercase border transition-colors ${
                    isFull
                      ? "border-neutral-300 bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      : "border-[var(--ink)]/30 hover:border-[var(--ink)] hover:bg-[var(--coral)] hover:text-[var(--paper)] cursor-pointer"
                  }`}
                >
                  <span>{cleanRawMarkup(d.date)}</span>
                  <span className="text-xs font-semibold">
                    {isFull ? "Completo" : `${d.availableSlots} plazas`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(trip.included?.length ?? 0) > 0 && (
        <div>
          <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-2">Incluido</div>
          <ul className="space-y-1.5">
            {trip.included!.map((item, i) => (
              <li key={i} className="text-sm md:text-base leading-relaxed text-[var(--ink)] font-medium">+ {cleanRawMarkup(item)}</li>
            ))}
          </ul>
        </div>
      )}

      {(trip.notIncluded?.length ?? 0) > 0 && (
        <div>
          <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-2">No incluido</div>
          <ul className="space-y-1.5">
            {trip.notIncluded!.map((item, i) => (
              <li key={i} className="text-sm md:text-base leading-relaxed text-[var(--ink)] font-medium">− {cleanRawMarkup(item)}</li>
            ))}
          </ul>
        </div>
      )}

      {(trip.bookingConditions?.length ?? 0) > 0 && (
        <div>
          <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-2">Condiciones de reserva</div>
          <ul className="space-y-1.5">
            {trip.bookingConditions!.map((item, i) => (
              <li key={i} className="text-sm md:text-base leading-relaxed text-[var(--ink)] font-medium">{cleanRawMarkup(item)}</li>
            ))}
          </ul>
        </div>
      )}

      {(trip.cancellation?.length ?? 0) > 0 && (
        <div>
          <div className="text-xs md:text-sm uppercase tracking-wider font-extrabold text-[var(--ink)] mb-2">Cancelación</div>
          <ul className="space-y-1.5">
            {trip.cancellation!.map((item, i) => (
              <li key={i} className="text-sm md:text-base leading-relaxed text-[var(--ink)] font-medium">{cleanRawMarkup(item)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AddOnsPanel({
  addons,
  detailed,
  onHover,
}: {
  addons: string[];
  detailed?: DetailedItem[];
  onHover?: (images: string[] | undefined) => void;
}) {
function cleanAddonText(text: string): string {
  const cleaned = cleanPriceZeros(cleanRawMarkup(text));
  if (!cleaned) return "";

  const colonPos = cleaned.indexOf(":");
  if (colonPos !== -1) {
    const beforeColon = cleaned.substring(0, colonPos).trim();
    const afterColon = cleaned.substring(colonPos + 1).trim();

    const wordsBefore = beforeColon.toLowerCase().replace(/[^a-z0-9]/g, "");
    const wordsAfter = afterColon.toLowerCase().replace(/[^a-z0-9]/g, "");

    if (wordsBefore && wordsAfter && (wordsBefore.includes(wordsAfter) || wordsAfter.includes(wordsBefore) || wordsBefore === wordsAfter)) {
      return cleanPriceZeros(beforeColon);
    }

    const cleanedAfter = afterColon.replace(/^(?:optional|opcional|optionnel)[:\s-]*/gi, "").trim();
    const normCleanedAfter = cleanedAfter.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (wordsBefore && normCleanedAfter && (wordsBefore.includes(normCleanedAfter) || normCleanedAfter.includes(wordsBefore))) {
      return cleanPriceZeros(beforeColon);
    }
  }

  const colonMatch = cleaned.match(/^(.*?):\s*(€?\s*\d+(?:\.\d+)?)\s*$/i);
  if (colonMatch) {
    const mainPart = colonMatch[1].trim();
    const suffixPriceStr = colonMatch[2].trim();
    const suffixNum = suffixPriceStr.replace(/\D/g, "");
    if (suffixNum) {
      const euroMatch = mainPart.match(/€\s*(\d+(?:\.\d+)?)/i);
      const mainNum = euroMatch ? euroMatch[1].replace(/\D/g, "") : "";
      if (
        (mainNum && (mainNum.startsWith(suffixNum) || suffixNum.startsWith(mainNum))) ||
        mainPart.includes(suffixPriceStr) ||
        (mainNum && mainNum === suffixNum)
      ) {
        return cleanPriceZeros(mainPart);
      }
    }
  }
  return cleanPriceZeros(cleaned.replace(/;+\s*$/, ""));
}

  if (detailed && detailed.length > 0) {
    return (
      <div className="space-y-4 font-mono">
        <ul className="space-y-3.5">
          {detailed.map((a, i) => {
            const hasImg = !!a.image;
            return (
              <li
                key={i}
                onMouseEnter={() => hasImg && onHover?.([a.image as string])}
                onMouseLeave={() => hasImg && onHover?.(undefined)}
                className={`flex items-start gap-2.5 text-sm md:text-base leading-relaxed font-medium text-[var(--ink)] -mx-2 px-2.5 py-2 rounded-lg transition-colors ${
                  hasImg ? "cursor-pointer hover:bg-[var(--paleblue)]/40" : ""
                }`}
              >
                <span className="text-[var(--coral)] font-bold shrink-0 text-base">·</span>
                <span>{cleanAddonText(a.text)}</span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
  if (addons.length === 0) {
    return (
      <div className="text-sm font-mono text-[var(--ink)]/80 uppercase tracking-wider font-semibold">
        No se han encontrado complementos.
      </div>
    );
  }
  return (
    <ul className="space-y-3.5">
      {addons.map((a, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm md:text-base leading-relaxed font-medium text-[var(--ink)]">
          <span className="text-[var(--coral)] font-bold shrink-0 text-base">·</span>
          <span>{cleanAddonText(a)}</span>
        </li>
      ))}
    </ul>
  );
}

interface TripGridDetailProps {
  trip?: Trip | null;
  isLoading?: boolean;
  isError?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onProceedToBudget?: (date?: string) => void;
  highlightsDetailed?: DetailedItem[];
  addonsDetailed?: DetailedItem[];
}

export function TripGridDetail({
  trip,
  isLoading = false,
  isError = false,
  error = null,
  onRetry,
  onProceedToBudget,
  highlightsDetailed,
  addonsDetailed,
}: TripGridDetailProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey | null>("program");
  const [hoveredDayImages, setHoveredDayImages] = useState<string[] | undefined>(undefined);
  // Catalog trips: "Get My Budget" opens the enquiry popup instead of the booking engine.
  const [budgetOpen, setBudgetOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[500px] border-2 border-[var(--ink)] font-mono bg-[var(--paper)]">
        <div className="animate-spin w-8 h-8 border-4 border-[var(--ink)] border-t-transparent rounded-full mb-4" />
        <span className="text-xs uppercase tracking-[0.2em] font-bold">Cargando datos del viaje...</span>
      </div>
    );
  }

  if (isError || !trip) {
    return (
      <div className="p-10 flex flex-col items-center justify-center min-h-[500px] border-2 border-[var(--ink)] font-mono bg-[#FFF5F5]">
        <div className="text-sm font-bold uppercase tracking-[0.15em] text-red-600 mb-2">
          {error ?? "No se pudieron obtener los detalles del viaje"}
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="bg-[var(--ink)] text-[var(--paper)] px-4 py-2 text-xs font-bold uppercase tracking-widest border border-[var(--ink)] hover:bg-neutral-800 transition-colors"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  const safeTrip = trip;
  const programDays = trip.program ?? [];
  const highlights = trip.highlights ?? [];
  const hotels = trip.hotels ?? [];
  const addons = trip.addons ?? [];
  const departures = trip.departures ?? [];

  const handleProceedToBudget = (date?: string) => {
    if (trip.mapCategoryOverride === "catalog") {
      setBudgetOpen(true);
      return;
    }
    if (onProceedToBudget) {
      onProceedToBudget(date);
      return;
    }
    navigate({
      to: "/book/$slug",
      params: { slug: trip.slug },
      search: {
        date: date || undefined,
        tourId: departures.find((d) => d.date === date)?.tourId,
      },
    });
  };

  function renderPanelContent(key: TabKey) {
    switch (key) {
      case "program":
        return <ProgramPanel programDays={programDays} onDayHover={setHoveredDayImages} />;
      case "highlights":
        return (
          <HighlightsPanel
            highlights={highlights}
            detailed={highlightsDetailed}
            onHover={setHoveredDayImages}
          />
        );
      case "hotels":
        return <HotelsPanel hotels={hotels} />;
      case "price":
        return <PriceTermsPanel trip={safeTrip} departures={departures} onProceedToBudget={handleProceedToBudget} />;
      case "addons":
        return (
          <AddOnsPanel addons={addons} detailed={addonsDetailed} onHover={setHoveredDayImages} />
        );
      case "tasks":
        return <TasksPanel tasks={safeTrip.postBookingTasks || []} />;
    }
  }

  return (
    <div className="w-full font-mono bg-[var(--paper)] text-[var(--ink)]">
      {trip.mapCategoryOverride === "catalog" && (
        <CatalogBudgetDialog
          open={budgetOpen}
          onOpenChange={setBudgetOpen}
          tripName={trip.destination}
          tripSlug={trip.slug}
        />
      )}
      <div className="flex flex-col lg:flex-row border-2 border-[var(--ink)] lg:h-[680px]">
        <div className="lg:w-1/2 shrink-0 h-72 lg:h-full overflow-hidden bg-neutral-900 border-b-2 lg:border-b-0 lg:border-r-2 border-[var(--ink)] relative">
          {trip.image || hoveredDayImages?.[0] ? (
            <img
              src={hoveredDayImages?.[0] || trip.image}
              alt={trip.destination}
              className="w-full h-full object-cover object-center transition-opacity duration-200"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white text-xs uppercase p-4 text-center">
              Sin imagen principal
            </div>
          )}
          {hoveredDayImages && hoveredDayImages.length > 0 && (
            <span className="absolute bottom-3 left-3 bg-[var(--ink)]/80 text-[var(--paper)] font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full">
              Foto del día
            </span>
          )}
          <button
            onClick={() => handleProceedToBudget(departures[0]?.date)}
            className="absolute bottom-4 right-4 bg-[var(--coral)] hover:opacity-90 text-[var(--paper)] font-mono font-extrabold text-sm md:text-base uppercase px-6 py-2.5 rounded-full border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] transition-transform active:translate-y-0.5 tracking-wide cursor-pointer"
          >
            • {(trip.bookingCtaLabel ?? "SOLICITAR PRESUPUESTO").toUpperCase()} •
          </button>
        </div>

        <div className="hidden lg:flex flex-1 flex-row overflow-hidden">
          {TABS.map((tab) => {
            const expanded = activeTab === tab.key;
            return (
              <div
                key={tab.key}
                className="h-full flex flex-row overflow-hidden border-r border-[var(--ink)]/20 last:border-r-0 shrink-0"
                style={{
                  flex: expanded ? "1 1 0%" : `0 0 ${COLLAPSED_PX}px`,
                  transition: "flex 350ms ease-in-out",
                }}
              >
                <div
                  className={`h-full overflow-y-auto ${expanded ? "border-r border-[var(--ink)]/20" : ""}`}
                  style={{
                    flex: expanded ? "1 1 0%" : "0 0 0px",
                    transition: "flex 350ms ease-in-out",
                  }}
                >
                  {expanded && (
                    <div className="p-6 md:p-8 space-y-6 min-w-[240px]">
                      {renderPanelContent(tab.key)}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setActiveTab(expanded ? null : tab.key)}
                  className="h-full shrink-0 flex items-center justify-center group cursor-pointer"
                  style={{ width: `${COLLAPSED_PX}px` }}
                >
                  <span
                    className={`font-mono font-extrabold text-xs md:text-sm tracking-[0.14em] uppercase whitespace-nowrap rounded-2xl px-2 py-3 transition-colors ${
                      expanded ? "" : "bg-[var(--paleblue)] group-hover:opacity-80"
                    }`}
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {tab.label} ·
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex lg:hidden flex-col w-full divide-y divide-[var(--ink)] border-t border-[var(--ink)]/20 lg:border-t-0">
          {TABS.map((tab) => {
            const expanded = activeTab === tab.key;
            return (
              <div key={tab.key} className="flex flex-col">
                <button
                  onClick={() => setActiveTab(expanded ? null : tab.key)}
                  className={`w-full flex items-center justify-between px-5 py-4 text-left font-mono font-extrabold text-sm md:text-base tracking-[0.15em] uppercase transition-colors duration-150 cursor-pointer ${
                    expanded ? "bg-[var(--paleblue)] text-[var(--ink)]" : "bg-[var(--paper)] text-[var(--ink)]/80 hover:bg-[var(--paleblue)]/40"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-[14px] font-mono leading-none font-bold shrink-0 ml-4">
                    {expanded ? "[-]" : "[+]"}
                  </span>
                </button>

                {expanded && (
                  <div className="p-5 bg-[var(--paper)] border-t border-[var(--ink)]/10 space-y-6 animate-in fade-in slide-in-from-top-2 duration-200">
                    {renderPanelContent(tab.key)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
