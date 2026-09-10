import { useEffect, useMemo, useRef, useState } from "react";
import { MessageCircle, X, Send, User, Mail, Sparkles, CheckCircle2, ArrowRight, Edit2 } from "lucide-react";
import { fetchTrip, createInquiry, DEFAULT_MOT_TRIPS } from "@/lib/api";
import type { Trip, HotelItem, TripPackage } from "./TripCard";

type BotLink = { label: string; href: string; isLeadAction?: boolean };
type ChatMessage = { role: "user" | "bot"; text: string; links?: BotLink[] };

interface LeadProfile {
  name: string;
  email: string;
  phone?: string;
  isCaptured: boolean;
}

const STORAGE_KEY = "artchitectours_chat_lead_es";

const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const ALIASES: Record<string, string> = {
  japon: "japan",
  japón: "japan",
  tokio: "japan",
  tokyo: "japan",
  kioto: "japan",
  chicago: "chicago",
  "nueva york": "new-york",
  "new york": "new-york",
  eeuu: "chicago",
  francia: "france",
  paris: "paris",
  parís: "paris",
  niza: "france",
  "sur de francia": "southern-france",
  marsella: "southern-france",
  firminy: "southern-france",
  ronchamp: "southern-france",
  lyon: "lyon-and-basel",
  basilea: "lyon-and-basel",
  rin: "lyon-and-basel",
  brasil: "brazil",
  niemeyer: "niemeyer",
  inhotim: "brazil",
  españa: "spain",
  espana: "spain",
  barcelona: "barcelona",
  andalucia: "andalusia",
  gaudi: "barcelona",
  gaudí: "barcelona",
  marruecos: "morocc",
  marrakech: "morocc",
  casablanca: "morocc",
  finlandia: "helsinki",
  helsinki: "helsinki",
  aalto: "aalto",
  argentina: "argentina",
  uruguay: "uruguay",
  noruega: "oslo",
  oslo: "oslo",
  copenhague: "copenhague",
  dinamarca: "copenhagen",
  dubai: "dubai",
  dubái: "dubai",
  venecia: "venice",
  italia: "venice",
  milan: "milan",
  milán: "milan",
};

function norm(s: string): string {
  return s.toLowerCase().trim();
}

function words(s: string): string[] {
  return norm(s)
    .split(/[^a-z0-9áéíóúñ]+/)
    .filter((w) => w.length >= 3);
}

function isScheduled(trip: Trip): boolean {
  if (trip.status === "Completed") return false;
  return (trip.departures?.length ?? 0) > 0 || Boolean(trip.departureDate);
}

function nextDepartureTime(trip: Trip): number | null {
  const dates: number[] = [];
  for (const d of trip.departures ?? []) {
    const t = new Date(d.date).getTime();
    if (!Number.isNaN(t)) dates.push(t);
  }
  if (trip.departureDate) {
    const t = new Date(trip.departureDate).getTime();
    if (!Number.isNaN(t)) dates.push(t);
  }
  if (dates.length === 0) return null;
  return Math.min(...dates);
}

function formatDepartureDate(ts: number | null): string {
  if (!ts) return "Consultar fechas";
  const d = new Date(ts);
  return d.toLocaleDateString("es-ES", { month: "short", day: "numeric", year: "numeric" });
}

function matchesTrip(q: string, trip: Trip): boolean {
  const queryLower = norm(q);
  const titleText = (trip as any).title || trip.destination || "";
  const cityText = (trip as any).city || "";
  const titleLower = norm(titleText);
  const cityLower = norm(cityText);
  const countryLower = norm(trip.country ?? "");

  for (const [alias, term] of Object.entries(ALIASES)) {
    if (queryLower.includes(alias)) {
      if (titleLower.includes(term) || cityLower.includes(term) || countryLower.includes(term)) {
        return true;
      }
    }
  }

  const queryWords = words(q);
  if (queryWords.length === 0) return false;

  const targetText = `${titleLower} ${cityLower} ${countryLower}`;
  return queryWords.some((w) => targetText.includes(w));
}

function findBestMatches(q: string, trips: Trip[], limit = 3): Trip[] {
  const matched = trips.filter((t) => matchesTrip(q, t));
  if (matched.length === 0) return [];

  return matched
    .sort((a, b) => {
      const aSched = isScheduled(a) ? 1 : 0;
      const bSched = isScheduled(b) ? 1 : 0;
      if (aSched !== bSched) return bSched - aSched;
      const aTime = nextDepartureTime(a) ?? Infinity;
      const bTime = nextDepartureTime(b) ?? Infinity;
      return aTime - bTime;
    })
    .slice(0, limit);
}

function formatIncludedServices(trip: Trip): string[] {
  const inc: string[] = [];
  const rawIncluded = (trip as any).includedServices || trip.included || [];
  const inclText = norm(rawIncluded.join(" "));
  if (inclText.includes("flight") || inclText.includes("vuelo")) inc.push("Vuelos internacionales / regionales");
  if (inclText.includes("hotel") || inclText.includes("alojamiento")) inc.push("Hoteles boutique / seleccionados por arquitectos");
  if (inclText.includes("guide") || inclText.includes("guía") || inclText.includes("architect")) inc.push("Visitas con arquitecto experto local");
  if (inclText.includes("ticket") || inclText.includes("entrada") || inclText.includes("museum")) inc.push("Entradas a edificios emblemáticos");
  if (inc.length === 0) {
    inc.push("Alojamiento de calidad y visitas privadas", "Guía arquitecto local experto", "Acceso reservado a obras maestras");
  }
  return inc;
}

const CHATBOT_CSS = `
@keyframes atcPulseGlow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(240, 93, 59, 0.4); }
  50% { box-shadow: 0 0 0 12px rgba(240, 93, 59, 0); }
}
@keyframes atcSlideUp {
  from { opacity: 0; transform: translateY(16px) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes atcBounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
.atc-chat-trigger { animation: atcPulseGlow 3s infinite; }
.atc-chat-panel { animation: atcSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
.atc-dot { width: 6px; height: 6px; background-color: var(--ink); border-radius: 50%; display: inline-block; animation: atcBounce 1.4s infinite ease-in-out both; }
.atc-scroll::-webkit-scrollbar { width: 4px; }
.atc-scroll::-webkit-scrollbar-thumb { background: rgba(0, 0, 0, 0.2); border-radius: 4px; }
`;

export function HomeChatbot({ trips }: { trips: Trip[] }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [lead, setLead] = useState<LeadProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email && parsed.name) {
          return { ...parsed, isCaptured: true };
        }
      }
    } catch {}
    return { name: "", email: "", isCaptured: false };
  });

  const [leadStep, setLeadStep] = useState<"none" | "name" | "contact">("none");
  const ctxRef = useRef({
    pendingAction: null as null | "quote" | "itinerary" | "callback",
    lastName: "",
    lastTripSlug: "",
    customDetails: "",
  });

  useEffect(() => {
    if (lead.isCaptured) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lead));
      } catch {}
    }
  }, [lead]);

  useEffect(() => {
    if (messages.length === 0) {
      const greeting = lead.isCaptured
        ? `¡Hola de nuevo ${lead.name.split(" ")[0]}! Soy tu Asesor Virtual de Arquitectura en Artchitectours. ¿En qué viaje o destino estás interesado hoy?`
        : "¡Hola! Bienvenido a Artchitectours. Soy tu Asesor Virtual de Arquitectura. Puedo sugerirte rutas exclusivas, cotizar viajes personalizados o consultar fechas de próximas salidas. ¿Qué ciudad o país te gustaría explorar?";

      setMessages([
        {
          role: "bot",
          text: greeting,
          links: [
            { label: "Ver todos los viajes", href: "/trips" },
            { label: "Diseña Tu Propio Viaje", href: "/make-your-own-trip" },
          ],
        },
      ]);
    }
  }, [lead, messages.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, leadStep]);

  function resetLead() {
    setLead({ name: "", email: "", isCaptured: false });
    localStorage.removeItem(STORAGE_KEY);
    setLeadStep("name");
    setMessages((prev) => [
      ...prev,
      { role: "bot", text: "Actualicemos tus datos de contacto. Por favor, introduce tu nombre completo:" },
    ]);
  }

  async function processLeadSubmission(userInput: string) {
    if (leadStep === "name") {
      const nameVal = userInput.trim();
      if (!nameVal || nameVal.length < 2) {
        setMessages((prev) => [
          ...prev,
          { role: "user", text: userInput },
          { role: "bot", text: "Por favor, introduce un nombre válido para personalizar tu propuesta." },
        ]);
        return;
      }
      setLead((prev) => ({ ...prev, name: nameVal }));
      setLeadStep("contact");
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userInput },
        { role: "bot", text: `¡Encantado, ${nameVal.split(" ")[0]}! ¿A qué correo electrónico o teléfono deseas que enviemos tu itinerario o presupuesto?` },
      ]);
      return;
    }

    if (leadStep === "contact") {
      const contactVal = userInput.trim();
      const isEmail = contactVal.includes("@") && contactVal.includes(".");
      const isPhone = contactVal.replace(/[^0-9]/g, "").length >= 7;

      if (!isEmail && !isPhone) {
        setMessages((prev) => [
          ...prev,
          { role: "user", text: userInput },
          { role: "bot", text: "Por favor, facilita un email válido (ej. ana@ejemplo.com) o un número de teléfono de contacto." },
        ]);
        return;
      }

      const updatedLead: LeadProfile = {
        name: lead.name,
        email: isEmail ? contactVal : `${lead.name.toLowerCase().replace(/\s+/g, ".")}@contacto.cliente`,
        phone: isPhone ? contactVal : undefined,
        isCaptured: true,
      };

      setLead(updatedLead);
      setLeadStep("none");

      const tripName = ctxRef.current.lastName || "Viaje de Arquitectura a Medida";

      try {
        await createInquiry({
          firstName: updatedLead.name.split(" ")[0],
          lastName: updatedLead.name.split(" ").slice(1).join(" ") || "Cliente Chat",
          email: updatedLead.email,
          phone: updatedLead.phone || "+34 600 000 000",
          destination: tripName,
          inquiryType: "Solicitud Chatbot Virtual",
          message: `Solicitud recibida mediante el asistente virtual para: ${tripName}.\nDetalles adicionales: ${ctxRef.current.customDetails || "Interés general en viaje de arquitectura"}.`,
          language: "Spanish",
        });
      } catch (e) {
        console.error("Inquiry error from chatbot", e);
      }

      setMessages((prev) => [
        ...prev,
        { role: "user", text: userInput },
        {
          role: "bot",
          text: `¡Perfecto, ${updatedLead.name.split(" ")[0]}! Hemos registrado tu solicitud para "${tripName}". Uno de nuestros arquitectos asesores revisará los detalles y te enviará la propuesta en 24-48h.`,
          links: [
            { label: "Ver más viajes programados", href: "/trips" },
            { label: "Ir al formulario de contacto", href: "/contact#form" },
          ],
        },
      ]);
    }
  }

  async function handleSend(customText?: string) {
    const textToSend = customText ?? input;
    if (!textToSend.trim() || busy) return;

    if (!customText) setInput("");

    if (leadStep !== "none") {
      await processLeadSubmission(textToSend);
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text: textToSend }]);
    setBusy(true);

    const q = norm(textToSend);

    if (
      q.includes("presupuesto") ||
      q.includes("cotiz") ||
      q.includes("reservar") ||
      q.includes("solicitar") ||
      q.includes("precio") ||
      q.includes("cuanto cuesta")
    ) {
      if (!lead.isCaptured) {
        setBusy(false);
        setLeadStep("name");
        ctxRef.current.customDetails = textToSend;
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Con mucho gusto te preparamos un presupuesto a medida. Para enviártelo con todos los detalles de visitas y alojamiento, ¿cuál es tu nombre completo?",
          },
        ]);
        return;
      }
    }

    setTimeout(() => {
      const matches = findBestMatches(textToSend, trips, 3);

      if (matches.length > 0) {
        const top = matches[0];
        const tripTitle = (top as any).title || top.destination;
        const tripCity = (top as any).city || "";
        const tripDesc = (top as any).description || top.intro || "";
        ctxRef.current.lastName = tripTitle;
        ctxRef.current.lastTripSlug = top.slug;

        const nextDate = nextDepartureTime(top);
        const dateStr = formatDepartureDate(nextDate);
        const includes = formatIncludedServices(top);

        let reply = `He encontrado una excelente propuesta: **${tripTitle}** (${tripCity ? `${tripCity}, ` : ""}${top.country}).\n\n`;
        reply += `• **Próxima salida:** ${dateStr}\n`;
        reply += `• **Servicios incluidos:** ${includes.join(" · ")}\n`;
        if (tripDesc) reply += `\n${tripDesc.slice(0, 160)}...\n`;

        const botLinks: BotLink[] = [
          { label: `Ver ${tripTitle}`, href: `/trips/${top.slug}` },
          { label: "Solicitar presupuesto personalizado", href: "#lead", isLeadAction: true },
        ];

        setMessages((prev) => [
          ...prev,
          { role: "bot", text: reply, links: botLinks },
        ]);
      } else if (q.includes("vuelo") || q.includes("avion") || q.includes("flight")) {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Nuestros paquetes incluyen la opción de gestionar vuelos internacionales y conexiones locales con tarifas preferenciales. Además, todos los traslados y visitas en destino están coordinados por nuestros arquitectos locales.",
            links: [
              { label: "Ver servicios de viaje", href: "/services" },
              { label: "Diseñar itinerario personalizado", href: "/make-your-own-trip" },
            ],
          },
        ]);
      } else if (q.includes("grupo") || q.includes("universidad") || q.includes("colegio") || q.includes("estudiante")) {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Organizamos viajes especiales para escuelas de arquitectura, universidades y colegios profesionales con precios ajustados a estudiantes, créditos universitarios y gestión integral de visitas privadas.",
            links: [
              { label: "Servicios para grupos educativos", href: "/services?service=group-trips" },
              { label: "Solicitar propuesta de grupo", href: "/contact#form" },
            ],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Contamos con más de 60 itinerarios curados por arquitectos en Europa, América y Asia. Puedes explorar nuestro catálogo interactivo o diseñar tu propio viaje desde cero.",
            links: [
              { label: "Ver catálogo de viajes", href: "/trips" },
              { label: "Herramienta Diseña Tu Viaje", href: "/make-your-own-trip" },
              { label: "Contactar con un asesor", href: "/contact#form" },
            ],
          },
        ]);
      }

      setBusy(false);
    }, 450);
  }

  function handleLinkClick(e: React.MouseEvent<HTMLAnchorElement>, link: BotLink) {
    if (link.href === "#lead" || link.isLeadAction) {
      e.preventDefault();
      if (!lead.isCaptured) {
        setLeadStep("name");
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: "Perfecto. Para enviarte la propuesta personalizada y cotización oficial, ¿nos indicas tu nombre completo?",
          },
        ]);
      } else {
        processLeadSubmission(`Solicitud directa de presupuesto para ${ctxRef.current.lastName || "viaje seleccionado"}`);
      }
    }
  }

  const suggestions =
    leadStep !== "none"
      ? []
      : ctxRef.current.lastName
      ? [
          `Presupuesto para ${ctxRef.current.lastName}`,
          "¿Qué servicios incluye?",
          "¿Fechas de salidas?",
          "Ver otros viajes similares",
        ]
      : [
          "Recomendar un viaje",
          "Diseñar viaje personalizado",
          "¿Vuelos incluidos?",
          "Próximas salidas programadas",
        ];

  const inputPlaceholder =
    leadStep === "name"
      ? "Introduce tu nombre completo..."
      : leadStep === "contact"
      ? "Introduce tu email o teléfono..."
      : "Pregunta sobre viajes, destinos, itinerarios...";

  return (
    <>
      <style>{CHATBOT_CSS}</style>

      {/* Floating Trigger Button: Positioned above fixed footer */}
      {!open && (
        <button
          type="button"
          aria-label="Abrir asistente de viajes"
          onClick={() => setOpen(true)}
          className="atc-chat-trigger fixed bottom-[6.5rem] right-4 md:right-6 z-[60] flex h-16 w-16 items-center justify-center rounded-full bg-[#f05d3b] text-white shadow-[4px_4px_0_0_var(--ink)] ring-2 ring-[var(--paper)] transition hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <MessageCircle className="h-7 w-7" />
        </button>
      )}

      {/* Expanded Chatbot Modal */}
      {open && (
        <div className="atc-chat-panel fixed bottom-[5.5rem] right-3 md:right-5 z-[60] flex h-[min(39rem,calc(100vh-11rem))] w-[min(30rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[var(--ink)] bg-[var(--paper)] shadow-[6px_6px_0_0_var(--ink)]">
          {/* Header */}
          <header className="flex items-center gap-3 bg-[var(--ink)] px-5 py-3.5 text-[var(--paper)] border-b border-neutral-800">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f05d3b] text-white shadow-sm">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-[16px] font-black uppercase tracking-[0.12em] text-white">Asistente Virtual</p>
                {lead.isCaptured && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Lead Verificado</span>
                  </span>
                )}
              </div>
              <p className="truncate text-[12px] text-neutral-300 mt-0.5">
                {lead.isCaptured ? (
                  <span className="flex items-center gap-1">
                    <span>
                      {lead.name} · {lead.email}
                    </span>
                    <button
                      type="button"
                      onClick={resetLead}
                      title="Editar datos de contacto"
                      className="text-[#f05d3b] hover:underline ml-1 font-bold inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Edit2 className="w-2.5 h-2.5" />
                      <span>Editar</span>
                    </button>
                  </span>
                ) : (
                  <span>Asesor Oficial de Viajes Artchitectours</span>
                )}
              </p>
            </div>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-neutral-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Messages Scroll Area */}
          <div
            ref={scrollRef}
            className="atc-scroll flex-1 space-y-4 overflow-y-auto bg-[oklch(0.975_0.004_90)] px-4 py-5"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={"flex flex-col " + (m.role === "user" ? "items-end" : "items-start")}
              >
                <span
                  className={
                    "max-w-[88%] whitespace-pre-line px-4 py-3 text-[15px] leading-relaxed shadow-sm " +
                    (m.role === "user"
                      ? "rounded-2xl rounded-br-md bg-[var(--ink)] text-[var(--paper)]"
                      : "rounded-2xl rounded-bl-md border border-[var(--ink)]/15 bg-[var(--paper)] text-[var(--ink)]")
                  }
                >
                  {m.text}
                </span>

                {m.links && m.links.length > 0 && (
                  <div className="mt-2.5 flex flex-col gap-1.5 w-full max-w-[88%]">
                    {m.links.map((l, lIdx) => (
                      <a
                        key={lIdx}
                        href={l.href}
                        onClick={(e) => handleLinkClick(e, l)}
                        className={`inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg text-[13.5px] font-bold transition shadow-sm ${
                          l.isLeadAction || l.href === "#lead"
                            ? "bg-[#f05d3b] text-white hover:bg-[#d84e2e]"
                            : "bg-[var(--paper)] border border-[var(--ink)]/20 text-[var(--ink)] hover:border-[#f05d3b] hover:text-[#f05d3b]"
                        }`}
                      >
                        <span>{l.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {busy && (
              <div className="flex w-fit items-center gap-2 rounded-2xl rounded-bl-md border border-[var(--ink)]/15 bg-[var(--paper)] px-4 py-3.5 shadow-sm">
                <span className="atc-dot" />
                <span className="atc-dot" style={{ animationDelay: "0.15s" }} />
                <span className="atc-dot" style={{ animationDelay: "0.3s" }} />
              </div>
            )}
          </div>

          {/* Quick Suggestions Strip */}
          {suggestions.length > 0 && (
            <div className="atc-scroll flex gap-2 overflow-x-auto border-t border-[var(--ink)]/10 px-4 py-2.5 bg-[var(--paper)]">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  disabled={busy}
                  className="shrink-0 whitespace-nowrap rounded-full border border-[var(--ink)]/25 px-3.5 py-1 text-[13px] font-semibold text-[var(--ink)]/80 transition hover:border-[#f05d3b] hover:bg-[#f05d3b] hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input Form */}
          <form
            className="flex items-center gap-2 border-t border-[var(--ink)]/10 p-3 bg-[var(--paper)]"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
          >
            <div className="relative flex-1">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={inputPlaceholder}
                type={leadStep === "contact" ? "email" : "text"}
                autoFocus
                className="w-full rounded-full border border-[var(--ink)]/25 bg-[var(--paper)] pl-4 pr-10 py-2.5 text-[14.5px] text-[var(--ink)] outline-none transition focus:border-[#f05d3b] focus:ring-1 focus:ring-[#f05d3b]"
              />
              {leadStep === "name" && (
                <User className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              )}
              {leadStep === "contact" && (
                <Mail className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              )}
            </div>

            <button
              type="submit"
              aria-label="Enviar"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f05d3b] text-white transition hover:bg-[#d84e2e] disabled:opacity-40 shadow-sm cursor-pointer"
              disabled={!input.trim() || busy}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
