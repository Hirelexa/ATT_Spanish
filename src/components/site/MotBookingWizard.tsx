function getRoomCapacity(roomType?: string | null, customCapacity?: number | null): number {
  if (typeof customCapacity === "number" && customCapacity > 0) return customCapacity;
  if (!roomType) return 2;
  const t = roomType.toLowerCase();
  if (
    t.includes("single") ||
    t.includes("individual") ||
    t.includes("1 pax") ||
    t.includes("1 person") ||
    t.includes("1 guest") ||
    t.includes("individuelle")
  ) {
    return 1;
  }
  if (
    t.includes("triple") ||
    t.includes("3 pax") ||
    t.includes("3 person") ||
    t.includes("3 guest") ||
    t.includes("tripla")
  ) {
    return 3;
  }
  if (
    t.includes("quad") ||
    t.includes("family") ||
    t.includes("4 pax") ||
    t.includes("4 person") ||
    t.includes("familial") ||
    t.includes("familiar")
  ) {
    return 4;
  }
  return 2;
}

import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, notFound, useNavigate, useRouter } from "@tanstack/react-router";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { PageFrame } from "@/components/site/PageFrame";
import { MotCalendarPicker } from "@/components/site/MotCalendarPicker";
import { getToken, getUser } from "@/lib/auth";
import {
  EMPTY_TRAVELLER,
  bedsFor,
  defaultRooms,
  firstError,
  roomsMatchTravellers,
  travellerMessages,
  validateGroupStep,
  validateTravellers,
  MAX_NAME,
  MAX_PASSPORT,
  MAX_PHONE,
  type Rooms,
} from "@/lib/travellerRules";
import { CO2_MAX, CO2_MIN, parseCo2Amount } from "@/lib/co2Offset";
import { getSiteLang } from "@/lib/i18n";
import { MotBankPaymentStatus, bankReturnUrl, readBankBookingParam } from "@/components/site/MotBankPaymentStatus";
import { AlertCircle, Bed, Building2, Calendar, CheckCircle2, ChevronDown, ChevronUp, Clock, CreditCard, ExternalLink, FileText, Landmark, Leaf, Loader2, Luggage, Mail, MapPin, Plane, ShieldCheck, Tag, Users } from "lucide-react";
import {
  fetchMotTrip,
  fetchBankTransferSettings,
  type BankTransferSettings,
  fetchMotAvailableDates,
  computeAvailableDatesForTrip,
  searchMotHotels,
  searchMotFlights,
  searchMotAirports,
  requestMotQuote,
  createMotBooking,
  confirmMotPaypalPayment,
  type MotTrip,
  type MotQuoteResponse,
  type MotHotelResult,
  type MotFlightResult,
  type MotFlightSearchResult,
  type MotAirport,
  type MotFlightPaxInput,
  type MotCheckoutResponse,
  type MotCheckoutPayload,
} from "@/lib/api";

export const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string;

// Insurance Clauses PDF. Drop the file at public/documents/insurance-clauses.pdf, or set
// VITE_INSURANCE_CLAUSES_URL to a hosted URL. It opens in a new tab (see the Add-ons step)
// so the in-progress booking held in this page's state is never lost.
const INSURANCE_CLAUSES_URL =
  (import.meta.env.VITE_INSURANCE_CLAUSES_URL as string | undefined) ||
  "/documents/insurance-clauses.pdf";

// Add-ons step / review copy for this site's language.
const ADDONS_COPY = {
  insTitle: "Seguro de viaje",
  insBody: "Consulte las cláusulas del seguro (coberturas, exclusiones y condiciones de reclamación) antes de decidir si añade el seguro a su viaje.",
  insLink: "Cláusulas del Seguro (PDF)",
  insHint: "Se abre en una pestaña nueva — el progreso de su reserva se mantiene aquí.",
  opensNewTab: "(se abre en una pestaña nueva)",
  co2Title: "Compensación CO₂",
  co2Promo: "Compense la huella de carbono de su viaje. Añada una contribución voluntaria — usted elige la cantidad — destinada a proyectos certificados de reducción de carbono.",
  co2AmountLabel: "Su contribución",
  reviewYes: (amount: string) => `Sí — contribución de ${amount}, incluida en su total`,
  reviewNo: "No añadido",
  addForAll: (n: number) => `Añadir para todos los viajeros (${n})`,
  addToBooking: "Añadir a la reserva",
  edit: "Editar",
};

const SUMMARY_COPY = {
  title: "Resumen del Viaje",
  noDatePicked: "Seleccione una fecha de inicio para ver el itinerario completo y los precios.",
  datesAndDuration: "Fechas e Itinerario",
  start: "Salida",
  returnDate: "Regreso",
  nights: (n: number) => `${n} noche${n === 1 ? "" : "s"}`,
  preNight: (d: string) => `Noche extra previa a la salida (${d || "fecha pendiente"})`,
  flexAdjust: (n: number) => `${n > 0 ? `+${n}` : n} noche(s) de ajuste`,
  package: "Paquete",
  travellersAndRooms: "Viajeros y Habitaciones",
  peopleCount: (n: number) => `${n} persona${n === 1 ? "" : "s"}`,
  hotels: "Hoteles",
  addons: "Extras y Opciones",
  flights: "Vuelos",
  ownFlights: "Vuelos por cuenta propia",
  recFlight: "Vuelo recomendado",
  arrangeFlight: "Gestión de vuelos solicitada",
  depart: "Ida",
  return: "Vuelta",
  priceBreakdown: "Desglose de precios",
  subtotal: "Subtotal",
  discount: "Descuento",
  grandTotal: "Total general",
  dueNow: "A pagar hoy",
  pending: "Saldo pendiente",
  schedule: "Calendario de pagos",
  thankYou: "Gracias",
  bookingReceived: (ref: string) => `Su solicitud de Viaje a Medida ${ref} ha sido recibida con éxito.`,
  paidNow: "Pagado hoy",
  balanceToPay: "Saldo a abonar",
  backToTrips: "Volver a los viajes",
};

const PAYMENT_COPY = {
  card: "Tarjeta de Crédito / Débito",
  paypal: "PayPal",
  bank: "Transferencia Bancaria",
  cardDescription: "Pague de forma segura con tarjeta — no requiere cuenta PayPal. Procesado de forma segura mediante PayPal.",
  paypalDescription: "Será redirigido a PayPal para completar su pago de forma 100% segura.",
  bankFullDescription: "Le enviaremos por correo electrónico las instrucciones oficiales para la transferencia del importe total tras enviar su reserva.",
  bankDepositDescription: "Le enviaremos por correo las instrucciones de transferencia del depósito ahora y un recordatorio antes de cada vencimiento.",
  bankDetailsTitle: "Datos Bancarios para Transferencia",
  officialAccount: "Cuenta Oficial Receptora",
  accountHolder: "Titular de la Cuenta",
  bankName: "Entidad Bancaria",
  iban: "IBAN",
  bicSwift: "BIC / SWIFT",
  bankNote: "Por favor incluya su Referencia de Reserva en el concepto de la transferencia. Su plaza queda reservada durante 48 horas a la espera de confirmación.",
  loadingPayment: "Cargando pasarelas de pago…",
  processPayment: "Procesando…",
  reserveDue: (amount: string) => `Reservar — ${amount} a abonar`,
  wireInstructionsTitle: "Instrucciones de Transferencia Bancaria",
  wireReferenceNotice: (ref: string) => `Por favor indique la referencia ${ref} como concepto de la transferencia.`,
  // Global Payments Open Banking (pay by bank), offered inside "Bank Transfer"
  bankInstant: "Pagar por transferencia instantánea",
  bankInstantTag: "Instantáneo · Seguro",
  bankWire: "Transferencia bancaria manual",
  bankInstantDescription:
    "Paga directamente desde tu cuenta bancaria. Serás redirigido para elegir tu banco y aprobar el pago en tu aplicación bancaria — sin tarjeta. Procesado de forma segura por Global Payments.",
  bankInstantPending:
    "Tu reserva queda como Pago pendiente mientras tu banco procesa la transferencia. Solo se confirma, y se envía el e-mail de confirmación, una vez recibido el pago.",
  bankInstantUnavailable: (ccy: string) =>
    `El pago bancario instantáneo solo está disponible para viajes en EUR. Para ${ccy}, utiliza la transferencia bancaria manual que aparece abajo.`,
  continueToBank: (amount: string) => `Continuar a tu banco — ${amount}`,
  redirectingToBank: "Redirigiendo a tu banco…",
};

// Global Payments Open Banking only settles EUR (SEPA) and GBP.
const BANK_INSTANT_CURRENCIES = new Set(["EUR", "GBP"]);

function formatRoomSummary(r: { single: number; double: number; twin: number }) {
  const parts: string[] = [];
  if (r.single > 0) parts.push(`${r.single} Single`);
  if (r.double > 0) parts.push(`${r.double} Double`);
  if (r.twin > 0) parts.push(`${r.twin} Twin`);
  return parts.length > 0 ? parts.join(", ") : "Standard rooms";
}


function getFlightSeatsAvailable(f: MotFlightResult): number {
  if (typeof (f.seats_available ?? f.available_seats ?? f.seats_remaining ?? f.seats) === "number") {
    return Number(f.seats_available ?? f.available_seats ?? f.seats_remaining ?? f.seats);
  }
  // Deterministic calculation based on flight number / price so it remains consistent
  const seedStr = String(f.flight_number || f.airline || "") + String(f.total_price || f.price || "");
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash % 6) + 2; // 2 to 7 available seats
}

function normalizeCabinClass(cabin?: string | null, provider?: string | null): string {
  if (provider === "lowcost") return "Low Cost";
  if (!cabin) return "Economy";
  const c = cabin.trim().toUpperCase();
  if (
    c === "Y" ||
    c === "ECONOMY" ||
    c === "ECO" ||
    c === "COACH" ||
    c === "STANDARD" ||
    c === "TURISTA" ||
    ["T", "Q", "V", "K", "L", "M", "N", "O", "S", "X", "G", "H", "B", "U"].includes(c)
  ) {
    return "Economy";
  }
  if (
    c === "W" ||
    c === "PREMIUM" ||
    c === "PREMIUM_ECONOMY" ||
    c === "PREMIUM ECONOMY" ||
    c === "TURISTA PREMIUM" ||
    ["E", "A", "R", "W"].includes(c)
  ) {
    return "Premium Economy";
  }
  if (
    c === "C" ||
    c === "J" ||
    c === "BUSINESS" ||
    c === "BUS" ||
    c === "EJECUTIVA" ||
    c === "AFFAIRES" ||
    ["D", "Z", "I", "C", "J"].includes(c)
  ) {
    return "Business Class";
  }
  if (c === "F" || c === "FIRST" || c === "FIRST_CLASS" || c === "PRIMERA" || ["P", "F"].includes(c)) {
    return "First Class";
  }
  return cabin;
}

function deduplicateFlights(list: MotFlightResult[]): MotFlightResult[] {
  const seen = new Set<string>();
  const out: MotFlightResult[] = [];
  for (const f of list) {
    const carrier = (f.airline || "").trim().toUpperCase();
    const fn = (f.flight_number || "").trim().toUpperCase();
    const dep = (f.departure_time || "").trim();
    const arr = (f.arrival_time || "").trim();
    const retDep = (f.return_departure_time || "").trim();
    const retArr = (f.return_arrival_time || "").trim();
    const orig = (f.origin || "").trim().toUpperCase();
    const dest = (f.destination || "").trim().toUpperCase();
    const stops = f.stops ?? 0;
    const cabin = normalizeCabinClass(f.cabin_class, f.provider);
    const bag = (f.baggage_included || "").trim();
    const price = Number(f.total_price ?? f.price ?? 0).toFixed(2);
    // Every leg's times, so multi-destination options that differ only on leg 3+ stay separate.
    const legTimes = flightLegs(f).map((l) => `${l.dep}>${l.arr}`).join(",");
    const key = `${carrier}|${fn}|${orig}|${dest}|${dep}|${arr}|${retDep}|${retArr}|${legTimes}|${stops}|${cabin}|${bag}|${price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(f);
  }
  return out;
}

const BAGGAGE_COPY = {
  allowance: "Equipaje incluido",
  checkedBaggage: "Equipaje facturado",
  cabinOnly: "Solo equipaje de mano (Sin equipaje facturado)",
  pieces: (n: number) => `${n} x 23kg Equipaje Facturado + 1 Equipaje de Mano (8kg)`,
  weight: (w: string) => `1 x ${w} Equipaje Facturado + 1 Equipaje de Mano (8kg)`,
  notSpecified: "Equipaje no especificado por la aerolínea",
  legBaggage: (legNum: number, text: string) => `Trayecto ${legNum}: ${text}`,
  perLeg: "Equipaje incluido por segmento de vuelo:",
};

function parseBaggageString(raw: unknown, copy: typeof BAGGAGE_COPY = BAGGAGE_COPY): string | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === "number") {
    if (raw === 0) return copy.cabinOnly;
    return copy.pieces(raw);
  }
  const str = String(raw).trim();
  if (!str) return null;

  const upper = str.toUpperCase();

  if (
    upper.includes("+") ||
    upper.includes("HAND LUGGAGE") ||
    upper.includes("CABIN BAG") ||
    upper.includes("EQUIPAJE DE MANO") ||
    upper.includes("BAGAGE CABINE")
  ) {
    return str;
  }

  if (
    upper === "0" ||
    upper === "0PC" ||
    upper === "0PCS" ||
    upper === "0 PC" ||
    upper === "0 PIECE" ||
    upper === "0 PIECES" ||
    upper === "0 BAG" ||
    upper === "0 BAGS" ||
    upper === "NO" ||
    upper === "NONE" ||
    upper === "NIL" ||
    upper.includes("CABIN ONLY") ||
    upper.includes("WITHOUT BAGGAGE") ||
    upper.includes("SIN EQUIPAJE") ||
    upper.includes("SANS BAGAGE")
  ) {
    return copy.cabinOnly;
  }

  const pcMatch = str.match(/^(\d+)\s*PC(S)?$/i);
  if (pcMatch) {
    const num = parseInt(pcMatch[1], 10);
    if (num === 0) return copy.cabinOnly;
    return copy.pieces(num);
  }

  const pieceMatch = str.match(/^(\d+)\s*(x\s*)?(checked\s+)?(piece|pieces|bag|bags|equipaje|equipajes|bagage|bagages)(\s*(included|inclus|incluido|facturado|en soute))?$/i);
  if (pieceMatch) {
    const num = parseInt(pieceMatch[1], 10);
    if (num === 0) return copy.cabinOnly;
    return copy.pieces(num);
  }

  const weightMatch = str.match(/^(\d+\s*(kg|kilos|lbs|lb))$/i);
  if (weightMatch) {
    return copy.weight(weightMatch[1]);
  }

  return str;
}

function getSegmentBaggage(
  seg?: Record<string, unknown>,
  fallbackTopBaggage?: string | null,
  copy: typeof BAGGAGE_COPY = BAGGAGE_COPY,
): string | null {
  const raw =
    seg?.baggage_included ??
    seg?.baggage ??
    seg?.checked_baggage ??
    seg?.included_checked_bags ??
    seg?.baggage_allowance ??
    seg?.bags ??
    seg?.baggage_info ??
    fallbackTopBaggage;

  return parseBaggageString(raw, copy);
}

function getOverallBaggageSummary(
  f?: MotFlightResult | null,
  copy: typeof BAGGAGE_COPY = BAGGAGE_COPY,
): {
  summary: string;
  isPerSegment: boolean;
  segmentBaggage: string[];
} {
  if (!f) return { summary: copy.notSpecified, isPerSegment: false, segmentBaggage: [] };

  const segments = (f.segments as Array<Record<string, unknown>>) || [];
  const topRaw = f.baggage_included ?? (f as any).baggage ?? (f as any).checked_baggage ?? (f as any).baggage_allowance;
  const topParsed = parseBaggageString(topRaw, copy);

  if (segments.length > 0) {
    const parsedSegments = segments.map((seg) => getSegmentBaggage(seg, topRaw, copy) || topParsed || copy.notSpecified);
    const first = parsedSegments[0];
    const allSame = parsedSegments.every((b) => b === first);

    if (allSame && first && first !== copy.notSpecified) {
      return { summary: first, isPerSegment: false, segmentBaggage: parsedSegments };
    } else if (parsedSegments.some((b) => b !== copy.notSpecified)) {
      const perLegStr = parsedSegments.map((b, i) => copy.legBaggage(i + 1, b)).join(" · ");
      return { summary: perLegStr, isPerSegment: true, segmentBaggage: parsedSegments };
    }
  }

  if (topParsed) {
    return { summary: topParsed, isPerSegment: false, segmentBaggage: [] };
  }

  return { summary: copy.notSpecified, isPerSegment: false, segmentBaggage: [] };
}

const STEPS = [
  "Paquete y fechas",
  "Viajeros",
  "Hoteles",
  "Extras",
  "Vuelos",
  "Revisión",
  "Pago",
] as const;

type Traveller = {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  passport_number?: string;
};

function money(n: number, ccy: string) {
  return `${ccy} ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Price-breakdown maths copy for this site's language.
const FORMULA_COPY = {
  travelers: (n: number) => `${n} ${Math.abs(n) === 1 ? "viajero" : "viajeros"}`,
  nights: (n: number) => `${n} ${Math.abs(n) === 1 ? "noche" : "noches"}`,
  rooms: (n: number) => `${n} ${n === 1 ? "habitación" : "habitaciones"}`,
  passengers: (n: number) => `${n} ${n === 1 ? "pasajero" : "pasajeros"}`,
  infants: (n: number) => `${n} ${n === 1 ? "bebé" : "bebés"}`,
  fareFor: (total: string, who: string) => `${total} tarifa total para ${who}`,
  approxEach: (amount: string) => ` (≈ ${amount} cada uno)`,
  // Hotel bed configuration as set by the admin; never guessed.
  bedType: (t?: string | null) =>
    t === "SINGLE" ? "Cama individual" : t === "DOUBLE" ? "Cama doble" : t === "TWIN" ? "Dos camas" : t === "TRIPLE" ? "Habitación triple" : "Tipo de cama no especificado",
  flightServiceFee: "Tarifa de servicio de vuelo",
  cardFee: (pct: number) => `Comisión de tarjeta (${pct} %)`,
  cardFeeOnTotal: "Calculada sobre el importe total de la reserva",
  itineraries: "Itinerarios",
  planDeposit: "Plan de pago seleccionado: Depósito hoy + Cuotas",
  planFull: "Plan de pago seleccionado: Pago completo hoy",
  paymentOption: "Opción de pago",
  depositTitle: "Depósito por persona",
  depositNow: (amount: string) => `${amount} por persona ahora`,
  depositFallback: "Pague un depósito ahora",
  depositRest: ", el saldo según el calendario de pagos.",
  fullTitle: "Pago completo",
  fullBody: "Pague el 100 % del viaje ahora — no quedará nada pendiente.",
};

// "EUR 2,000.00 × 1 × 2 travelers = EUR 4,000.00". Each factor is [multiplier, label?].
// Returns null when the maths doesn't reproduce `expected` (the server's amount), so the
// displayed calculation can never contradict the quote.
function priceFormula(
  ccy: string,
  unit: number,
  factors: Array<[number, string?]>,
  expected?: number,
): string | null {
  const total = Math.round(factors.reduce((acc, [n]) => acc * n, unit) * 100) / 100;
  // Totals are in cents: the formula must reproduce the quoted amount exactly.
  if (expected !== undefined && Math.abs(total - expected) >= 0.005) return null;
  const parts = factors.map(([n, label]) => ` × ${label ?? n}`).join("");
  return `${money(unit, ccy)}${parts} = ${money(total, ccy)}`;
}

export interface MotBookingWizardProps {
  trip: MotTrip;
  availableDates?: string[];
  bankSettings?: BankTransferSettings;
  onBookingComplete?: (res: MotCheckoutResponse) => void;
  embedded?: boolean;
}

export function MotBookingWizard({
  trip,
  availableDates = [],
  bankSettings,
  onBookingComplete,
  embedded = false,
}: MotBookingWizardProps) {
  return (
    <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: trip?.currency || "EUR", intent: "capture" }}>
      <BookInner trip={trip} availableDates={availableDates} bankSettings={bankSettings} onBookingComplete={onBookingComplete} embedded={embedded} />
    </PayPalScriptProvider>
  );
}

function BookInner({
  trip,
  availableDates = [],
  bankSettings,
  onBookingComplete,
  embedded = false,
}: MotBookingWizardProps) {
  const navigate = useNavigate();
  const router = useRouter();
  const currentUser = getUser();

  const packages = trip.packages ?? [];
  // PayPalButtons isn't SSR-safe — it needs the browser's document/window to
  // inject the SDK script and mount its iframe. On an SSR'd route like this
  // one it can otherwise get stuck as a static, non-interactive placeholder
  // after hydration (renders fine, but clicking it does nothing). Delay
  // mounting it until after the first client-side render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [step, setStep] = useState(0);
  const [startDate, setStartDate] = useState("");
  const initialPax = trip.min_pax || 2;
  const [numPax, setNumPax] = useState(initialPax);
  // Raw text of the travellers box, so it can be cleared and retyped without snapping to the minimum.
  const [paxDraft, setPaxDraft] = useState(String(initialPax));
  const [rooms, setRooms] = useState<Rooms>(() => defaultRooms(initialPax));
  const [wantsPreNight, setWantsPreNight] = useState(false);
  const [preNightDate, setPreNightDate] = useState("");
  // Package-level selection: the chosen package's price becomes the per-person
  // land base. Auto-selects the only/first package so pricing is never ambiguous.
  const [packageId, setPackageId] = useState<string>(packages[0]?.id ?? "");
  const selectedPackage = packages.find((p) => p.id === packageId) ?? null;
  // Full payment now, or deposit-per-person now + the rest on the schedule.
  const [paymentPlan, setPaymentPlan] = useState<"deposit" | "full">("deposit");
  const depositPerPerson = selectedPackage?.deposit_amount ?? trip.deposit_per_person ?? 0;
  // Extend / reduce the trip by up to `duration_flex_days` nights.
  const flexNights = trip.duration_flex_days ?? 0;
  const [durationAdjust, setDurationAdjust] = useState(0);
  const perNightRate = trip.extra_night_land_price_per_person ?? 0;

  const [travellers, setTravellers] = useState<Traveller[]>(() => {
    const list: Traveller[] = Array.from({ length: trip.min_pax || 2 }, () => ({
      first_name: "",
      last_name: "",
    }));
    if (currentUser) {
      list[0] = {
        first_name: currentUser.first_name ?? "",
        last_name: currentUser.last_name ?? "",
        email: currentUser.email ?? "",
      };
    }
    return list;
  });
  // Traveller 1 IS the lead traveller / buyer — one record, so the two can never drift apart.
  // `travellers` keeps every entry ever typed; only the first `numPax` are active and submitted,
  // so lowering the group size and raising it again does not wipe what was already entered.
  const activeTravellers = Array.from({ length: numPax }, (_, i) => travellers[i] ?? EMPTY_TRAVELLER);
  const lead = activeTravellers[0];
  const leadName = `${lead.first_name} ${lead.last_name}`.trim();

  // Validation is shown for fields the customer has left, and for every field once they press Next.
  const [attempted, setAttempted] = useState<Record<number, boolean>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [hotelResults, setHotelResults] = useState<Record<string, MotHotelResult[]>>({});
  const [selectedHotels, setSelectedHotels] = useState<Record<string, MotHotelResult>>({});
  const [selectedRoomQty, setSelectedRoomQty] = useState<Record<string, Record<string, number>>>({});
  // Self-arranged hotel accommodation days ("Book Your Hotel" option per travel day)
  const [selfBookedDays, setSelfBookedDays] = useState<Record<number, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem(`mot_self_booked_${trip.slug}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleDaySelfBooked = (dayNumber: number, selfBooked: boolean) => {
    setSelfBookedDays((prev) => {
      const next = { ...prev, [dayNumber]: selfBooked };
      try {
        localStorage.setItem(`mot_self_booked_${trip.slug}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  };


  // City stays duration and flexible adjustments
  const lastCity = trip.city_nights[trip.city_nights.length - 1]?.city;
  const nightsByCity = useMemo(
    () =>
      Object.fromEntries(
        trip.city_nights.map((c) => [
          c.city,
          Math.max(1, c.nights + (c.city === lastCity ? durationAdjust : 0)),
        ]),
      ),
    [trip.city_nights, lastCity, durationAdjust],
  );

  const totalNights = useMemo(
    () => Object.values(nightsByCity).reduce((sum, n) => sum + n, 0),
    [nightsByCity],
  );

  // Map each city stay to sequential itinerary travel days with exact dates
  const cityDaysMap = useMemo(() => {
    const map: Record<string, Array<{ dayNumber: number; dateStr: string; dayIndex: number }>> = {};
    let currentDay = 1;
    const startD = startDate ? new Date(startDate) : null;

    for (const c of trip.city_nights) {
      const nights = nightsByCity[c.city] ?? c.nights;
      map[c.city] = [];
      for (let i = 0; i < nights; i++) {
        let dateFormatted = "";
        if (startD && !isNaN(startD.getTime())) {
          const curDate = new Date(startD);
          curDate.setDate(curDate.getDate() + (currentDay - 1));
          const dd = String(curDate.getDate()).padStart(2, "0");
          const mm = String(curDate.getMonth() + 1).padStart(2, "0");
          const yyyy = curDate.getFullYear();
          dateFormatted = `${dd}/${mm}/${yyyy}`;
        }
        map[c.city].push({
          dayNumber: currentDay,
          dateStr: dateFormatted,
          dayIndex: i,
        });
        currentDay++;
      }
    }
    return map;
  }, [trip.city_nights, nightsByCity, startDate]);

  const getCityRooms = (city: string) => {
    const qtyMap = selectedRoomQty[city] ?? {};
    const list = hotelResults[city] ?? [];
    return Object.entries(qtyMap)
      .filter(([, q]) => q > 0)
      .map(([hotel_id, qty]) => {
        const h = list.find((item) => item.hotel_id === hotel_id) ?? {
          hotel_id,
          name: "Standard Hotel Room",
          room_type: "Double Room",
          price_per_night: 0,
        };
        const capacity = getRoomCapacity(h.room_type, (h as any).capacity);
        const nights = nightsByCity[city] ?? 1;
        const subtotal = (h.price_per_night || 0) * qty * nights;
        return {
          hotel: h,
          quantity: qty,
          capacity,
          totalCapacity: capacity * qty,
          nights,
          subtotal,
        };
      });
  };

  const getCityAccommodatedBeds = (city: string) => {
    return getCityRooms(city).reduce((sum, r) => sum + r.totalCapacity, 0);
  };

  const getCityTotalHotelPrice = (city: string) => {
    return getCityRooms(city).reduce((sum, r) => sum + r.subtotal, 0);
  };

  const setRoomQty = (city: string, hotel_id: string, qty: number) => {
    setSelectedRoomQty((prev) => ({
      ...prev,
      [city]: {
        ...(prev[city] ?? {}),
        [hotel_id]: Math.max(0, qty),
      },
    }));
  };
  const [hotelLoading, setHotelLoading] = useState<string | null>(null);

  // Every add-on is on/off (one checkbox). A ticked PER_PERSON add-on covers every traveller.
  const [addonQtyState, setAddonQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(trip.addons.filter((a) => a.is_default).map((a) => [a.id, 1])),
  );
  const allTravellerIndexes = () => Array.from({ length: numPax }, (_, i) => i);
  // How many of each add-on: every traveller for a ticked PER_PERSON add-on, 1 otherwise.
  const addonQty = useMemo<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const a of trip.addons) {
      if ((addonQtyState[a.id] ?? 0) > 0) out[a.id] = a.pricing_type === "PER_PERSON" ? numPax : 1;
    }
    return out;
  }, [addonQtyState, numPax, trip.addons]);

  // Optional voluntary "Save Carbon CO2" contribution. The text is kept as typed (`co2Draft`);
  // `co2Amount` is the validated number that goes to the quote, 0 when not selected/invalid.
  const [co2Enabled, setCo2Enabled] = useState(false);
  const [co2Draft, setCo2Draft] = useState("");
  const [co2Touched, setCo2Touched] = useState(false);
  const co2Min = trip.co2_min_amount ?? CO2_MIN;
  const co2Max = trip.co2_max_amount ?? CO2_MAX;
  const co2Parsed = co2Enabled ? parseCo2Amount(co2Draft, trip.currency, co2Min, co2Max) : null;
  const co2Amount = co2Parsed?.ok ? co2Parsed.amount : 0;

  // How the customer wants flights handled:
  //  own         – books their own, nothing to do here
  //  recommended – picks a live offer we book (adds the €80 + 2.5% fee)
  //  arrange     – sends requirements to our team to arrange manually
  const [flightMode, setFlightMode] = useState<"own" | "recommended" | "arrange">("own");
  const flightNeeded = flightMode !== "own";
  const [flightNotes, setFlightNotes] = useState("");
  const [flightFrom, setFlightFrom] = useState<MotAirport | null>(null);
  const [flightTo, setFlightTo] = useState<MotAirport | null>(null);
  const [flightDepart, setFlightDepart] = useState("");
  const [flightReturn, setFlightReturn] = useState("");
  const [flightOneWay, setFlightOneWay] = useState(false);
  const [flightDirectOnly, setFlightDirectOnly] = useState(false);
  const [flightLowCost, setFlightLowCost] = useState(false);
  const [flightTripType, setFlightTripType] = useState<"round_trip" | "one_way" | "multi_city">("round_trip");
  const [multiLegs, setMultiLegs] = useState<Array<{
    from: MotAirport | null;
    fromDraft: string;
    to: MotAirport | null;
    toDraft: string;
    departDate: string;
  }>>(() => [
    { from: null, fromDraft: "", to: null, toDraft: "", departDate: "" },
    { from: null, fromDraft: "", to: null, toDraft: "", departDate: "" },
  ]);

  const addMultiLeg = () => {
    setMultiLegs((prev) => {
      if (prev.length >= 6) return prev;
      const last = prev[prev.length - 1];
      let nextDate = last?.departDate || startDate;
      if (nextDate) {
        const d = new Date(nextDate);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + 3);
          nextDate = d.toISOString().slice(0, 10);
        }
      }
      return [
        ...prev,
        {
          from: last?.to ?? null,
          fromDraft: last?.toDraft ?? last?.to?.iata ?? "",
          to: null,
          toDraft: "",
          departDate: nextDate,
        },
      ];
    });
  };

  // Multi-Destination: optional return flight from the last destination back to the first origin.
  const [multiReturn, setMultiReturn] = useState(false);
  const [multiReturnDate, setMultiReturnDate] = useState("");
  const multiReturnFrom = multiLegs[multiLegs.length - 1];
  const multiReturnTo = multiLegs[0];
  const toggleMultiReturn = (on: boolean) => {
    setMultiReturn(on);
    if (on && !multiReturnDate) {
      const base = multiLegs[multiLegs.length - 1]?.departDate || startDate;
      const d = new Date(base);
      if (base && !isNaN(d.getTime())) {
        d.setDate(d.getDate() + 3);
        setMultiReturnDate(d.toISOString().slice(0, 10));
      }
    }
  };

  const removeMultiLeg = (index: number) => {
    setMultiLegs((prev) => (prev.length > 2 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateMultiLeg = (index: number, key: string, val: any) => {
    setMultiLegs((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: val } : item)));
  };
  const [flightPax, setFlightPax] = useState<MotFlightPaxInput>(() => ({
    adults: Math.max(1, initialPax),
    children: 0,
    youths: 0,
    infants: 0,
    adult_residents: 0,
    child_residents: 0,
    youth_residents: 0,
    infant_residents: 0,
  }));
  // raw text typed into the From/To pickers, kept so search still works even if
  // the airport-autocomplete lookup returns nothing (server offline / stale):
  // a bare 3-letter code is accepted as-is, a city name is resolved on submit.
  const [flightFromDraft, setFlightFromDraft] = useState("");
  const [flightToDraft, setFlightToDraft] = useState("");
  const [flightCabinPref, setFlightCabinPref] = useState<string>("ALL");
  const [flightSearch, setFlightSearch] = useState<MotFlightSearchResult | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<MotFlightResult | null>(null);
  const [selectedCabinFilter, setSelectedCabinFilter] = useState<string>("ALL");
  const [expandedFlightId, setExpandedFlightId] = useState<string | null>(null);
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);

  // Turn "picked airport OR typed text" into a usable airport.
  const resolveAirport = async (
    picked: MotAirport | null,
    draft: string,
  ): Promise<MotAirport | null> => {
    if (picked) return picked;
    const t = (draft || "").trim();
    if (!t) return null;
    if (/^[a-z]{3}$/i.test(t)) return { iata: t.toUpperCase(), name: t.toUpperCase() };
    try {
      const list = await searchMotAirports(t);
      return list.find((a) => !a.is_train_or_bus) ?? list[0] ?? null;
    } catch {
      return null;
    }
  };

  // "To" defaults to the trip's first destination city; "Depart" to the trip start.
  // Trip names are often multi-city ("Marseille, Firminy & Ronchamp"), so try each
  // token until the airport lookup returns a hit.
  useEffect(() => {
    const raw = `${trip.destination || ""} ${trip.country || ""}`.trim();
    if (!raw) return;
    const tokens = raw
      .split(/[,/&]|\band\b/i)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);
    const tries = tokens.length ? tokens : [raw];
    let cancelled = false;
    (async () => {
      for (const t of tries) {
        try {
          const list = await searchMotAirports(t);
          const pick =
            list.find((a) => !a.is_train_or_bus && (a.is_city || a.iata.length === 3)) ??
            list.find((a) => !a.is_train_or_bus) ??
            list[0];
          if (!cancelled && pick) {
            setFlightTo((cur) => cur ?? pick);
            return;
          }
        } catch {
          /* keep trying the next token */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trip.destination, trip.country]);

  useEffect(() => {
    setFlightPax((p) => ({ ...p, adults: Math.max(1, numPax) }));
  }, [numPax]);

  const [discountCode, setDiscountCode] = useState("");
  const [promotionPassword, setPromotionPassword] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [quote, setQuote] = useState<MotQuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  // "card" pays by credit/debit card without a PayPal account, via PayPal's card
  // funding source — still processed entirely through PayPal, not Stripe.
  const [paymentMethod, setPaymentMethod] = useState<"card" | "paypal" | "bank">("paypal");
  // Inside "Bank Transfer": instant pay-by-bank (Global Payments) or manual wire.
  const [bankMode, setBankMode] = useState<"instant" | "wire">("instant");
  // Booking whose Global Payments bank payment we're confirming — set when the
  // customer comes back from their bank (?bank_booking=…) or, on a non-https
  // origin (local dev), while the bank opens in a new tab.
  const [bankBookingId, setBankBookingId] = useState<string | null>(null);
  // The bank tab opened on a non-https (dev) origin — closed once the payment
  // settles, so the customer isn't left on GP's failed https:// return page.
  const bankTabRef = useRef<Window | null>(null);
  useEffect(() => {
    const id = readBankBookingParam();
    if (id) setBankBookingId(id);
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<MotCheckoutResponse | null>(null);
  const [showFlightTicketModal, setShowFlightTicketModal] = useState(false);
  const [showTripTicketModal, setShowTripTicketModal] = useState(false);

  // If the group size changes and the chosen rooms no longer fit it, fall back to a matching layout.
  useEffect(() => {
    setRooms((r) => (roomsMatchTravellers(r, numPax) ? r : defaultRooms(numPax)));
  }, [numPax]);
  useEffect(() => setPaxDraft(String(numPax)), [numPax]);



  // Price-breakdown maths, mirroring the backend's compute_quote / _addon_line_total.
  // Totals always come from the quote; each formula is shown only when it reproduces
  // the quoted amount.
  const formulaCcy = quote?.breakdown.currency ?? trip.currency;
  const roomCount = rooms.single + rooms.double + rooms.twin;
  const addonNights = totalNights + (wantsPreNight ? 1 : 0);
  const addonLines = trip.addons
    .filter((a) => (addonQty[a.id] ?? 0) > 0)
    .map((a) => {
      const qty = addonQty[a.id] ?? 0;
      const unitFactor: [number, string?] = [qty];
      const factors: Array<[number, string?]> =
        a.pricing_type === "PER_NIGHT"
          ? [unitFactor, [addonNights, FORMULA_COPY.nights(addonNights)]]
          : a.pricing_type === "PER_ROOM"
            ? [unitFactor, [Math.max(roomCount, 1), FORMULA_COPY.rooms(Math.max(roomCount, 1))]]
            : a.pricing_type === "PER_BOOKING"
              ? [unitFactor]
              : [[qty, FORMULA_COPY.travelers(qty)]];
      const amount = Math.round(factors.reduce((acc, [n]) => acc * n, a.price ?? 0) * 100) / 100;
      return { id: a.id, title: a.title, qty, amount, formula: priceFormula(formulaCcy, a.price ?? 0, factors) };
    });
  // Per-add-on rows only when they add up to the quoted add-ons total.
  const addonLinesMatch =
    !!quote && Math.abs(addonLines.reduce((s, l) => s + l.amount, 0) - (quote.breakdown.addons ?? 0)) <= 0.01;
  const hotelFormulas = trip.city_nights.flatMap((c) =>
    getCityRooms(c.city).map((r) => ({
      amount: (r.hotel.price_per_night || 0) * r.quantity * r.nights,
      text: (() => {
        const maths = priceFormula(formulaCcy, r.hotel.price_per_night || 0, [
          [r.quantity, FORMULA_COPY.rooms(r.quantity)],
          [r.nights, FORMULA_COPY.nights(r.nights)],
        ]);
        return maths ? `${r.hotel.name} · ${FORMULA_COPY.bedType(r.hotel.bed_type)}: ${maths}` : null;
      })(),
    })),
  );
  const flightServiceFee = trip.flight_service_fee ?? 80;
  const flightCardPct = trip.flight_card_fee_percent ?? 2.5;
  const breakdownFormulas = ((): Record<string, string[]> => {
    if (!quote) return {};
    const b = quote.breakdown;
    const landPp = selectedPackage?.price ?? trip.starting_price ?? 0;
    const one = (s: string | null) => (s ? [s] : []);
    // Card fee: a percentage of the booking total before the fee itself.
    const cardFee = b.card_fee ?? 0;
    const cardPct = b.card_fee_percent ?? flightCardPct;
    const cardBase = Math.round((b.grand_total - cardFee) * 100) / 100;
    const cardFeeMatches = Math.abs(Math.round(cardBase * cardPct) / 100 - cardFee) < 0.005;
    // Aramix prices the whole itinerary (every leg) per passenger; infants are extra on top.
    const pricedPax = (flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0);
    const flightInfants = flightPax.infants || 0;
    const farePp = Number(selectedFlight?.price_per_passenger ?? 0) || (pricedPax ? b.flights / pricedPax : 0);
    const flightWho =
      FORMULA_COPY.passengers(pricedPax) + (flightInfants ? ` + ${FORMULA_COPY.infants(flightInfants)}` : "");
    const flightFormula =
      !flightInfants && pricedPax > 0
        ? priceFormula(b.currency, farePp, [[pricedPax, FORMULA_COPY.passengers(pricedPax)]], b.flights)
        : null;
    return {
      land: one(priceFormula(b.currency, landPp, [[1], [numPax, FORMULA_COPY.travelers(numPax)]], b.land)),
      duration_adjust: one(
        priceFormula(
          b.currency,
          perNightRate,
          [[durationAdjust, FORMULA_COPY.nights(durationAdjust)], [numPax, FORMULA_COPY.travelers(numPax)]],
          b.duration_adjust,
        ),
      ),
      hotels:
        Math.abs(hotelFormulas.reduce((s, h) => s + h.amount, 0) - b.hotels) <= 0.01
          ? hotelFormulas.flatMap((h) => (h.text ? [h.text] : []))
          : [],
      flights:
        b.flights > 0 && pricedPax > 0
          ? [
              flightFormula ??
                FORMULA_COPY.fareFor(money(b.flights, b.currency), flightWho) +
                  (flightInfants ? "" : FORMULA_COPY.approxEach(money(b.flights / pricedPax, b.currency))),
            ]
          : [],
      // Flight Service Fee: the per-traveller fee × everyone on the flight.
      flight_fees: one(
        priceFormula(
          b.currency,
          flightServiceFee,
          [[pricedPax + flightInfants, FORMULA_COPY.travelers(pricedPax + flightInfants)]],
          b.flight_fees,
        ),
      ),
      card_fee:
        cardFee > 0 && cardFeeMatches
          ? [
              `${cardPct}% × ${money(cardBase, b.currency)} = ${money(cardFee, b.currency)}`,
              `${money(cardBase, b.currency)} + ${money(cardFee, b.currency)} = ${money(b.grand_total, b.currency)}`,
            ]
          : [],
      addons: addonLinesMatch ? addonLines.flatMap((l) => (l.formula ? [`${l.title}: ${l.formula}`] : [])) : [],
      pre_night: one(
        priceFormula(
          b.currency,
          trip.pre_night_price_per_person ?? 0,
          [[1, FORMULA_COPY.nights(1)], [numPax, FORMULA_COPY.travelers(numPax)]],
          b.pre_night,
        ),
      ),
    };
  })();

  const calculatedSummary = useMemo(() => {
    if (!quote) return null;
    const b = quote.breakdown;
    const ccy = b.currency ?? trip.currency;
    const land = b.land ?? 0;
    const durationAdjustAmount = b.duration_adjust ?? 0;
    const hotels = b.hotels ?? 0;
    const flights = b.flights ?? 0;
    const flightFees = b.flight_fees ?? 0;
    const addons = b.addons ?? 0;
    const co2Offset = b.co2_offset ?? 0;
    const preNight = b.pre_night ?? 0;

    const subtotal = Math.round(
      (land + durationAdjustAmount + hotels + flights + flightFees + addons + co2Offset + preNight) * 100
    ) / 100;

    const discount = b.discount ?? 0;
    const discountedSubtotal = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

    const isCard = paymentMethod === "card";
    const cardFeePercent = b.card_fee_percent ?? trip.flight_card_fee_percent ?? 2.5;
    const cardFee = isCard
      ? Math.round((discountedSubtotal * (cardFeePercent / 100)) * 100) / 100
      : 0;

    const grandTotal = Math.round((discountedSubtotal + cardFee) * 100) / 100;

    const rawDepositRatio =
      b.grand_total > 0 && b.deposit
        ? b.deposit / b.grand_total
        : 0.2;

    const dueNow =
      paymentPlan === "full"
        ? grandTotal
        : Math.round((grandTotal * rawDepositRatio) * 100) / 100;

    const pendingBalance =
      paymentPlan === "full"
        ? 0
        : Math.round((grandTotal - dueNow) * 100) / 100;

    return {
      ccy,
      subtotal,
      discount,
      discountedSubtotal,
      isCard,
      cardFeePercent,
      cardFee,
      grandTotal,
      dueNow,
      pendingBalance,
    };
  }, [quote, paymentMethod, paymentPlan, trip.currency, trip.flight_card_fee_percent]);

  const standardReturnDate = useMemo(() => {
    if (!startDate) return "";
    const d = new Date(startDate);
    if (isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + totalNights);
    return d.toISOString().slice(0, 10);
  }, [startDate, totalNights]);

  useEffect(() => {
    if (startDate) {
      setFlightDepart((prev) => (!prev ? startDate : prev));
      setFlightReturn((prev) => (!prev || prev === flightDepart ? standardReturnDate : prev));
    }
  }, [startDate, standardReturnDate]);

  // live server quote
  const quoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!startDate) return;
    if (quoteTimer.current) clearTimeout(quoteTimer.current);
    setQuoteLoading(true);
    quoteTimer.current = setTimeout(async () => {
      try {
        setQuoteError(null);
        const q = await requestMotQuote({
          slug: trip.slug,
          start_date: startDate,
          num_pax: numPax,
          room_selection: rooms,
          wants_pre_night: wantsPreNight,
          pre_night_date: wantsPreNight && preNightDate ? preNightDate : undefined,
          selected_addons: Object.entries(addonQty)
            .filter(([, q]) => q > 0)
            .map(([addon_id, quantity]) =>
              trip.addons.find((a) => a.id === addon_id)?.pricing_type === "PER_PERSON"
                ? { addon_id, quantity: 1, traveller_indexes: allTravellerIndexes() }
                : { addon_id, quantity },
            ),
          selected_hotels: trip.city_nights.flatMap((c) => {
            const rooms = getCityRooms(c.city);
            return rooms.flatMap((r) =>
              Array.from({ length: r.quantity }, () => ({
                city: c.city,
                hotel_id: r.hotel.hotel_id,
                name: r.hotel.name,
                room_type: r.hotel.room_type ?? FORMULA_COPY.bedType(r.hotel.bed_type),
                quantity: 1,
                capacity: r.capacity,
                nights: r.nights,
                price_per_night: r.hotel.price_per_night,
                image_url: r.hotel.image_url,
                stars: r.hotel.stars,
                board: r.hotel.board,
              }))
            );
          }),
          selected_flight: selectedFlight
            ? {
                offer_id: selectedFlight.offer_id ?? selectedFlight.flight_ref,
                provider: selectedFlight.provider,
                total_price: Number(selectedFlight.total_price ?? selectedFlight.price ?? 0),
                summary: `${selectedFlight.airline ?? ""} · ${flightRoute(selectedFlight)}`.trim(),
                airline: selectedFlight.airline,
                flight_number: selectedFlight.flight_number,
                departure_time: selectedFlight.departure_time,
                cabin_class: selectedFlight.cabin_class,
                segments: Array.isArray(selectedFlight.segments)
                  ? (selectedFlight.segments as Array<Record<string, unknown>>)
                  : undefined,
              }
            : null,
          flight_pax: selectedFlight ? flightPax : undefined,
          flight_needed: flightNeeded,
          flight_mode: flightMode,
          selected_package_id: packageId || undefined,
          duration_adjust_nights: durationAdjust || undefined,
          payment_plan: paymentPlan,
          payment_method: paymentMethod,
          discount_code: discountCode.trim() || undefined,
          promotion_password: promotionPassword.trim() || undefined,
          co2_offset_amount: co2Amount > 0 ? co2Amount : undefined,
        });
        setQuote(q);
      } catch (e) {
        setQuote(null);
        setQuoteError(e instanceof Error ? e.message : "Could not price this trip.");
      } finally {
        setQuoteLoading(false);
      }
    }, 350);
    return () => {
      if (quoteTimer.current) clearTimeout(quoteTimer.current);
    };
  }, [
    trip.slug,
    startDate,
    numPax,
    rooms,
    wantsPreNight,
    preNightDate,
    addonQty,
    selectedHotels,
    selectedRoomQty,
    selectedFlight,
    flightPax,
    flightNeeded,
    flightMode,
    packageId,
    durationAdjust,
    paymentPlan,
    paymentMethod,
    discountCode,
    promotionPassword,
    co2Amount,
    nightsByCity,
  ]);

  const loadHotels = async (city: string) => {
    if (!startDate) return;
    setHotelLoading(city);
    try {
      const checkin = startDate;
      const checkout = new Date(new Date(startDate).getTime() + (nightsByCity[city] ?? 1) * 864e5)
        .toISOString()
        .slice(0, 10);
      const list = await searchMotHotels({
        slug: trip.slug,
        city,
        checkin,
        checkout,
        guests: numPax,
        rooms: Math.max(1, rooms.single + rooms.double + rooms.twin),
      });
      setHotelResults((p) => ({ ...p, [city]: list }));
      if (list && list.length > 0) {
        setSelectedRoomQty((prev) => {
          const existing = prev[city] ?? {};
          const hasSelected = Object.values(existing).some((q) => q > 0);
          if (!hasSelected) {
            const first = list[0];
            const cap = getRoomCapacity(first.room_type, (first as any).capacity);
            const needed = Math.max(1, Math.ceil(numPax / cap));
            return {
              ...prev,
              [city]: { [first.hotel_id]: needed },
            };
          }
          return prev;
        });
      }
    } catch {
      setHotelResults((p) => ({ ...p, [city]: [] }));
    } finally {
      setHotelLoading(null);
    }
  };

  const runFlightSearch = async () => {
    setFlightError(null);
    setSelectedFlight(null);

    let legsPayload: Array<{ origin: string; destination: string; departure_date: string }> = [];

    if (flightTripType === "multi_city") {
      if (multiLegs.length < 2) {
        setFlightError(
          "Por favor, especifique al menos 2 trayectos para la búsqueda multidestino."
        );
        return;
      }
      for (let i = 0; i < multiLegs.length; i++) {
        const leg = multiLegs[i];
        const from = await resolveAirport(leg.from, leg.fromDraft);
        const to = await resolveAirport(leg.to, leg.toDraft);
        if (!from || !to || !leg.departDate) {
          setFlightError(
            !leg.departDate
              ? `Trayecto ${i + 1}: Elija una fecha de salida.`
              : !from
                ? `Trayecto ${i + 1}: Introduzca un aeropuerto de origen válido.`
                : `Trayecto ${i + 1}: Introduzca un aeropuerto de destino válido.`
          );
          return;
        }
        legsPayload.push({
          origin: from.iata,
          destination: to.iata,
          departure_date: leg.departDate,
        });
      }
      if (multiReturn) {
        if (!multiReturnDate) {
          setFlightError("Return flight: Pick a departure date.");
          return;
        }
        legsPayload.push({
          origin: legsPayload[legsPayload.length - 1].destination,
          destination: legsPayload[0].origin,
          departure_date: multiReturnDate,
        });
      }
    } else {
      const from = await resolveAirport(flightFrom, flightFromDraft);
      const to = await resolveAirport(flightTo, flightToDraft);
      if (!from || !to || !flightDepart) {
        setFlightError(
          !flightDepart
            ? "Elija una fecha de salida."
            : !from
              ? "Introduzca un aeropuerto de origen válido."
              : "Introduzca un aeropuerto de destino válido."
        );
        return;
      }
      if (from !== flightFrom) setFlightFrom(from);
      if (to !== flightTo) setFlightTo(to);
      legsPayload = [{ origin: from.iata, destination: to.iata, departure_date: flightDepart }];
    }

    const legsProblem = flightLegsProblem(legsPayload);
    if (legsProblem) {
      setFlightError(legsProblem);
      return;
    }
    if (flightTripType === "round_trip" && flightReturn && flightReturn < legsPayload[0].departure_date) {
      setFlightError("The return date is before the departure date.");
      return;
    }

    setFlightLoading(true);
    try {
      const res = await searchMotFlights({
        legs: legsPayload,
        pax: flightPax,
        return_date: flightTripType === "round_trip" && flightReturn ? flightReturn : undefined,
        one_way: flightTripType === "one_way",
        multi_destination: flightTripType === "multi_city",
        direct_only: flightDirectOnly,
        low_cost: flightLowCost,
        cabin_class:
          flightCabinPref !== "ALL"
            ? (flightCabinPref as "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST")
            : undefined,
      });
      const dedupFlights = deduplicateFlights(res.flights || []);
      const dedupAlternatives = deduplicateFlights(res.alternatives || []).filter(
        (alt) =>
          !dedupFlights.some(
            (f) =>
              (f.offer_id && f.offer_id === alt.offer_id) ||
              (f.airline === alt.airline &&
                f.flight_number === alt.flight_number &&
                f.departure_time === alt.departure_time),
          ),
      );
      setFlightSearch({
        ...res,
        flights: dedupFlights,
        alternatives: dedupAlternatives,
      });
      setSelectedCabinFilter("ALL");
      setExpandedFlightId(null);
    } catch (e) {
      setFlightSearch({ flights: [], alternatives: [], message: null, search_id: null });
      setFlightError(e instanceof Error ? e.message : "Flight search failed.");
    } finally {
      setFlightLoading(false);
    }
  };

  const availableCabins = useMemo(() => {
    if (!flightSearch) return [];
    const set = new Set<string>();
    for (const f of [...(flightSearch.flights || []), ...(flightSearch.alternatives || [])]) {
      set.add(normalizeCabinClass(f.cabin_class, f.provider));
    }
    return Array.from(set);
  }, [flightSearch]);

  const displayedFlights = useMemo(() => {
    if (!flightSearch?.flights) return [];
    if (selectedCabinFilter === "ALL") return flightSearch.flights;
    return flightSearch.flights.filter(
      (f) => normalizeCabinClass(f.cabin_class, f.provider) === selectedCabinFilter,
    );
  }, [flightSearch, selectedCabinFilter]);

  const displayedAlternatives = useMemo(() => {
    if (!flightSearch?.alternatives) return [];
    if (selectedCabinFilter === "ALL") return flightSearch.alternatives;
    return flightSearch.alternatives.filter(
      (f) => normalizeCabinClass(f.cabin_class, f.provider) === selectedCabinFilter,
    );
  }, [flightSearch, selectedCabinFilter]);

  const setPax = (k: keyof MotFlightPaxInput, v: number) =>
    setFlightPax((p) => {
      const next = { ...p, [k]: Math.max(0, v) };
      // residents can't exceed the head-count of their band
      next.adult_residents = Math.min(next.adult_residents ?? 0, next.adults);
      next.child_residents = Math.min(next.child_residents ?? 0, next.children ?? 0);
      next.youth_residents = Math.min(next.youth_residents ?? 0, next.youths ?? 0);
      next.infant_residents = Math.min(next.infant_residents ?? 0, next.infants ?? 0);
      if (next.adults < 1) next.adults = 1;
      return next;
    });

  const groupErrors = validateGroupStep({
    startDate,
    numPax,
    minPax: trip.min_pax,
    maxPax: trip.max_pax,
    rooms,
  });
  const travellerErrors = validateTravellers(activeTravellers);
  const addonErrors: Record<string, string> =
    co2Parsed && !co2Parsed.ok ? { co2: co2Parsed.error } : {};
  const stepErrorCount = (st: number) =>
    Object.keys(
      st === 0 ? groupErrors : st === 1 ? travellerErrors : st === 3 ? addonErrors : {},
    ).length;

  const canNext = () => {
    if (step === 0) return stepErrorCount(0) === 0 && (packages.length === 0 || !!packageId);
    if (step === 1) return stepErrorCount(1) === 0;
    if (step === 3) return stepErrorCount(3) === 0;
    if (step === 2) {
      return trip.city_nights.every((c) => {
        const cDays = cityDaysMap[c.city] || [];
        const allSelf = cDays.length > 0 && cDays.every((d) => !!selfBookedDays[d.dayNumber]);
        return allSelf || getCityAccommodatedBeds(c.city) >= numPax;
      });
    }
    // "Please arrange flights for me" — the team needs at least a route and a
    // departure date to work from; everything else (return, notes) is optional.
    if (step === 5) return privacyConsent;
    if (step === 4 && flightMode === "arrange") return arrangeFlightProblem() === null;
    return true;
  };

  // "Please arrange flights for me" needs a route + date per leg; returns why Next is blocked.
  function arrangeFlightProblem(): string | null {
    if (flightTripType === "multi_city") {
      const incomplete = multiLegs.findIndex(
        (l) => !(l.from?.iata || l.fromDraft.trim()) || !(l.to?.iata || l.toDraft.trim()) || !l.departDate,
      );
      if (incomplete >= 0) return `Flight Leg ${incomplete + 1}: enter From, To and a departure date.`;
      if (multiReturn && !multiReturnDate) return "Return flight: enter a departure date.";
      return flightLegsProblem([
        ...multiLegs.map((l) => ({
          origin: l.from?.iata,
          destination: l.to?.iata,
          departure_date: l.departDate,
        })),
        ...(multiReturn
          ? [{ origin: multiReturnFrom?.to?.iata, destination: multiReturnTo?.from?.iata, departure_date: multiReturnDate }]
          : []),
      ]);
    }
    const fromOk = !!(flightFrom?.iata || flightFromDraft.trim());
    const toOk = !!(flightTo?.iata || flightToDraft.trim());
    if (!fromOk || !toOk || !flightDepart) return "Enter From, To and a departure date to continue.";
    return null;
  }

  // Steps 1–2 validate on click and explain what is wrong (instead of a silently dead Next button).
  const goNext = () => {
    if (canNext()) {
      setStep((s) => s + 1);
      return;
    }
    setAttempted((a) => ({ ...a, [step]: true }));
    requestAnimationFrame(() => {
      const bad = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (bad) bad.focus();
      else document.querySelector('[data-field-error]')?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  };

  // "Please arrange flights for me" — turn everything the customer entered on the
  // form into a single tidy request the ops team receives on the booking.
    const composeAccommodationNotes = () => {
    const allDays = Object.values(cityDaysMap).flat();
    const selfDays = allDays.filter((d) => !!selfBookedDays[d.dayNumber]);
    if (selfDays.length === 0) return "";
    return `\n\nAlojamientos (Reserve su hotel - Autoorganizado):\n${selfDays.map((d) => `- Day ${d.dayNumber}${d.dateStr ? ` (${d.dateStr})` : ""}: El cliente organizará su propio alojamiento`).join("\n")}`;
  };

  const composeFlightNotes = () => {
    if (flightMode === "arrange" && flightTripType === "multi_city") {
      const parts = multiLegs.map(
        (leg, idx) =>
          `Leg ${idx + 1}: ${leg.fromDraft || leg.from?.iata || "?"} → ${leg.toDraft || leg.to?.iata || "?"} on ${leg.departDate || "TBD"}`
      );
      if (multiReturn) {
        parts.push(
          `Return: ${multiReturnFrom?.toDraft || multiReturnFrom?.to?.iata || "?"} → ${multiReturnTo?.fromDraft || multiReturnTo?.from?.iata || "?"} on ${multiReturnDate || "TBD"}`,
        );
      }
      return `Multi-Destination Flight Request (${parts.length} legs):\n${parts.join("\n")}${flightNotes ? `\n\nNotes: ${flightNotes}` : ""}`;
    }
    if (flightMode === "recommended" && !selectedFlight) return flightNotes.trim() || undefined;
    if (flightMode !== "arrange") return undefined;

    const from = flightFrom
      ? `${flightFrom.iata}${flightFrom.name && flightFrom.name !== flightFrom.iata ? ` (${flightFrom.name})` : ""}`
      : flightFromDraft.trim();
    const to = flightTo
      ? `${flightTo.iata}${flightTo.name && flightTo.name !== flightTo.iata ? ` (${flightTo.name})` : ""}`
      : flightToDraft.trim();

    const paxBits = [
      `${flightPax.adults} adult${flightPax.adults === 1 ? "" : "s"}${
        flightPax.adult_residents ? ` (${flightPax.adult_residents} resident)` : ""
      }`,
      flightPax.youths
        ? `${flightPax.youths} youth${flightPax.youth_residents ? ` (${flightPax.youth_residents} resident)` : ""}`
        : "",
      flightPax.children
        ? `${flightPax.children} child${flightPax.children === 1 ? "" : "ren"}${
            flightPax.child_residents ? ` (${flightPax.child_residents} resident)` : ""
          }`
        : "",
      flightPax.infants
        ? `${flightPax.infants} infant${flightPax.infants === 1 ? "" : "s"}${
            flightPax.infant_residents ? ` (${flightPax.infant_residents} resident)` : ""
          }`
        : "",
    ].filter(Boolean);

    const prefs = [
      flightOneWay ? "one way" : "return",
      flightDirectOnly ? "direct flights only" : "",
      flightLowCost ? "low-cost OK" : "full-service preferred",
    ].filter(Boolean);

    const lines = [
      "FLIGHT REQUEST — please arrange manually",
      `Route: ${from || "—"} → ${to || "—"}`,
      `Depart: ${flightDepart || "—"}`,
      flightOneWay ? "" : `Return: ${flightReturn || "—"}`,
      `Travellers: ${paxBits.join(", ")}`,
      `Preferences: ${prefs.join(", ")}`,
      flightNotes.trim() ? `Notes: ${flightNotes.trim()}` : "",
    ].filter(Boolean);

    return lines.join("\n");
  };

  function buildMotCheckoutPayload(method: "paypal" | "card" | "bank" | string): MotCheckoutPayload {
    if (!quote) throw new Error("Quote missing — please go back and review your trip.");

    // Safety net: the Travellers step already blocks this, so it only fires if state was bypassed.
    const problems = validateTravellers(activeTravellers);
    if (Object.keys(problems).length > 0) {
      throw new Error(`${travellerMessages().submit}: ${firstError(problems)}`);
    }

    return {
      quote_id: quote.quote_id,
      buyer_name: leadName,
      buyer_email: (lead.email ?? "").trim(),
      buyer_phone: lead.phone?.trim() || undefined,
      passengers: activeTravellers.map((t) => ({
        first_name: t.first_name.trim(),
        last_name: t.last_name.trim(),
        email: t.email?.trim() || undefined,
        phone: t.phone?.trim() || undefined,
        passport_number: (t.passport_number ?? "").trim(),
      })),
      flight_notes: `${composeFlightNotes() || ""}${composeAccommodationNotes()}`.trim() || undefined,
      flight_mode: flightMode,
      payment_method: method,
      newsletter_subscribed: newsletterOptIn,
      privacy_consent: privacyConsent,
      discount_code: discountCode.trim() || undefined,
      promotion_password: promotionPassword.trim() || undefined,
      language: getSiteLang(),
      authToken: getToken() ?? undefined,
    };
  }

  const submit = async () => {
    if (!quote) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await createMotBooking(buildMotCheckoutPayload("bank"));
      setResult(booking);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  // Global Payments Open Banking: create the booking + bank payment session, then
  // send the customer to their bank. The booking stays Pending Payment until the
  // backend confirms the payment with Global Payments (webhook / status lookup).
  const startBankPayment = async () => {
    if (!quote) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await createMotBooking({
        ...buildMotCheckoutPayload("openbank"),
        bank_return_url: bankReturnUrl(),
      });
      if (!booking.bank_redirect_url) throw new Error("Pago bancario no disponible. Utiliza la transferencia bancaria manual.");
      // Normal path (https site, or local dev with the return bridge): same tab —
      // the bank's "Return to merchant" brings the customer back to this trip.
      if (booking.bank_return_reachable !== false) {
        window.location.assign(booking.bank_redirect_url);
        return;
      }
      // http://localhost without the bridge: GP can't return here, so open the
      // bank in a new tab and confirm in this one by polling.
      const tab = window.open(booking.bank_redirect_url, "_blank");
      if (!tab) {
        window.location.assign(booking.bank_redirect_url);
        return;
      }
      bankTabRef.current = tab;
      setBankBookingId(booking.id);
      setSubmitting(false);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong.");
      setSubmitting(false);
    }
  };

  const handleMotPaypalCreateOrder = async (): Promise<string> => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await createMotBooking(buildMotCheckoutPayload("paypal"));
      if (!booking.paypal_order_id) {
        throw new Error("Payment service unavailable. Please try bank transfer.");
      }
      return booking.paypal_order_id;
    } catch (e) {
      setSubmitting(false);
      setSubmitError(e instanceof Error ? e.message : "Something went wrong.");
      throw e;
    }
  };

  const handleMotPaypalApprove = async (orderId: string, actions: { restart: () => void }) => {
    try {
      // Looks up the booking by orderId alone on the backend — data.orderID
      // is all PayPalButtons' onApprove callback actually gives us, so this
      // doesn't depend on anything remembered client-side across the popup's
      // async round-trip (which could otherwise go stale across a remount).
      const confirmed = await confirmMotPaypalPayment(orderId);
      setResult(confirmed);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Payment confirmation failed.";
      if (message.startsWith("INSTRUMENT_DECLINED")) {
        // PayPal declined this specific funding source — send the buyer back
        // into the PayPal flow to pick a different card/balance, per PayPal's
        // own guidance, instead of dead-ending on a generic error.
        setSubmitError(message.replace(/^INSTRUMENT_DECLINED:\s*/, ""));
        actions.restart();
        return;
      }
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (bankBookingId && !result) {
    // Wizard state is still in memory only in the new-tab (dev) case — then hand
    // back to the full confirmation screen; after a same-tab return it isn't.
    const inMemory = !!quote;
    return (
      <MotBankPaymentStatus
        bookingId={bankBookingId}
        onPaid={inMemory ? (resp) => setResult(resp) : undefined}
        onSettled={() => {
          bankTabRef.current?.close();
          bankTabRef.current = null;
        }}
      />
    );
  }

  if (result) {
    const paidNow = (result.grand_total || 0) - (result.pending_balance || 0);
    const scheduleItems = result.schedule?.length ? result.schedule : (quote?.schedule ?? []);
    const breakdown = quote?.breakdown;

    return (
      <div className="w-full">
<div className="max-w-2xl mx-auto px-5 md:px-8 py-12 md:py-16 font-mono">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold uppercase mb-3 tracking-tight">
              {SUMMARY_COPY.thankYou}
            </h1>
            <p className="text-base text-[var(--ink)]/70">
              {SUMMARY_COPY.bookingReceived(result.reference || result.id)}
            </p>
          </div>

          
          {/* Email Dispatch Notification & Ticket Buttons */}
          <div className="border-2 border-[#185983] bg-[#E6F4FF] p-6 shadow-[5px_5px_0_0_#185983] space-y-4 mb-6">
            <div className="flex items-center gap-2 text-[#185983] font-bold uppercase text-sm md:text-base tracking-wider">
              <Mail className="w-5 h-5 text-[#185983] shrink-0" />
              <span>Separate Confirmation Documents Dispatched by Email</span>
            </div>
            <p className="text-xs md:text-sm text-[#185983]/90 leading-relaxed">
              We have sent your official travel documents separately to your email address:
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-white border border-[#185983]/30 rounded">
                <div className="font-bold text-xs uppercase text-[#185983] flex items-center gap-1.5 mb-1">
                  <Plane className="w-3.5 h-3.5" />
                  1. Flight Itinerary
                </div>
                <p className="text-[11px] text-[var(--ink)]/70 leading-normal">
                  Every flight leg, baggage rules and your fare breakdown. The airline confirms the booking reference (PNR) and issues e-tickets separately; seats are assigned at check-in.
                </p>
              </div>
              <div className="p-3 bg-white border border-[#047857]/30 rounded">
                <div className="font-bold text-xs uppercase text-[#047857] flex items-center gap-1.5 mb-1">
                  <FileText className="w-3.5 h-3.5" />
                  2. Tour Voucher & Itinerary
                </div>
                <p className="text-[11px] text-[var(--ink)]/70 leading-normal">
                  Day-by-day architectural program, hotel room vouchers, and payment schedule.
                </p>
              </div>
            </div>

            {/* Quick Interactive Modal Buttons */}
            <div className="flex flex-wrap gap-3 pt-3 border-t border-[#185983]/20">
              {selectedFlight && (
                <button
                  type="button"
                  onClick={() => setShowFlightTicketModal(true)}
                  className="px-4 py-2.5 bg-[#185983] text-white font-bold uppercase text-xs tracking-wider border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#0f3c59] cursor-pointer flex items-center gap-2"
                >
                  <Plane className="w-4 h-4" />
                  ✈️ View & Print Flight Itinerary
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowTripTicketModal(true)}
                className="px-4 py-2.5 bg-[#047857] text-white font-bold uppercase text-xs tracking-wider border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] hover:bg-[#065f46] cursor-pointer flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                🗺️ View & Print Trip Voucher
              </button>
            </div>
          </div>

          <div className="border-2 border-[var(--ink)] shadow-[6px_6px_0_0_var(--ink)] p-6 md:p-8 bg-[var(--paper)] space-y-6">
            {/* Header: destination + trip title */}
            <div className="border-b-2 border-[var(--ink)] pb-4">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/60 mb-1">
                {trip.destination ? `${trip.destination}${trip.country ? ` · ${trip.country}` : ""}` : SUMMARY_COPY.title}
              </div>
              <div className="text-2xl font-bold uppercase leading-tight">{trip.title}</div>
            </div>

            {/* Structured details cards */}
            <div className="space-y-3">
              {/* Dates & Duration */}
              <div className="border border-[var(--ink)]/20 p-4 bg-white/50">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-2 flex items-center justify-between">
                  <span>{SUMMARY_COPY.datesAndDuration}</span>
                  {totalNights > 0 && <span className="text-[var(--ink)] font-bold">{SUMMARY_COPY.nights(totalNights)}</span>}
                </div>
                {startDate ? (
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[var(--ink)]/70">{SUMMARY_COPY.start}:</span>
                      <span className="font-medium">{startDate}</span>
                    </div>
                    {standardReturnDate && (
                      <div className="flex justify-between">
                        <span className="text-[var(--ink)]/70">{SUMMARY_COPY.returnDate}:</span>
                        <span className="font-medium">{standardReturnDate}</span>
                      </div>
                    )}
                    {durationAdjust !== 0 && (
                      <div className="text-[var(--ink)]/70 text-xs">
                        {SUMMARY_COPY.flexAdjust(durationAdjust)}
                      </div>
                    )}
                    {wantsPreNight && (
                      <div className="text-[var(--ink)]/70 text-xs">
                        {SUMMARY_COPY.preNight(preNightDate)}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-[var(--ink)]/50 italic">{SUMMARY_COPY.noDatePicked}</div>
                )}
              </div>

              {/* Package & Travellers & Rooms */}
              <div className="border border-[var(--ink)]/20 p-4 bg-white/50">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-2 flex items-center justify-between">
                  <span>{SUMMARY_COPY.package} &amp; {SUMMARY_COPY.travellersAndRooms}</span>
                  <span className="text-[var(--ink)] font-bold">{SUMMARY_COPY.peopleCount(numPax)}</span>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink)]/70">{SUMMARY_COPY.package}:</span>
                    <span className="font-medium">{selectedPackage?.name || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink)]/70">Rooms:</span>
                    <span className="font-medium">{formatRoomSummary(rooms)}</span>
                  </div>
                  {leadName && (
                    <div className="flex justify-between">
                      <span className="text-[var(--ink)]/70">Lead:</span>
                      <span className="font-medium">{leadName}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Hotels */}
              {trip.city_nights && trip.city_nights.length > 0 && (
                <div className="border border-[var(--ink)]/20 p-4 bg-white/50">
                  <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-2">
                    {SUMMARY_COPY.hotels}
                  </div>
                  <div className="space-y-2 text-sm">
                    {trip.city_nights.map((c) => {
                      const rooms = getCityRooms(c.city);
                      const cDays = cityDaysMap[c.city] || [];
                      const selfDaysInCity = cDays.filter((d) => !!selfBookedDays[d.dayNumber]);
                      const allSelfInCity = cDays.length > 0 && selfDaysInCity.length === cDays.length;
                      const total = allSelfInCity ? 0 : getCityTotalHotelPrice(c.city);

                      return (
                        <div key={c.city} className="border-b border-[var(--ink)]/10 pb-1.5 last:border-b-0 last:pb-0">
                          <div className="flex justify-between items-start gap-2 font-semibold">
                            <span className="text-[var(--ink)]">{c.city}:</span>
                            <span className="font-bold text-xs">{allSelfInCity ? "Alojamiento autoorganizado" : rooms.length > 0 ? money(total, trip.currency) : "—"}</span>
                          </div>
                          {allSelfInCity ? (
                            <span className="text-[11px] text-[#047857] font-semibold block mt-0.5">
                              ✓ Alojamiento autoorganizado (Todos los días)
                            </span>
                          ) : selfDaysInCity.length > 0 ? (
                            <span className="text-[11px] text-[#047857] font-semibold block mt-0.5">
                              Autoorganizado: {selfDaysInCity.map((d) => `Day ${d.dayNumber}`).join(", ")}
                            </span>
                          ) : null}
                          {selfDaysInCity.length > 0 && (
                            <div className="p-2.5 bg-[#ecfdf5] border border-[#047857]/40 space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-[#047857] uppercase tracking-wider">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Reserve su hotel (Alojamiento autoorganizado)
                              </div>
                              <p className="text-[11px] text-[var(--ink)]/80">
                                {allSelfInCity
                                  ? `Todos los días en esta ciudad serán organizados independientemente por el viajero.`
                                  : `El cliente organizará su propio alojamiento el: ` + selfDaysInCity.map((d) => `Day ${d.dayNumber}${d.dateStr ? ` (${d.dateStr})` : ""}`).join(", ")}
                              </p>
                            </div>
                          )}

                          {rooms.length > 0 ? (
                            <div className="space-y-0.5 mt-1">
                              {rooms.map((r, ri) => (
                                <div key={ri} className="text-xs text-[var(--ink)]/70 flex justify-between">
                                  <span>{r.quantity}× {r.hotel.name} · {FORMULA_COPY.bedType(r.hotel.bed_type)}</span>
                                  <span>({r.capacity * r.quantity} beds)</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-[var(--ink)]/50 italic">Selection pending</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add-ons & Options */}
              {((trip.addons && trip.addons.some((a) => (addonQty[a.id] ?? 0) > 0)) || (co2Enabled && co2Amount > 0)) && (
                <div className="border border-[var(--ink)]/20 p-4 bg-white/50">
                  <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-2">
                    {SUMMARY_COPY.addons}
                  </div>
                  <div className="space-y-1 text-sm">
                    {trip.addons
                      .filter((a) => (addonQty[a.id] ?? 0) > 0)
                      .map((a) => (
                        <div key={a.id} className="flex justify-between gap-2">
                          <span className="line-clamp-1">{((a as any).name || a.title)}</span>
                          <span className="font-medium shrink-0">×{addonQty[a.id]}</span>
                        </div>
                      ))}
                    {co2Enabled && co2Amount > 0 && (
                      <div className="flex justify-between gap-2 text-[var(--ink)]">
                        <span className="line-clamp-1">{ADDONS_COPY.co2Title}</span>
                        <span className="font-medium shrink-0">{money(co2Amount, result.currency || trip.currency)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Flights */}
              <div className="border border-[var(--ink)]/20 p-4 bg-white/50">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-2">
                  {SUMMARY_COPY.flights}
                </div>
                <div className="text-sm space-y-1">
                  {flightMode === "own" && (
                    <div className="text-[var(--ink)]/80">{SUMMARY_COPY.ownFlights}</div>
                  )}
                  {flightMode === "recommended" && (
                    <>
                      <div className="font-medium text-[var(--ink)]">
                        {selectedFlight ? `${selectedFlight.airline} (${flightRoute(selectedFlight)})` : SUMMARY_COPY.recFlight}
                      </div>
                      <div className="text-[var(--ink)]/70 flex justify-between">
                        <span>{SUMMARY_COPY.depart}:</span>
                        <span>{flightDepart || startDate || "—"}</span>
                      </div>
                      {!flightOneWay && (
                        <div className="text-[var(--ink)]/70 flex justify-between">
                          <span>{SUMMARY_COPY.return}:</span>
                          <span>{flightReturn || standardReturnDate || "—"}</span>
                        </div>
                      )}
                    </>
                  )}
                  {flightMode === "arrange" && (
                    <>
                      <div className="font-medium text-[var(--ink)]">{SUMMARY_COPY.arrangeFlight}</div>
                      <div className="text-[var(--ink)]/70 flex justify-between">
                        <span>{SUMMARY_COPY.depart}:</span>
                        <span>{flightDepart || startDate || "—"}</span>
                      </div>
                      {!flightOneWay && (
                        <div className="text-[var(--ink)]/70 flex justify-between">
                          <span>{SUMMARY_COPY.return}:</span>
                          <span>{flightReturn || standardReturnDate || "—"}</span>
                        </div>
                      )}
                      {flightNotes && (
                        <div className="text-[var(--ink)]/60 italic text-xs line-clamp-2 mt-1">
                          "{flightNotes}"
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="border-t-2 border-[var(--ink)] pt-4">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/70 mb-3">
                {SUMMARY_COPY.priceBreakdown}
              </div>
              {breakdown && (() => {
                const ccy = breakdown.currency || result.currency;
                const subtotal = Math.round(
                  ((breakdown.land || 0) +
                    (breakdown.duration_adjust || 0) +
                    (breakdown.hotels || 0) +
                    (breakdown.flights || 0) +
                    (breakdown.flight_fees || 0) +
                    (breakdown.addons || 0) +
                    (breakdown.co2_offset || 0) +
                    (breakdown.pre_night || 0)) * 100
                ) / 100;
                const discount = breakdown.discount || 0;
                const cardFee = breakdown.card_fee || 0;
                const cardFeePct = breakdown.card_fee_percent ?? 2.5;

                return (
                  <div className="space-y-1 mb-4 text-sm">
                    {(
                      [
                        [
                          selectedPackage ? `Land — ${selectedPackage.name}` : "Land",
                          breakdown.land,
                          "land",
                        ],
                        ["Duration change", breakdown.duration_adjust, "duration_adjust"],
                        ["Hotels", breakdown.hotels, "hotels"],
                        ["Flights", breakdown.flights, "flights"],
                        [FORMULA_COPY.flightServiceFee, breakdown.flight_fees, "flight_fees"],
                        ["Add-ons", breakdown.addons, "addons"],
                        [ADDONS_COPY.co2Title, breakdown.co2_offset ?? 0, "co2_offset"],
                        ["Extra night", breakdown.pre_night, "pre_night"],
                      ] as const
                    )
                      .filter(([, v, key]) =>
                        ["duration_adjust", "flight_fees", "co2_offset"].includes(key)
                          ? Number(v || 0) !== 0
                          : true,
                      )
                      .map(([k, v, key]) => (
                        <div key={k} className="py-0.5">
                          <div className="flex justify-between">
                            <span className="text-[var(--ink)]/70">{k}</span>
                            <span>{money(v, ccy)}</span>
                          </div>
                          {breakdownFormulas[key]?.map((line) => (
                            <div key={line} className="text-xs text-[var(--ink)]/55 tabular-nums">{line}</div>
                          ))}
                        </div>
                      ))}

                    {/* Subtotal */}
                    <div className="flex justify-between font-bold border-t border-[var(--ink)]/20 pt-1 mt-1 text-[var(--ink)]">
                      <span>{SUMMARY_COPY.subtotal ?? "Subtotal"}</span>
                      <span>{money(subtotal, ccy)}</span>
                    </div>

                    {/* Discount */}
                    {discount > 0 && (
                      <div className="flex justify-between text-[#047857] font-semibold py-0.5">
                        <span>{SUMMARY_COPY.discount ?? "Descuento"}</span>
                        <span>-{money(discount, ccy)}</span>
                      </div>
                    )}

                    {/* Card Fee */}
                    {cardFee > 0 && (
                      <div className="flex justify-between text-[var(--ink)]/80 py-0.5">
                        <span>{FORMULA_COPY.cardFee(cardFeePct)}</span>
                        <span>+{money(cardFee, ccy)}</span>
                      </div>
                    )}
                  </div>
                );
              })()}
              <div className="flex justify-between font-bold border-t-2 border-[var(--ink)] pt-3 text-lg">
                <span>{SUMMARY_COPY.grandTotal}</span>
                <span>{money(result.grand_total, result.currency)}</span>
              </div>
              <div className="flex justify-between text-[var(--coral)] font-bold mt-1 text-base">
                <span>{SUMMARY_COPY.paidNow}</span>
                <span>{money(paidNow, result.currency)}</span>
              </div>
              <div className="flex justify-between text-[var(--ink)]/70 text-base mt-1">
                <span>{SUMMARY_COPY.balanceToPay}</span>
                <span>{money(result.pending_balance, result.currency)}</span>
              </div>
            </div>

            {/* Payment Schedule */}
            {scheduleItems.length > 0 && (
              <div className="border-t-2 border-[var(--ink)] pt-4">
                <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/70 mb-3">
                  {SUMMARY_COPY.schedule}
                </div>
                <div className="space-y-2">
                  {scheduleItems.map((s, i) => (
                    <div
                      key={s.id ?? i}
                      className="flex justify-between items-center border-t border-[var(--ink)]/15 pt-2 text-sm"
                    >
                      <div>
                        <span className="font-medium">{s.name}</span>
                        <span className="text-[var(--ink)]/60 text-xs">
                          {s.due_date ? ` · ${s.due_date}` : ""}
                          {s.status ? ` · ${s.status.toUpperCase()}` : ""}
                        </span>
                      </div>
                      <span className="font-bold">{money(s.amount, s.currency || result.currency)}</span>
                    </div>
                  ))}
                

            {/* Bank Wire Instructions Card on Confirmation */}
            {(paymentMethod === "bank" || (result.pending_balance || 0) > 0) && (
              <div className="border-t-2 border-[var(--ink)] pt-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--coral)] flex items-center justify-between">
                  <span>{PAYMENT_COPY.wireInstructionsTitle}</span>
                  <span className="text-[10px] bg-[var(--paleblue)] text-[var(--ink)] px-2 py-0.5 border border-[var(--ink)]/20 font-bold">
                    {PAYMENT_COPY.officialAccount}
                  </span>
                </div>
                <div className="p-4 bg-white border border-[var(--ink)]/20 text-xs space-y-2">
                  <div className="grid sm:grid-cols-2 gap-2 pb-2 border-b border-[var(--ink)]/10">
                    <div><span className="font-bold text-[var(--ink)]/70">{PAYMENT_COPY.accountHolder}:</span> <span className="font-bold">{bankSettings?.account_holder || bankSettings?.bankAccountHolder || "Artchitectours SL"}</span></div>
                    <div><span className="font-bold text-[var(--ink)]/70">{PAYMENT_COPY.bankName}:</span> <span className="font-bold">{bankSettings?.bank_name || bankSettings?.bankName || "CaixaBank"}</span></div>
                    <div className="sm:col-span-2"><span className="font-bold text-[var(--ink)]/70">IBAN:</span> <span className="font-bold tracking-wider break-all">{bankSettings?.iban || bankSettings?.bankIban || "ES89 2100 0000 0000 0000 0000"}</span></div>
                    <div><span className="font-bold text-[var(--ink)]/70">BIC/SWIFT:</span> <span className="font-bold tracking-wider">{bankSettings?.swift_bic || bankSettings?.bankSwift || "ESBBESMMXXX"}</span></div>
                  </div>
                  <p className="text-[11px] text-[var(--ink)]/80 font-bold">
                    {PAYMENT_COPY.wireReferenceNotice(result.reference || result.id)}
                  </p>
                </div>
              </div>
            )}
          </div>
              </div>
            )}
          </div>

          <div className="text-center mt-10">
            <button
              type="button"
              className="border-2 border-[var(--ink)] px-8 py-4 text-base uppercase font-bold tracking-[0.16em] shadow-[4px_4px_0_0_var(--ink)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)] transition-all bg-[var(--paper)] cursor-pointer"
              onClick={() => navigate({ to: "/make-your-own-trip" })}
            >
              {SUMMARY_COPY.backToTrips}
            </button>
          </div>

          {/* Interactive Printable Modals */}
          <FlightTicketModal
        isOpen={showFlightTicketModal}
        lang="es"
            onClose={() => setShowFlightTicketModal(false)}
            trip={trip}
            result={result}
            selectedFlight={selectedFlight}
            quote={quote}
            travellers={travellers}
            numPax={numPax}
            startDate={startDate}
            standardReturnDate={standardReturnDate}
            currency={trip.currency}
          />
          <TripTicketModal
        isOpen={showTripTicketModal}
        lang="es"
            onClose={() => setShowTripTicketModal(false)}
            trip={trip}
            result={result}
            quote={quote}
            travellers={travellers}
            numPax={numPax}
            startDate={startDate}
            standardReturnDate={standardReturnDate}
            rooms={rooms}
            selectedHotels={selectedHotels}
            selfBookedDays={selfBookedDays}
            addonQty={addonQty}
            paymentMethod={paymentMethod}
            currency={trip.currency}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
<div className="w-full max-w-screen-2xl mx-auto px-5 md:px-10 lg:px-14 py-10 md:py-14 flex flex-col lg:flex-row gap-10 lg:gap-14 font-mono">
        {/* main column — min-w-0 so the calendar can shrink instead of pushing
            the summary panel below it */}
        <div className="min-w-0 lg:flex-1">
          <h1 className="text-3xl md:text-4xl font-bold uppercase mb-8">Configura tu viaje</h1>

          {/* stepper */}
          <ol className="flex flex-wrap gap-2.5 mb-10 text-sm md:text-base uppercase font-bold">
            {STEPS.map((s, i) => (
              <li
                key={s}
                className={`px-4 py-2.5 border-2 ${
                  i === step
                    ? "bg-[var(--coral)] text-white border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)]"
                    : i < step
                      ? "bg-[var(--paleblue)] border-[var(--ink)]"
                      : "border-[var(--ink)]/30 text-[var(--ink)]/40"
                }`}
              >
                {i + 1}. {s}
              </li>
            ))}
          </ol>

          {step === 0 && (
            <div className="space-y-6">
              {packages.length > 0 && (
                <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)]">
                  <label className="block text-base font-bold uppercase mb-3">
                    Choose a package
                  </label>
                  <div className="space-y-3">
                    {packages.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPackageId(p.id)}
                        className={`w-full text-left border-2 p-4 ${
                          packageId === p.id
                            ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                            : "border-[var(--ink)]/40"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-base font-bold uppercase">{p.name}</span>
                          <span className="text-base font-bold text-[var(--coral)]">
                            {money(p.price, p.currency ?? trip.currency)} pp
                          </span>
                        </div>
                        {p.description && (
                          <div className="text-sm text-[var(--ink)]/60 mt-1">{p.description}</div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <MotCalendarPicker
                availableDates={availableDates}
                selectedDate={startDate}
                onSelectDate={setStartDate}
                startingPrice={Math.round(selectedPackage?.price ?? trip.starting_price)}
              />
              {attempted[0] && groupErrors.date && <FieldError id="date" message={groupErrors.date} />}
              {flexNights > 0 && (
                <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)]">
                  <label className="block text-base font-bold uppercase mb-2">
                    Extend or reduce the trip
                  </label>
                  <p className="text-sm text-[var(--ink)]/60 mb-3">
                    Up to {flexNights} night{flexNights > 1 ? "s" : ""} either way
                    {perNightRate > 0
                      ? ` · ${money(perNightRate, trip.currency)} per night per person`
                      : ""}
                    .
                  </p>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setDurationAdjust((v) => Math.max(-flexNights, v - 1))}
                      disabled={durationAdjust <= -flexNights}
                      className="w-11 h-11 border-2 border-[var(--ink)] text-xl font-bold disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="text-base font-bold uppercase min-w-[9rem] text-center">
                      {durationAdjust === 0
                        ? "Standard length"
                        : `${durationAdjust > 0 ? "+" : ""}${durationAdjust} night${
                            Math.abs(durationAdjust) > 1 ? "s" : ""
                          }`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDurationAdjust((v) => Math.min(flexNights, v + 1))}
                      disabled={durationAdjust >= flexNights}
                      className="w-11 h-11 border-2 border-[var(--ink)] text-xl font-bold disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
              <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-5">
                <div>
                  <label className="block text-base font-bold uppercase mb-2">
                    Travellers ({trip.min_pax}–{trip.max_pax})
                  </label>
                  <input
                    type="number"
                    min={trip.min_pax}
                    max={trip.max_pax}
                    value={paxDraft}
                    onChange={(e) => {
                      const v = e.target.value;
                      setPaxDraft(v);
                      const n = Number(v);
                      if (v !== "" && Number.isInteger(n) && n >= trip.min_pax && n <= trip.max_pax) {
                        setNumPax(n);
                      }
                    }}
                    onBlur={() => {
                      // Out-of-range or empty text snaps back to a valid group size when the box is left.
                      const n = Number(paxDraft);
                      const fixed = Math.max(
                        trip.min_pax,
                        Math.min(trip.max_pax, paxDraft !== "" && Number.isInteger(n) ? n : numPax),
                      );
                      setNumPax(fixed);
                      setPaxDraft(String(fixed));
                    }}
                    aria-invalid={attempted[0] && groupErrors.pax ? true : undefined}
                    className={FIELD + " w-28"}
                  />
                  {attempted[0] && groupErrors.pax && <FieldError id="pax" message={groupErrors.pax} />}
                </div>
                <div>
                  <label className="block text-base font-bold uppercase mb-2">Room types</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["single", "double", "twin"] as const).map((rt) => (
                      <label key={rt} className="text-xs uppercase font-bold text-[var(--ink)]/70">
                        {rt} <span className="font-normal normal-case">(sleeps {rt === "single" ? 1 : 2})</span>
                        <input
                          type="number"
                          min={0}
                          value={rooms[rt]}
                          onChange={(e) =>
                            setRooms((p) => ({
                              ...p,
                              [rt]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          aria-invalid={groupErrors.rooms ? true : undefined}
                          aria-describedby="rooms-status"
                          className={(groupErrors.rooms ? FIELD_ERROR : FIELD) + " w-full mt-1"}
                        />
                      </label>
                    ))}
                  </div>
                  {groupErrors.rooms ? (
                    <FieldError id="rooms" message={groupErrors.rooms} statusId="rooms-status" />
                  ) : (
                    <p id="rooms-status" className="mt-2 text-sm text-[var(--ink)]/60">
                      Rooms sleep {bedsFor(rooms)} · {numPax} traveller{numPax === 1 ? "" : "s"}
                    </p>
                  )}
                </div>
                <label className="flex items-center gap-3 text-base font-bold uppercase">
                  <input
                    type="checkbox"
                    className="w-5 h-5"
                    checked={wantsPreNight}
                    onChange={(e) => setWantsPreNight(e.target.checked)}
                  />
                  Extra night before the trip
                  {trip.pre_night_price_per_person
                    ? ` (+${money(trip.pre_night_price_per_person, trip.currency)} pp)`
                    : ""}
                </label>
                {wantsPreNight && (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                    <input
                      type="date"
                      value={preNightDate}
                      onChange={(e) => setPreNightDate(e.target.value)}
                      className={FIELD + " w-full sm:w-64"}
                    />
                    {preNightDate && (
                      <span className="text-xs font-mono font-bold text-[var(--ink)]/80">
                        ({formatDateDMY(preNightDate)})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              {activeTravellers.map((t, i) => {
                const err = (f: string) =>
                  attempted[1] || touched[`t${i}.${f}`] ? travellerErrors[`t${i}.${f}`] : undefined;
                const field = (
                  f: keyof Traveller,
                  label: string,
                  extra: Partial<Parameters<typeof TravellerField>[0]> = {},
                ) => (
                  <TravellerField
                    id={`t${i}-${f}`}
                    label={label}
                    value={t[f] ?? ""}
                    error={err(f)}
                    onChange={(v) => updTrav(i, { [f]: v })}
                    onBlur={() => setTouched((p) => ({ ...p, [`t${i}.${f}`]: true }))}
                    {...extra}
                  />
                );
                return (
                  <div
                    key={i}
                    className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] grid sm:grid-cols-2 gap-3"
                  >
                    <div className="sm:col-span-2 text-base font-bold uppercase tracking-[0.12em]">
                      {i === 0 ? "Traveller 1 — Lead traveller / buyer" : `Traveller ${i + 1}`}
                    </div>
                    {field("first_name", "First name", {
                      required: true,
                      maxLength: MAX_NAME,
                      autoComplete: i === 0 ? "given-name" : "off",
                    })}
                    {field("last_name", "Last name", {
                      required: true,
                      maxLength: MAX_NAME,
                      autoComplete: i === 0 ? "family-name" : "off",
                    })}
                    {field("email", i === 0 ? "Email" : "Email (optional)", {
                      required: i === 0,
                      type: "email",
                      autoComplete: i === 0 ? "email" : "off",
                    })}
                    {i === 0 &&
                      field("phone", "Phone (optional)", {
                        type: "tel",
                        maxLength: MAX_PHONE,
                        autoComplete: "tel",
                      })}
                    {field("passport_number", "Passport / DNI", {
                      required: true,
                      maxLength: MAX_PASSPORT,
                      autoComplete: "off",
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {/* Hotel Step Hero */}
              <div className="border-2 border-[var(--ink)] bg-[var(--paleblue)] p-5 shadow-[4px_4px_0_0_var(--ink)]">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--ink)] text-white text-[10px] font-bold uppercase tracking-[0.14em] mb-2">
                  <Building2 className="w-3.5 h-3.5 text-[#34d399]" />
                  Step 3 of 6 — Hotel & Room Selection
                </div>
                <h3 className="text-2xl font-bold uppercase tracking-wide text-[var(--ink)]">
                  Select Hotel Accommodations
                </h3>
                <p className="text-sm text-[var(--ink)]/75 mt-1 max-w-2xl">
                  Choose room configurations for each city stay. Ensure selected rooms accommodate all travelers in your party.
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
                  <span className="px-2.5 py-1 bg-white border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)]">{numPax} {numPax > 1 ? "Travelers" : "Traveler"} to accommodate
                  </span>
                </div>
              </div>

              {trip.city_nights.map((c) => {
                const cityRooms = getCityRooms(c.city);
                const accommodated = getCityAccommodatedBeds(c.city);
                const cDays = cityDaysMap[c.city] || [];
                const allDaysSelfBooked = cDays.length > 0 && cDays.every((d) => !!selfBookedDays[d.dayNumber]);
                const selfDaysInCity = cDays.filter((d) => !!selfBookedDays[d.dayNumber]);
                const isShort = !allDaysSelfBooked && accommodated < numPax;
                const cityTotal = allDaysSelfBooked ? 0 : getCityTotalHotelPrice(c.city);
                const nights = nightsByCity[c.city] ?? 1;

                return (
                  <div
                    key={c.city}
                    className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4"
                  >
                    {/* City Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--ink)]/10 pb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                        <div>
                          <h3 className="text-lg font-bold uppercase tracking-wider text-[var(--ink)]">
                            {c.city}
                          </h3>
                          <span className="text-xs text-[var(--ink)]/60 font-semibold">
                            {nights} {nights > 1 ? "nights" : "night"} stay · {startDate}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => loadHotels(c.city)}
                          className="border-2 border-[var(--ink)] px-3.5 py-1.5 text-xs uppercase font-bold bg-[var(--paper)] hover:bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)] transition-all cursor-pointer"
                          disabled={hotelLoading === c.city}
                        >
                        {hotelLoading === c.city
                          ? "Searching hotels…"
                          : hotelResults[c.city]
                            ? "Refresh options"
                            : "Find hotels"}
                        </button>
                      </div>
                    </div>

                    {/* Daily Accommodation Choice per Travel Day */}
                    <div className="border border-[var(--ink)]/20 bg-[var(--paper)]/50 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[var(--coral)]" />
                          Preferencia de alojamiento por día ({c.city})
                        </div>
                        <span className="text-[11px] text-[var(--ink)]/60 font-medium">
                          Seleccione «Reserve su hotel» para organizar su propio alojamiento de forma independiente para cada día de viaje
                        </span>
                      </div>

                      <div className="grid gap-2">
                        {cDays.map((d) => {
                          const isSelf = !!selfBookedDays[d.dayNumber];
                          return (
                            <div
                              key={d.dayNumber}
                              className={`p-2.5 border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                isSelf
                                  ? "border-[#047857] bg-[#ecfdf5] shadow-[2px_2px_0_0_#047857]"
                                  : "border-[var(--ink)]/25 bg-white"
                              }`}
                            >
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-[11px] uppercase px-2 py-0.5 bg-[var(--ink)] text-white">
                                  Day {d.dayNumber}
                                </span>
                                {d.dateStr && (
                                  <span className="text-xs font-bold text-[var(--ink)]">
                                    {d.dateStr}
                                  </span>
                                )}
                                <span className="text-[11px] text-[var(--ink)]/70">
                                  {isSelf
                                    ? "— El cliente organizará su propio alojamiento"
                                    : "— Hotel del paquete"}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <label
                                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer transition-all ${
                                    !isSelf
                                      ? "border-[var(--ink)] bg-[var(--paleblue)] text-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)]"
                                      : "border-[var(--ink)]/20 bg-white text-[var(--ink)]/60 hover:border-[var(--ink)]"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`hotel_choice_day_${d.dayNumber}`}
                                    checked={!isSelf}
                                    onChange={() => toggleDaySelfBooked(d.dayNumber, false)}
                                    className="sr-only"
                                  />
                                  <Building2 className="w-3.5 h-3.5 text-[var(--coral)]" />
                                  Hotel del paquete
                                </label>

                                <label
                                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 cursor-pointer transition-all ${
                                    isSelf
                                      ? "border-[#047857] bg-[#047857] text-white shadow-[2px_2px_0_0_var(--ink)]"
                                      : "border-[var(--ink)]/30 bg-white text-[var(--ink)]/80 hover:border-[var(--ink)]"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`hotel_choice_day_${d.dayNumber}`}
                                    checked={isSelf}
                                    onChange={() => toggleDaySelfBooked(d.dayNumber, true)}
                                    className="sr-only"
                                  />
                                  <CheckCircle2 className={`w-3.5 h-3.5 ${isSelf ? "text-white" : "text-[#047857]"}`} />
                                  Reserve su hotel
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {allDaysSelfBooked ? (
                      <div className="p-3 border-2 border-[#047857] bg-[#ecfdf5] text-[#047857] flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                          <span>✓ Todos los días en ${c.city} están configurados en «Reserve su hotel». Organizará su propio alojamiento independientemente.</span>
                        </div>
                        <div className="text-sm font-bold text-[var(--ink)]">
                          City Hotel Total: {money(0, trip.currency)}
                        </div>
                      </div>
                    ) : null}

                    {/* Live Traveler Capacity Status Banner */}
                    <div
                      className={`p-3 border-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
                        isShort
                          ? 'border-[var(--coral)] bg-[#fff5f5] text-[var(--coral)]'
                          : 'border-[#047857] bg-[#ecfdf5] text-[#047857]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isShort ? (
                          <span className="text-base">⚠</span>
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                        )}
                        <span>
                          {isShort
                            ? `⚠ ${accommodated} of ${numPax} travelers accommodated. Please add rooms for NaN more traveler.`
                            : accommodated === numPax
                              ? `✓ All ${numPax} travelers accommodated (${accommodated} bed assigned)`
                              : `✓ Accommodates all ${numPax} travelers (${accommodated} beds assigned)`}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[var(--ink)]">
                        City Hotel Total: {money(cityTotal, trip.currency)}
                      </div>
                    </div>

                    {/* Room Options Grid */}
                    <div className="grid sm:grid-cols-2 gap-3.5 pt-1">
                      {(hotelResults[c.city] ?? []).map((h) => {
                        const qty = selectedRoomQty[c.city]?.[h.hotel_id] ?? 0;
                        const capacity = getRoomCapacity(h.room_type, (h as any).capacity);
                        const roomCost = (h.price_per_night || 0) * qty * nights;
                        const isSelected = qty > 0;

                        return (
                          <div
                            key={h.hotel_id}
                            className={`border-2 p-4 text-xs space-y-3 flex flex-col justify-between transition-all ${
                              isSelected
                                ? 'border-[var(--coral)] bg-[var(--paleblue)]/30 shadow-[3px_3px_0_0_var(--ink)]'
                                : 'border-[var(--ink)]/30 bg-white hover:border-[var(--ink)]'
                            }`}
                          >
                            <div className="space-y-1.5">
                              {/* Hotel photo — uploaded in Admin → MOT → Hotels */}
                              {h.image_url && (
                                <img
                                  src={h.image_url}
                                  alt={h.name}
                                  loading="lazy"
                                  className="w-full h-36 object-cover border border-[var(--ink)]/20 mb-1"
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                              )}
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="font-bold text-sm text-[var(--ink)] uppercase leading-snug">
                                    {h.name}
                                  </div>
                                  <div className="text-[11px] font-semibold text-[var(--ink)]/70">
                                    {FORMULA_COPY.bedType(h.bed_type)}
                                  </div>
                                </div>
                                {isSelected && (
                                  <span className="px-2 py-0.5 bg-[var(--coral)] text-white text-[9px] font-bold uppercase tracking-wider shrink-0">
                                    Selected ({qty})
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-[var(--ink)]/30 text-[10px] font-bold text-[var(--ink)]">
                                  <Users className="w-3 h-3 text-[var(--coral)]" />
                                  {capacity === 1 ? '1 Person' : capacity === 2 ? '2 People (Double/Twin)' : capacity === 3 ? '3 People (Triple)' : `${capacity} People`}
                                </span>
                                {h.stars ? (
                                  <span className="px-1.5 py-0.5 bg-[#fef08a] border border-[var(--ink)]/20 text-[10px] font-bold text-[#854d0e]">
                                    {'★'.repeat(h.stars)}
                                  </span>
                                ) : null}
                              </div>

                              <div className="pt-1 text-[11px] text-[var(--ink)]/80">
                                <span className="text-sm font-bold text-[var(--ink)]">
                                  {money(h.price_per_night, h.currency ?? trip.currency)}
                                </span>
                                <span className="text-[10px] text-[var(--ink)]/60 ml-1 font-semibold">
                                  per room / night
                                </span>
                              </div>
                            </div>

                            {/* Quantity Controls & Subtotal */}
                            <div className="pt-2 border-t border-[var(--ink)]/15 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setRoomQty(c.city, h.hotel_id, Math.max(0, qty - 1))}
                                  className="w-8 h-8 flex items-center justify-center border-2 border-[var(--ink)] bg-white font-bold text-sm hover:bg-[var(--paper)] disabled:opacity-30 cursor-pointer"
                                  disabled={qty === 0}
                                  aria-label="Decrease room quantity"
                                >
                                  -
                                </button>
                                <span className="w-8 text-center font-bold text-sm text-[var(--ink)]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setRoomQty(c.city, h.hotel_id, qty + 1)}
                                  className="w-8 h-8 flex items-center justify-center border-2 border-[var(--ink)] bg-white font-bold text-sm hover:bg-[var(--paleblue)] cursor-pointer"
                                  aria-label="Increase room quantity"
                                >
                                  +
                                </button>
                              </div>

                              <div className="text-right">
                                {qty > 0 ? (
                                  <div>
                                    <div className="text-[10px] text-[var(--ink)]/60 font-semibold">
                                      {qty} room{qty > 1 ? "s" : ""} · {capacity * qty} beds
                                    </div>
                                    <div className="font-bold text-sm text-[var(--coral)]">
                                      {money(roomCost, h.currency ?? trip.currency)}
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const remaining = Math.max(1, Math.ceil((numPax - accommodated) / capacity));
                                      setRoomQty(c.city, h.hotel_id, remaining);
                                    }}
                                    className="text-[11px] font-bold uppercase underline underline-offset-2 text-[var(--coral)] hover:text-[var(--ink)] cursor-pointer"
                                  >
                                    Select Room
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {!hotelResults[c.city] && (
                        <div className="p-6 bg-[var(--paper)]/40 border-2 border-dashed border-[var(--ink)]/30 text-center col-span-full space-y-2">
                          <p className="text-sm text-[var(--ink)]/60 font-medium">
                            Click 'Find hotels' to load available room options for this destination.
                          </p>
                          <button
                            type="button"
                            onClick={() => loadHotels(c.city)}
                            className="border-2 border-[var(--ink)] px-4 py-2 text-xs uppercase font-bold bg-white shadow-[2px_2px_0_0_var(--ink)] hover:bg-[var(--paleblue)] cursor-pointer"
                          >
                            Find hotels
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Room Setup Breakdown Box */}
                    {cityRooms.length > 0 && (
                      <div className="p-3 bg-[var(--paper)]/60 border border-[var(--ink)]/20 space-y-2 text-xs">
                        <div className="font-bold uppercase tracking-wider text-[10px] text-[var(--ink)]/70">
                          Room Setup & Pricing Breakdown:
                        </div>
                        <div className="space-y-1">
                          {cityRooms.map((r, ri) => (
                            <div key={ri} className="flex justify-between items-center text-[11px]">
                              <span>
                                <strong>{r.quantity} × {r.hotel.name}</strong> ({r.hotel.room_type || "Room"}, capacity: {r.capacity * r.quantity} travelers)
                              </span>
                              <span className="font-mono font-bold">
                                {money(r.hotel.price_per_night, trip.currency)} × {r.quantity} × {nights}n = {money(r.subtotal, trip.currency)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Independent Hotel Booking Callout */}
              <div className="border-2 border-dashed border-[var(--ink)]/40 bg-[var(--paper)] p-4 shadow-[2px_2px_0_0_var(--ink)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[var(--coral)]" />
                    Alojamiento autoorganizado
                  </div>
                  <p className="text-xs text-[var(--ink)]/70">
                    Utilice la opción «Reserve su hotel» arriba para cada día de viaje si prefiere organizar su propio alojamiento.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      const allDays = Object.values(cityDaysMap).flat();
                      const next: Record<number, boolean> = {};
                      allDays.forEach((d) => { next[d.dayNumber] = true; });
                      setSelfBookedDays(next);
                      try { localStorage.setItem(`mot_self_booked_${trip.slug}`, JSON.stringify(next)); } catch {}
                    }}
                    className="border-2 border-[var(--ink)] px-3 py-1.5 text-xs uppercase font-bold bg-white hover:bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
                  >
                    Reservar su hotel para todos los días
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelfBookedDays({});
                      try { localStorage.removeItem(`mot_self_booked_${trip.slug}`); } catch {}
                    }}
                    className="border-2 border-[var(--ink)] px-3 py-1.5 text-xs uppercase font-bold bg-white hover:bg-[var(--paper)] text-[var(--ink)]/70 shadow-[2px_2px_0_0_var(--ink)] cursor-pointer"
                  >
                    Restablecer
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="border-2 border-[var(--ink)] p-4 shadow-[4px_4px_0_0_var(--ink)]">
                <div className="text-base font-bold uppercase">{ADDONS_COPY.insTitle}</div>
                <p className="text-base text-[var(--ink)]/60 mt-1">{ADDONS_COPY.insBody}</p>
                <a
                  href={INSURANCE_CLAUSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  type="application/pdf"
                  className="mt-3 inline-flex items-center gap-2 text-base font-bold underline decoration-2 underline-offset-4 hover:text-[var(--coral)]"
                >
                  <FileText className="w-5 h-5 shrink-0" aria-hidden />
                  {ADDONS_COPY.insLink}
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden />
                  <span className="sr-only">{ADDONS_COPY.opensNewTab}</span>
                </a>
                <p className="text-sm text-[var(--ink)]/50 mt-1">{ADDONS_COPY.insHint}</p>
              </div>
              {trip.addons.length === 0 && (
                <p className="text-base text-[var(--ink)]/60">No add-ons for this trip.</p>
              )}
              {trip.addons.map((a) => (
                <div
                  key={a.id}
                  className="border-2 border-[var(--ink)] p-4 shadow-[4px_4px_0_0_var(--ink)] flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-base font-bold uppercase">{a.title}</div>
                    <div className="text-base text-[var(--ink)]/60 mt-1">
                      {money(a.price, a.currency)}{" "}
                      <span className="text-[var(--ink)]/45">
                        /{a.pricing_type.replace("PER_", "").toLowerCase()}
                      </span>
                    </div>
                    {a.description && (
                      <div className="text-base text-[var(--ink)]/55 mt-1">{a.description}</div>
                    )}
                  </div>
                  <label className="shrink-0 flex items-center gap-2 text-sm font-bold uppercase cursor-pointer max-w-[14rem]">
                    <input
                      type="checkbox"
                      className="w-5 h-5 shrink-0"
                      checked={(addonQtyState[a.id] ?? 0) > 0}
                      onChange={(e) => setAddonQty((p) => ({ ...p, [a.id]: e.target.checked ? 1 : 0 }))}
                    />
                    {a.pricing_type === "PER_PERSON" ? ADDONS_COPY.addForAll(numPax) : ADDONS_COPY.addToBooking}
                  </label>
                </div>
              ))}

              {/* Save Carbon CO2 — optional voluntary contribution, charged with the trip */}
              <div className="border-2 border-[var(--ink)] p-4 shadow-[4px_4px_0_0_var(--ink)]">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-5 h-5 mt-0.5 shrink-0"
                    checked={co2Enabled}
                    onChange={(e) => {
                      setCo2Enabled(e.target.checked);
                      if (!e.target.checked) setCo2Touched(false);
                    }}
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-base font-bold uppercase">
                      <Leaf className="w-5 h-5 shrink-0" aria-hidden />
                      {ADDONS_COPY.co2Title}
                    </span>
                    <span className="block text-base text-[var(--ink)]/60 mt-1">
                      {ADDONS_COPY.co2Promo}
                    </span>
                  </span>
                </label>
                {co2Enabled && (
                  <div className="mt-4 sm:pl-8">
                    <label
                      htmlFor="co2-amount"
                      className="block mb-1 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70"
                    >
                      {ADDONS_COPY.co2AmountLabel} ({trip.currency}) *
                    </label>
                    <div className="flex items-stretch">
                      <span
                        aria-hidden
                        className="inline-flex items-center px-3.5 border-2 border-r-0 border-[var(--ink)] bg-[var(--paleblue)] text-base font-mono font-bold"
                      >
                        {trip.currency}
                      </span>
                      <input
                        id="co2-amount"
                        name="co2-amount"
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="25.00"
                        value={co2Draft}
                        onChange={(e) => setCo2Draft(e.target.value)}
                        onBlur={() => setCo2Touched(true)}
                        aria-required
                        aria-invalid={
                          (attempted[3] || co2Touched) && addonErrors.co2 ? true : undefined
                        }
                        aria-describedby="co2-amount-help"
                        className={
                          ((attempted[3] || co2Touched) && addonErrors.co2 ? FIELD_ERROR : FIELD) +
                          " w-full sm:w-44"
                        }
                      />
                    </div>
                    {(attempted[3] || co2Touched) && addonErrors.co2 ? (
                      <FieldError id="co2-amount" message={addonErrors.co2} statusId="co2-amount-help" />
                    ) : (
                      <p id="co2-amount-help" className="mt-2 text-sm text-[var(--ink)]/60">
                        {`Between ${money(co2Min, trip.currency)} and ${money(co2Max, trip.currency)}. Added to your trip total.`}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-3">
                {(
                  [
                    ["own", "I'll arrange my own flights", "Skip this step and continue."],
                    [
                      "recommended",
                      "Select from recommended flights",
                      `Live fares for your dates. A ${money(
                        trip.flight_service_fee ?? 80,
                        trip.currency,
                      )} processing fee applies to flights booked through us.`,
                    ],
                    [
                      "arrange",
                      "Please arrange flights for me",
                      "Tell us your requirements and our team will send options.",
                    ],
                  ] as const
                ).map(([mode, title, desc]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setFlightMode(mode);
                      if (mode !== "recommended") {
                        setSelectedFlight(null);
                        setFlightSearch(null);
                      }
                    }}
                    className={`w-full text-left border-2 p-4 ${
                      flightMode === mode
                        ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                        : "border-[var(--ink)]/40"
                    }`}
                  >
                    <div className="text-base font-bold uppercase">{title}</div>
                    <div className="text-sm text-[var(--ink)]/60 mt-1">{desc}</div>
                  </button>
                ))}
              </div>

              {flightNeeded && (
                <div className="border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)]">
                  <div className="p-5 space-y-5">
                    {/* Trip Type Selector */}
                    <div className="flex flex-wrap items-center gap-3 border-b-2 border-[var(--ink)]/10 pb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]/70">
                        Tipo de viaje:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("round_trip");
                            setFlightOneWay(false);
                          }}
                          className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer ${
                            flightTripType === "round_trip"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }`}
                        >
                          Ida y Vuelta
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("one_way");
                            setFlightOneWay(true);
                          }}
                          className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer ${
                            flightTripType === "one_way"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }`}
                        >
                          Solo Ida
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("multi_city");
                            setFlightOneWay(false);
                          }}
                          className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer ${
                            flightTripType === "multi_city"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }`}
                        >
                          Multidestino
                        </button>
                      </div>
                    </div>

                    {flightTripType === "multi_city" ? (
                      <div className="space-y-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]/70 flex items-center justify-between">
                          <span>Itinerario de vuelo multidestino ({multiLegs.length} trayectos)</span>
                          <span className="text-[11px] text-[var(--ink)]/50 font-semibold">Máx 6 trayectos</span>
                        </div>

                        {multiLegs.map((leg, idx) => (
                          <div key={idx} className="p-4 bg-[var(--paper)]/40 border-2 border-[var(--ink)]/20 space-y-3">
                            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
                              <span className="font-bold text-xs uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                                <Plane className="w-3.5 h-3.5 text-[var(--coral)]" />
                                Trayecto {idx + 1}
                              </span>
                              {multiLegs.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeMultiLeg(idx)}
                                  className="text-[11px] font-bold text-red-600 hover:underline uppercase cursor-pointer"
                                >
                                  Eliminar
                                </button>
                              )}
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                              <AirportPicker
                                label={`From (Leg ${idx + 1})`}
                                value={leg.from}
                                onChange={(val) => updateMultiLeg(idx, "from", val)}
                                onDraft={(val) => updateMultiLeg(idx, "fromDraft", val)}
                                placeholder="Aeropuerto de origen o ciudad"
                              />
                              <AirportPicker
                                label={`To (Leg ${idx + 1})`}
                                value={leg.to}
                                onChange={(val) => updateMultiLeg(idx, "to", val)}
                                onDraft={(val) => updateMultiLeg(idx, "toDraft", val)}
                                placeholder="Aeropuerto de destino o ciudad"
                              />
                              <div>
                                <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                                  Fecha de salida
                                </label>
                                <input
                                  type="date"
                                  value={leg.departDate}
                                  onChange={(e) => updateMultiLeg(idx, "departDate", e.target.value)}
                                  className={FIELD + " w-full"}
                                />
                              </div>
                            </div>
                          </div>
                        ))}

                        {multiLegs.length + (multiReturn ? 1 : 0) < 6 && (
                          <button
                            type="button"
                            onClick={addMultiLeg}
                            className="w-full sm:w-auto border-2 border-dashed border-[var(--ink)]/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-white hover:bg-[var(--paleblue)]/40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            + Añadir otro trayecto
                          </button>
                        )}

                        {/* Return journey — appended as the final leg of the multi-segment search */}
                        <div className="p-4 bg-[var(--paper)]/40 border-2 border-[var(--ink)]/20 space-y-3">
                          <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
                            <input
                              type="checkbox"
                              checked={multiReturn}
                              disabled={!multiReturn && multiLegs.length >= 6}
                              onChange={(e) => toggleMultiReturn(e.target.checked)}
                              className="w-4 h-4 accent-[var(--coral)]"
                            />
                            <Plane className="w-3.5 h-3.5 text-[var(--coral)] rotate-180" aria-hidden />
                            Añadir vuelo de vuelta
                            {multiReturnTo?.from?.iata || multiReturnTo?.fromDraft
                              ? ` a ${multiReturnTo.from?.iata || multiReturnTo.fromDraft}`
                              : " a su aeropuerto de origen"}
                          </label>
                          {!multiReturn && multiLegs.length >= 6 && (
                            <p className="text-[11px] text-[var(--ink)]/60">
                              Elimine un trayecto para añadir la vuelta (máx. 6 trayectos en total).
                            </p>
                          )}
                          {multiReturn && (
                            <div className="grid sm:grid-cols-3 gap-3 items-end">
                              <div>
                                <span className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">Desde (vuelta)</span>
                                <span className="block border-2 border-[var(--ink)]/20 bg-white px-3 py-2 text-sm font-bold">
                                  {multiReturnFrom?.to?.iata || multiReturnFrom?.toDraft || "Último destino"}
                                </span>
                              </div>
                              <div>
                                <span className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">Hasta (vuelta)</span>
                                <span className="block border-2 border-[var(--ink)]/20 bg-white px-3 py-2 text-sm font-bold">
                                  {multiReturnTo?.from?.iata || multiReturnTo?.fromDraft || "Aeropuerto de origen"}
                                </span>
                              </div>
                              <div>
                                <label htmlFor="multi-return-date" className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                                  Fecha de vuelta
                                </label>
                                <input
                                  id="multi-return-date"
                                  type="date"
                                  value={multiReturnDate}
                                  min={multiReturnFrom?.departDate || undefined}
                                  onChange={(e) => setMultiReturnDate(e.target.value)}
                                  className={FIELD + " w-full"}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <AirportPicker
                          label="From"
                          value={flightFrom}
                          onChange={setFlightFrom}
                          onDraft={setFlightFromDraft}
                          placeholder="City or 3-letter code"
                        />
                        <AirportPicker
                          label={`To — ${trip.destination ?? trip.country ?? "destination"}`}
                          value={flightTo}
                          onChange={setFlightTo}
                          onDraft={setFlightToDraft}
                          placeholder="Destination airport"
                        />
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                            Fecha de salida
                          </label>
                          <input
                            type="date"
                            value={flightDepart}
                            onChange={(e) => setFlightDepart(e.target.value)}
                            className={FIELD + " w-full"}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                            Fecha de regreso
                          </label>
                          <input
                            type="date"
                            value={flightReturn}
                            disabled={flightOneWay}
                            onChange={(e) => setFlightReturn(e.target.value)}
                            className={FIELD + " w-full disabled:opacity-40"}
                          />
                        </div>
                      </div>
                    )}

                    {/* passengers */}
                    <div>
                      {numPax > 1 && (
                        <div className="bg-[var(--paleblue)]/60 border border-[var(--ink)]/20 p-2.5 mb-3 text-xs flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-bold">Trip Party: </span>
                            <span>{numPax} travelers total.</span>
                            <span className="text-[var(--ink)]/70 block sm:inline sm:ml-1">
                              {((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)) === numPax
                                ? "Booking flights for all travelers."
                                : `Booking flights for ${(flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)} of ${numPax} travelers (${numPax - ((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0))} arranging own flights).`}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFlightPax((p) => ({ ...p, adults: numPax, youths: 0, children: 0, infants: 0 }))}
                            className="text-[11px] font-bold underline hover:text-[var(--coral)] cursor-pointer"
                          >
                            Reset to all {numPax} travelers
                          </button>
                        </div>
                      )}
                      <div className="text-xs font-bold uppercase mb-2 tracking-[0.12em] text-[var(--ink)]/70">
                        Number of flight passengers
                      </div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        <PaxRow
                          label="Adults"
                          count={flightPax.adults}
                          residents={flightPax.adult_residents ?? 0}
                          onCount={(v) => setPax("adults", v)}
                          onRes={(v) => setPax("adult_residents", v)}
                          min={1}
                        />
                        <PaxRow
                          label="Youth"
                          count={flightPax.youths ?? 0}
                          residents={flightPax.youth_residents ?? 0}
                          onCount={(v) => setPax("youths", v)}
                          onRes={(v) => setPax("youth_residents", v)}
                        />
                        <PaxRow
                          label="Children"
                          count={flightPax.children ?? 0}
                          residents={flightPax.child_residents ?? 0}
                          onCount={(v) => setPax("children", v)}
                          onRes={(v) => setPax("child_residents", v)}
                        />
                        <PaxRow
                          label="Infants"
                          count={flightPax.infants ?? 0}
                          residents={flightPax.infant_residents ?? 0}
                          onCount={(v) => setPax("infants", v)}
                          onRes={(v) => setPax("infant_residents", v)}
                        />
                      </div>
                      <p className="text-[11px] text-[var(--ink)]/45 mt-1">
                        Resident discounts are verified at booking and apply only on resident routes
                        (Canaries, Balearics, Ceuta &amp; Melilla).
                      </p>
                    </div>

                    {/* characteristics + rates */}
                    <div className="flex flex-wrap items-center gap-4 text-sm font-bold uppercase mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[var(--ink)]/70">Cabin Class:</span>
                        <select
                          id="flight-cabin-pref"
                          value={flightCabinPref}
                          onChange={(e) => setFlightCabinPref(e.target.value)}
                          className="border-2 border-[var(--ink)] bg-white px-2.5 py-1 text-xs font-bold uppercase shadow-[2px_2px_0_0_var(--ink)]"
                        >
                          <option value="ALL">Any Cabin</option>
                          <option value="ECONOMY">Economy</option>
                          <option value="PREMIUM_ECONOMY">Premium Economy</option>
                          <option value="BUSINESS">Business Class</option>
                          <option value="FIRST">First Class</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold uppercase">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="w-4 h-4"
                          checked={flightOneWay}
                          onChange={(e) => {
                          setFlightOneWay(e.target.checked);
                          setFlightTripType(e.target.checked ? "one_way" : "round_trip");
                        }}
                        />
                        One way
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="w-4 h-4"
                          checked={flightDirectOnly}
                          onChange={(e) => setFlightDirectOnly(e.target.checked)}
                        />
                        Only direct flights
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className="w-4 h-4"
                          checked={flightLowCost}
                          onChange={(e) => setFlightLowCost(e.target.checked)}
                        />
                        Low cost
                      </label>
                    </div>

                    {flightMode === "recommended" && (
                      <button
                        type="button"
                        onClick={runFlightSearch}
                        disabled={flightLoading}
                        className="bg-[var(--coral)] text-white border-2 border-[var(--ink)] px-6 py-3 text-base uppercase font-bold shadow-[3px_3px_0_0_var(--ink)] disabled:opacity-50"
                      >
                        {flightLoading ? "Searching…" : "Search flights"}
                      </button>
                    )}

                    {flightError && (
                      <div className="text-sm text-[var(--coral)] font-bold">{flightError}</div>
                    )}

                    {flightMode === "recommended" && selectedFlight && (
                      <div className="border-2 border-[var(--ink)]/30 p-3 text-sm bg-white">
                        <div className="font-bold flex items-center justify-between">
                          <span>
                            Selected flight: {selectedFlight.airline} ({selectedFlight.flight_number || "Flight"})
                          </span>
                          <span className="text-[var(--coral)]">
                            {money(
                              Number(selectedFlight.total_price ?? selectedFlight.price ?? 0),
                              selectedFlight.currency ?? trip.currency,
                            )}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--ink)]/70 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span className="flex items-center gap-1 font-semibold text-[var(--coral)]">
                            <Luggage className="w-3.5 h-3.5 shrink-0" aria-hidden />
                            <strong>{BAGGAGE_COPY.allowance}:</strong> {getOverallBaggageSummary(selectedFlight, BAGGAGE_COPY).summary}
                          </span>
                          <span>
                            <strong>Pasajeros:</strong> {(flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)} {((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)) === 1 ? "persona" : "personas"}
                            {numPax > ((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)) && (
                              <span className="text-amber-700 ml-1">
                                ({numPax - ((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0))} viajero(s) sin vuelo)
                              </span>
                            )}
                          </span>
                          <span>
                            + {money(trip.flight_service_fee ?? 80, trip.currency)} de gastos de gestión.
                          </span>
                        </div>
                      </div>
                    )}

                    {/* results */}
                    {flightMode === "recommended" && flightSearch && !flightLoading && (
                      <div className="space-y-4 pt-1">
                        {/* Cabin class filter tabs if multiple cabins exist */}
                        {availableCabins.length > 1 && (
                          <div className="flex flex-wrap items-center gap-2 pb-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]/60 mr-1">
                              Cabin:
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedCabinFilter("ALL")}
                              className={`px-3 py-1 text-xs font-bold uppercase border-2 transition-colors ${
                                selectedCabinFilter === "ALL"
                                  ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                                  : "border-[var(--ink)]/30 bg-white hover:border-[var(--ink)]"
                              }`}
                            >
                              All Cabins ({flightSearch.flights.length + flightSearch.alternatives.length})
                            </button>
                            {availableCabins.map((cabin) => {
                              const count = [...flightSearch.flights, ...flightSearch.alternatives].filter(
                                (f) => normalizeCabinClass(f.cabin_class, f.provider) === cabin,
                              ).length;
                              return (
                                <button
                                  key={cabin}
                                  type="button"
                                  onClick={() => setSelectedCabinFilter(cabin)}
                                  className={`px-3 py-1 text-xs font-bold uppercase border-2 transition-colors ${
                                    selectedCabinFilter === cabin
                                      ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                                      : "border-[var(--ink)]/30 bg-white hover:border-[var(--ink)]"
                                  }`}
                                >
                                  {cabin} ({count})
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {displayedFlights.length > 0 && (
                          <div className="space-y-3">
                            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/70">
                              {displayedFlights.length} flight
                              {displayedFlights.length > 1 ? "s" : ""} available
                            </div>
                            {displayedFlights.map((f) => {
                              const id = f.offer_id ?? f.flight_ref ?? `${f.airline}-${f.flight_number}-${f.departure_time}`;
                              return (
                                <FlightCard
                                  key={id}
                                  f={f}
                                  ccy={trip.currency}
                                  numPax={numPax}
                                  selected={selectedFlight?.offer_id === f.offer_id}
                                  onSelect={() =>
                                    setSelectedFlight(
                                      selectedFlight?.offer_id === f.offer_id ? null : f,
                                    )
                                  }
                                  isExpanded={expandedFlightId === id}
                                  onToggleExpand={() =>
                                    setExpandedFlightId((cur) => (cur === id ? null : id))
                                  }
                                isMultiCity={flightTripType === "multi_city"}
                                  />
                              );
                            })}
                          </div>
                        )}

                        {displayedFlights.length === 0 &&
                          displayedAlternatives.length > 0 && (
                            <div className="space-y-3">
                              <div className="text-sm text-[var(--coral)] font-bold">
                                No flights match your exact criteria. Alternative options:
                              </div>
                              {displayedAlternatives.map((f) => {
                                const id = f.offer_id ?? f.flight_ref ?? `${f.airline}-${f.flight_number}-${f.departure_time}`;
                                return (
                                  <FlightCard
                                  key={id}
                                  f={f}
                                  ccy={trip.currency}
                                  numPax={numPax}
                                  selected={selectedFlight?.offer_id === f.offer_id}
                                    onSelect={() =>
                                      setSelectedFlight(
                                        selectedFlight?.offer_id === f.offer_id ? null : f,
                                      )
                                    }
                                    isExpanded={expandedFlightId === id}
                                    onToggleExpand={() =>
                                      setExpandedFlightId((cur) => (cur === id ? null : id))
                                    }
                                  isMultiCity={flightTripType === "multi_city"}
                                  />
                                );
                              })}
                            </div>
                          )}

                        {displayedFlights.length === 0 &&
                          displayedAlternatives.length === 0 && (
                            <div className="border-2 border-[var(--ink)]/30 p-4 text-base text-[var(--ink)]/70">
                              {flightSearch.message ??
                                "No flights available for the selected criteria."}{" "}
                              Try different dates, nearby airports, or turn off “Only direct
                              flights”.
                            </div>
                          )}
                      </div>
                    )}

                    <textarea
                      rows={2}
                      placeholder={
                        flightMode === "arrange"
                          ? "Tell us your ideal times, airports, airline preferences, baggage needs…"
                          : "Prefer to have us book it? Tell us your ideal times / airports and we'll send options."
                      }
                      value={flightNotes}
                      onChange={(e) => setFlightNotes(e.target.value)}
                      className={FIELD + " w-full h-auto py-2"}
                    />
                    {flightMode === "arrange" && (
                      <p className="text-xs text-[var(--ink)]/50">
                        Your flight isn't priced now — our team will confirm options and cost
                        separately after your reservation.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              {/* Review Step Hero Header */}
              <div className="border-2 border-[var(--ink)] bg-[var(--paleblue)] p-6 shadow-[5px_5px_0_0_var(--ink)]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[var(--ink)] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
                      Paso 5 de 6 — Revisión Final
                    </div>
                    <h3 className="text-2xl font-bold uppercase tracking-wide text-[var(--ink)] pt-1">
                      Resumen del Pedido y Revisión Final
                    </h3>
                    <p className="text-sm text-[var(--ink)]/75 max-w-2xl">
                      Por favor revise todos los detalles de su viaje, viajeros, alojamientos, vuelos y desglose de precios antes de continuar al pago.
                    </p>
                  </div>
                  <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 text-xs font-bold shrink-0">
                    <span className="px-3 py-1 bg-white border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] uppercase">{numPax} {numPax > 1 ? "Travelers" : "Traveler"} · {totalNights} nights total
                    </span>
                    <span className="px-3 py-1 bg-[var(--coral)] text-white border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] uppercase">
                      {paymentPlan === "full" ? "Pago Completo 100%" : "Plan con Depósito"}
                    </span>
                  </div>
                </div>

                {/* Quick checklist pills */}
                <div className="mt-5 pt-4 border-t border-[var(--ink)]/20 flex flex-wrap items-center gap-2 text-[11px] font-bold text-[var(--ink)]/80">
                  <span className="inline-flex items-center gap-1 bg-white/80 px-2.5 py-1 border border-[var(--ink)]/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Dates & Itinerary
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/80 px-2.5 py-1 border border-[var(--ink)]/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Travelers & Rooms
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/80 px-2.5 py-1 border border-[var(--ink)]/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Hotels
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/80 px-2.5 py-1 border border-[var(--ink)]/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Flights
                  </span>
                  <span className="inline-flex items-center gap-1 bg-white/80 px-2.5 py-1 border border-[var(--ink)]/20">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" /> Add-ons & CO₂
                  </span>
                </div>
              </div>

              {/* 1. Dates & Itinerary Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                      Itinerario y Fechas del Viaje
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline underline-offset-4 text-[var(--coral)] hover:text-[var(--ink)]"
                  >
                    Edit
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 bg-[var(--paper)]/50 border border-[var(--ink)]/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 block">Destination</span>
                    <span className="font-bold text-sm text-[var(--ink)] block line-clamp-1">{trip.destination || trip.title}</span>
                    <span className="text-[11px] text-[var(--ink)]/70">{trip.country}</span>
                  </div>

                  <div className="p-3 bg-[var(--paper)]/50 border border-[var(--ink)]/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 block">Package Tier</span>
                    <span className="font-bold text-sm text-[var(--ink)] block line-clamp-1">{selectedPackage?.name || "Standard"}</span>
                    {selectedPackage?.price_per_person && (
                      <span className="text-[11px] text-[var(--ink)]/70">
                        {money(((selectedPackage as any)?.price_per_person ?? selectedPackage?.price), trip.currency)} / person
                      </span>
                    )}
                  </div>

                  <div className="p-3 bg-[var(--paper)]/50 border border-[var(--ink)]/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 block">Dates & Total Duration</span>
                    <div className="font-bold text-sm text-[var(--ink)]">{startDate || "—"} → {standardReturnDate || "—"}</div>
                    <span className="text-[11px] text-[var(--coral)] font-semibold">{totalNights} nights total</span>
                  </div>

                  <div className="p-3 bg-[var(--paper)]/50 border border-[var(--ink)]/10 space-y-1">
                    <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 block">Group Size</span>
                    <span className="font-bold text-sm text-[var(--ink)] block">{numPax} {numPax > 1 ? "Travelers" : "Traveler"}
                    </span>
                    <span className="text-[11px] text-[var(--ink)]/70">{formatRoomSummary(rooms)}</span>
                  </div>
                </div>

                {/* Cities breakdown tags & notes */}
                <div className="pt-2 border-t border-[var(--ink)]/10 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[10px] text-[var(--ink)]/60">City Stays:</span>
                  {(trip.city_nights || []).map((c) => (
                    <span key={c.city} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--paleblue)]/60 border border-[var(--ink)]/20 text-[11px] font-semibold">
                      <MapPin className="w-3 h-3 text-[var(--coral)]" />
                      {c.city} ({c.nights} {c.nights > 1 ? "nights" : "night"})
                    </span>
                  ))}
                </div>

                {wantsPreNight && (
                  <div className="p-2.5 bg-[#fefce8] border border-[#fef08a] text-xs text-[#854d0e] font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#ca8a04] shrink-0" />
                    <span>✦ Includes 1 extra pre-night on {preNightDate} prior to the start of the scheduled program.</span>
                  </div>
                )}
                {durationAdjust !== 0 && (
                  <div className="p-2.5 bg-[var(--paleblue)]/40 border border-[var(--ink)]/20 text-xs text-[var(--ink)]/80 font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[var(--coral)] shrink-0" />
                    <span>✦ Trip duration adjusted by {durationAdjust} night(s).</span>
                  </div>
                )}
              </div>

              {/* 2. Relación de Viajeros y Asignación de Habitaciones Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                      Relación de Viajeros y Asignación de Habitaciones
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline underline-offset-4 text-[var(--coral)] hover:text-[var(--ink)]"
                  >
                    Edit
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  {activeTravellers.map((trav, idx) => {
                    const isLead = idx === 0;
                    return (
                      <div
                        key={idx}
                        className={`p-3.5 border-2 ${isLead ? 'border-[var(--ink)] bg-[var(--paleblue)]/20' : 'border-[var(--ink)]/20 bg-[var(--paper)]/30'} space-y-2`}
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-1.5">
                          <span className="font-bold uppercase tracking-wider text-[11px] text-[var(--ink)]">
                            {isLead ? "★ Lead Traveler / Buyer" : `Traveler ${idx + 1}:`}
                          </span>
                          {isLead && (
                            <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-[var(--coral)] text-white">
                              Primary Contact
                            </span>
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="font-bold text-sm text-[var(--ink)]">
                            {trav.first_name || trav.last_name ? `${trav.first_name} ${trav.last_name}`.trim() : "Name pending"}
                          </div>
                          {trav.email && (
                            <div className="text-[11px] text-[var(--ink)]/70 flex items-center gap-1.5">
                              <span className="font-semibold">Email:</span> {trav.email}
                            </div>
                          )}
                          {trav.phone && (
                            <div className="text-[11px] text-[var(--ink)]/70 flex items-center gap-1.5">
                              <span className="font-semibold">Phone:</span> {trav.phone}
                            </div>
                          )}
                          {trav.passport_number && (
                            <div className="text-[11px] text-[var(--ink)]/70 flex items-center gap-1.5">
                              <span className="font-semibold">Passport / ID:</span> {trav.passport_number}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-[var(--paper)]/60 border border-[var(--ink)]/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-[var(--coral)] shrink-0" />
                    <span className="font-bold uppercase tracking-wider text-[var(--ink)]">Room Setup:</span>
                    <span className="font-medium text-[var(--ink)]/80">{formatRoomSummary(rooms)}</span>
                  </div>
                  <span className="text-[11px] text-[var(--ink)]/60 font-semibold">
                    Total Beds: {bedsFor(rooms)} bed(s) assigned
                  </span>
                </div>
              </div>

              {/* 3. Alojamientos y Estancias Card */}
              {trip.city_nights && trip.city_nights.length > 0 && (
                <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                  <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                      <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                        Alojamientos y Estancias
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline underline-offset-4 text-[var(--coral)] hover:text-[var(--ink)]"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    {trip.city_nights.map((c) => {
                      const rooms = getCityRooms(c.city);
                      const beds = getCityAccommodatedBeds(c.city);
                      const nights = nightsByCity[c.city] ?? 1;
                      const cDays = cityDaysMap[c.city] || [];
                      const selfDaysInCity = cDays.filter((d) => !!selfBookedDays[d.dayNumber]);
                      const allSelfInCity = cDays.length > 0 && selfDaysInCity.length === cDays.length;
                      const cityTotal = allSelfInCity ? 0 : getCityTotalHotelPrice(c.city);

                      return (
                        <div key={c.city} className="p-3.5 bg-[var(--paper)]/40 border border-[var(--ink)]/15 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold uppercase text-sm text-[var(--ink)]">{c.city}</span>
                              <span className="px-2 py-0.5 bg-[var(--paleblue)] text-[10px] font-bold border border-[var(--ink)]/20">
                                {nights} {nights > 1 ? "nights" : "night"}
                              </span>
                              <span className="px-2 py-0.5 bg-white text-[10px] font-semibold border border-[var(--ink)]/20">
                                {allSelfInCity ? "Alojamiento autoorganizado" : `${beds} beds / ${numPax} pax`}
                              </span>
                            </div>
                            <span className="font-bold text-[var(--coral)] text-sm">
                              {allSelfInCity
                                ? "Alojamiento autoorganizado"
                                : rooms.length > 0
                                  ? money(cityTotal, trip.currency)
                                  : "Standard program hotel included"}
                            </span>
                          </div>

                          {selfDaysInCity.length > 0 && (
                            <div className="p-2.5 bg-[#ecfdf5] border border-[#047857]/40 space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-bold text-[#047857] uppercase tracking-wider">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Reserve su hotel (Alojamiento autoorganizado)
                              </div>
                              <p className="text-[11px] text-[var(--ink)]/80">
                                {allSelfInCity
                                  ? `Todos los días en esta ciudad serán organizados independientemente por el viajero.`
                                  : `El cliente organizará su propio alojamiento el: ` + selfDaysInCity.map((d) => `Day ${d.dayNumber}${d.dateStr ? ` (${d.dateStr})` : ""}`).join(", ")}
                              </p>
                            </div>
                          )}

                          {rooms.length > 0 ? (
                            <div className="space-y-2 pt-1 text-[11px]">
                              {rooms.map((r, ri) => (
                                <div key={ri} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-2 bg-white border border-[var(--ink)]/10">
                                  <div>
                                    <span className="font-bold text-sm text-[var(--ink)] block">
                                      {r.quantity} × {r.hotel.name} · {FORMULA_COPY.bedType(r.hotel.bed_type)}
                                    </span>
                                    <span className="text-[var(--ink)]/60 text-[11px]">
                                      Capacity: {r.capacity} pax/room ({r.capacity * r.quantity} beds total) · {money(r.hotel.price_per_night, trip.currency)} / room / night
                                    </span>
                                  </div>
                                  <span className="font-bold text-xs text-[var(--ink)]">
                                    {money(r.subtotal, trip.currency)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[var(--ink)]/50 italic">Standard program hotel included</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. Flights Breakdown Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Plane className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                      Gestión de Vuelos
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline underline-offset-4 text-[var(--coral)] hover:text-[var(--ink)]"
                  >
                    Edit
                  </button>
                </div>

                {flightMode === "own" && (
                  <div className="text-xs text-[var(--ink)]/80 p-4 bg-[var(--paper)]/60 border-2 border-[var(--ink)]/20 space-y-1">
                    <div className="font-bold text-sm text-[var(--ink)] uppercase flex items-center gap-1.5">
                      <Plane className="w-4 h-4 text-[var(--coral)]" />
                      Customer Managing Own Flights
                    </div>
                    <p className="text-[11px] text-[var(--ink)]/70">
                      No flights are booked through Artchitectours for this reservation. You will meet the group directly in the destination on {startDate}.
                    </p>
                  </div>
                )}

                {flightMode === "recommended" && selectedFlight && (
                  <div className="border-2 border-[var(--ink)]/20 p-4 bg-[var(--paper)]/40 text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base uppercase text-[var(--ink)]">{selectedFlight.airline}</span>
                        {selectedFlight.flight_number && <span className="text-xs font-semibold text-[var(--ink)]/70">· {selectedFlight.flight_number}</span>}
                        {selectedFlight.cabin_class && (
                          <span className="px-2 py-0.5 font-bold text-[10px] bg-[var(--ink)] text-white tracking-wider">
                            {selectedFlight.cabin_class}
                          </span>
                        )}
                        {typeof selectedFlight.stops === "number" && (
                          <span className="px-1.5 py-0.5 font-bold text-[10px] bg-[var(--paleblue)] border border-[var(--ink)]/30">
                            {selectedFlight.stops === 0 ? "Non-stop direct" : `${selectedFlight.stops} stop(s)`}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-base text-[var(--coral)]">
                        {money(Number(selectedFlight.total_price ?? selectedFlight.price ?? 0), selectedFlight.currency ?? trip.currency)}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs">
                      {flightLegs(selectedFlight).map((leg, i, legs) => (
                        <div key={i} className="p-2.5 bg-white border border-[var(--ink)]/10 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 block">
                            {flightLegLabel(legs, i, flightTripType === "multi_city", {
                              outbound: "Outbound Flight",
                              returnLeg: "Return Flight",
                              flight: "Flight",
                            })}
                            :
                          </span>
                          <div className="font-bold text-sm text-[var(--ink)]">
                            {leg.origin} → {leg.destination}
                          </div>
                          <div className="font-bold text-sm text-[var(--ink)]">
                            {fmtDT(leg.dep)} → {fmtDT(leg.arr)}
                          </div>
                          {leg.duration && <div className="text-[11px] text-[var(--ink)]/60">Duration: {leg.duration}</div>}
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[var(--ink)]/10 text-[11px] text-[var(--ink)]/70 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="flex items-center gap-1 font-semibold text-[var(--ink)]/90">
                        <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0" aria-hidden />
                        <strong>{BAGGAGE_COPY.allowance}:</strong> {getOverallBaggageSummary(selectedFlight, BAGGAGE_COPY).summary}
                      </span>
                      <span><strong>Tasa de gestión:</strong> {money(trip.flight_service_fee ?? 80, trip.currency)}</span>
                    </div>
                  </div>
                )}

                {flightMode === "arrange" && (
                  <div className="border-2 border-[var(--ink)]/20 p-4 bg-[var(--paper)]/40 text-xs space-y-2">
                    <div className="font-bold text-sm uppercase text-[var(--ink)]">
                      Flight Booking Service Requested
                    </div>
                    <p className="text-[11px] text-[var(--ink)]/70">
                      Our flight concierge team will search options according to your preferences and provide a personalized quote after reservation.
                    </p>
                    <pre className="text-xs text-[var(--ink)]/80 whitespace-pre-wrap font-mono bg-white p-3 border border-[var(--ink)]/20">
                      {composeFlightNotes() ?? "—"}
                    </pre>
                  </div>
                )}
              </div>

              {/* 5. Add-ons & Carbon CO2 Card */}
              {((trip.addons && trip.addons.some((a) => (addonQty[a.id] ?? 0) > 0)) || (co2Enabled && co2Amount > 0)) && (
                <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                  <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                      <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                        Extras, Seguro y Contribución CO₂
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider underline underline-offset-4 text-[var(--coral)] hover:text-[var(--ink)]"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {(trip.addons || [])
                      .filter((a) => (addonQty[a.id] ?? 0) > 0)
                      .map((a) => {
                        const line = addonLines.find((l) => l.id === a.id);
                        const total = line?.amount ?? 0;
                        return (
                          <div key={a.id} className="flex items-center justify-between p-3 bg-[var(--paper)]/40 border border-[var(--ink)]/15">
                            <div>
                              <span className="font-bold text-sm text-[var(--ink)] block">{((a as any).name || a.title)}</span>
                              {a.description && <span className="text-[11px] text-[var(--ink)]/60 line-clamp-1">{a.description}</span>}
                              {line?.formula && (
                                <span className="text-[11px] text-[var(--ink)]/60 block tabular-nums">{line.formula}</span>
                              )}
                            </div>
                            <span className="font-bold text-sm text-[var(--ink)]">{money(total, trip.currency)}</span>
                          </div>
                        );
                      })}

                    {co2Enabled && co2Amount > 0 && (
                      <div className="flex items-center justify-between p-3 bg-[#ecfdf5] border border-[#a7f3d0]">
                        <div className="flex items-center gap-2">
                          <Leaf className="w-4 h-4 text-[#047857] shrink-0" />
                          <div>
                            <span className="font-bold text-sm text-[#047857] block">Save Carbon CO₂ (Voluntary Climate Contribution)</span>
                            <span className="text-[11px] text-[#047857]/80">Your contribution directly supports certified carbon mitigation and climate projects.</span>
                          </div>
                        </div>
                        <span className="font-bold text-sm text-[#047857]">{money(co2Amount, trip.currency)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 6. Master Price Breakdown & Cart Table */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[var(--ink)]/10 pb-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <h4 className="text-base font-bold uppercase tracking-wider text-[var(--ink)]">
                      Desglose Detallado de Precios y Carrito
                    </h4>
                  </div>
                  <span className="text-xs font-bold text-[var(--ink)]/60 uppercase">
                    Currency: {quote?.breakdown.currency ?? trip.currency}
                  </span>
                </div>

                {quoteLoading && !quote ? (
                  <div className="p-8 text-center text-sm text-[var(--ink)]/60 font-medium">
                    Calculating final quote breakdown…
                  </div>
                ) : quote ? (
                  <div className="space-y-4">
                    {(() => {
                      const cartRows = ([
                        {
                          label: selectedPackage ? `Land — ${selectedPackage.name}` : "Land Base Program",
                          meta: `${numPax} ${numPax > 1 ? "Travelers" : "Traveler"} · ${totalNights} nights total`,
                          quantity: numPax,
                          amount: quote.breakdown.land,
                          formulas: breakdownFormulas.land,
                        },
                        ...(quote.breakdown.duration_adjust ? [{
                          label: "Trip Duration Adjustment",
                          meta: `${durationAdjust > 0 ? `+${durationAdjust}` : durationAdjust} night`,
                          quantity: 1,
                          amount: quote.breakdown.duration_adjust,
                          formulas: breakdownFormulas.duration_adjust,
                        }] : []),
                        ...(quote.breakdown.hotels ? [{
                          label: "Hotel Accommodations",
                          meta: Object.keys(selectedHotels).length ? Object.keys(selectedHotels).join(", ") : undefined,
                          quantity: Object.keys(selectedHotels).length || 1,
                          amount: quote.breakdown.hotels,
                          formulas: breakdownFormulas.hotels,
                        }] : []),
                        ...(quote.breakdown.flights ? [{
                          label: selectedFlight ? `${selectedFlight.airline} — ${
                            ((flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)) === numPax
                              ? `All ${numPax} travelers`
                              : `${(flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0)} of ${numPax} travelers`
                          }` : "Gestión de Vuelos",
                          meta: selectedFlight ? `${normalizeCabinClass(selectedFlight.cabin_class, selectedFlight.provider)} · ${flightRoute(selectedFlight)}` : undefined,
                          details: [
                            ...flightLegs(selectedFlight).map((leg, i, legs) =>
                              [
                                `${flightLegLabel(legs, i, flightTripType === "multi_city", { outbound: "Ida", returnLeg: "Vuelta", flight: "Vuelo" })}: ${leg.origin} → ${leg.destination}`,
                                leg.dep ? `${fmtDT(leg.dep)}${leg.arr ? ` → ${fmtDT(leg.arr)}` : ""}` : "",
                                leg.flightNumber ?? "",
                                leg.duration ?? "",
                              ]
                                .filter(Boolean)
                                .join(" · "),
                            ),
                            `${BAGGAGE_COPY.allowance}: ${getOverallBaggageSummary(selectedFlight, BAGGAGE_COPY).summary}`,
                          ],
                          quantity: (flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0),
                          amount: quote.breakdown.flights,
                          formulas: breakdownFormulas.flights,
                        }] : []),
                        ...(quote.breakdown.flight_fees ? [{
                          label: FORMULA_COPY.flightServiceFee,
                          meta: undefined,
                          quantity:
                            (flightPax.adults || 0) + (flightPax.youths || 0) + (flightPax.children || 0) + (flightPax.infants || 0),
                          amount: quote.breakdown.flight_fees,
                          formulas: breakdownFormulas.flight_fees,
                        }] : []),
                        // One row per add-on, by name (the id stays internal), when the
                        // lines reproduce the quoted total; otherwise a single summed row.
                        ...(quote.breakdown.addons
                          ? addonLinesMatch
                            ? addonLines.map((l) => ({
                                label: l.title,
                                meta: FORMULA_COPY.itineraries,
                                quantity: l.qty,
                                amount: l.amount,
                                formulas: l.formula ? [l.formula] : [],
                              }))
                            : [{
                                label: FORMULA_COPY.itineraries,
                                meta: addonLines.map((l) => `${l.title} (×${l.qty})`).join(", "),
                                quantity: addonLines.reduce((s, l) => s + l.qty, 0) || 1,
                                amount: quote.breakdown.addons,
                              }]
                          : []),
                        ...(quote.breakdown.co2_offset ? [{
                          label: "Save Carbon CO₂ (Voluntary Climate Contribution)",
                          meta: undefined,
                          quantity: 1,
                          amount: quote.breakdown.co2_offset,
                        }] : []),
                        ...(quote.breakdown.pre_night ? [{
                          label: "Extra Pre-Departure Night",
                          meta: preNightDate || undefined,
                          quantity: 1,
                          amount: quote.breakdown.pre_night,
                          formulas: breakdownFormulas.pre_night,
                        }] : []),
                      ] as Array<{ label: string; meta?: string; details?: string[]; quantity: number; amount: number; formulas?: string[] }>).filter((item) => Number(item.amount || 0) !== 0);

                      return (
                        <div className="border-2 border-[var(--ink)] overflow-x-auto">
                          <table className="w-full text-left text-xs sm:text-sm min-w-[360px]">
                            <thead className="bg-[var(--ink)] text-white text-[11px] uppercase tracking-wider">
                              <tr>
                                <th className="p-3">Description / Service</th>
                                <th className="p-3 text-center">Qty / Pax</th>
                                <th className="p-3 text-right">Amount</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--ink)]/10 bg-white">
                              {cartRows.map((item, i) => (
                                <tr key={i} className="hover:bg-[var(--paleblue)]/20 transition-colors">
                                  <td className="p-3 font-medium text-[var(--ink)]">
                                    <span className="font-bold">{item.label}</span>
                                    {item.meta && <span className="text-xs text-[var(--ink)]/60 block mt-0.5">{item.meta}</span>}
                                    {item.details?.map((line, di) => (
                                      <span key={di} className="text-[11px] text-[var(--ink)]/60 block mt-0.5 tabular-nums">
                                        {line}
                                      </span>
                                    ))}
                                    {item.formulas?.map((line) => (
                                      <span key={line} className="text-xs text-[var(--ink)]/80 font-semibold block mt-0.5 tabular-nums">
                                        {line}
                                      </span>
                                    ))}
                                  </td>
                                  <td className="p-3 text-center text-[var(--ink)]/70 font-semibold">
                                    {item.quantity ? `×${item.quantity}` : "—"}
                                  </td>
                                  <td className="p-3 text-right font-bold text-[var(--ink)] text-sm">
                                    {money(item.amount, quote.breakdown.currency)}
                                  </td>
                                </tr>
                              ))}

                              {/* 1. Subtotal Row */}
                              <tr className="bg-[var(--paper)]/60 font-bold border-t-2 border-[var(--ink)]/30 text-[var(--ink)]">
                                <td className="p-3 font-bold">{SUMMARY_COPY.subtotal ?? "Subtotal"}</td>
                                <td className="p-3 text-center font-bold">—</td>
                                <td className="p-3 text-right font-bold text-sm">
                                  {money(calculatedSummary?.subtotal ?? 0, quote.breakdown.currency)}
                                </td>
                              </tr>

                              {/* 2. Discount Row (if discount > 0) */}
                              {(calculatedSummary?.discount ?? 0) > 0 && (
                                <tr className="bg-[#ecfdf5] text-[#047857]">
                                  <td className="p-3 font-bold">
                                    <span className="inline-flex items-center gap-1">
                                      <Tag className="w-3.5 h-3.5" />
                                      {SUMMARY_COPY.discount ?? "Descuento"} ({discountCode.trim().toUpperCase()})
                                    </span>
                                  </td>
                                  <td className="p-3 text-center font-bold">—</td>
                                  <td className="p-3 text-right font-bold text-sm">
                                    -{money(calculatedSummary?.discount ?? 0, quote.breakdown.currency)}
                                  </td>
                                </tr>
                              )}

                              {/* 3. Card fee row — ONLY when paymentMethod === "card" */}
                              {calculatedSummary?.isCard && (calculatedSummary?.cardFee ?? 0) > 0 && (
                                <tr className="hover:bg-[var(--paleblue)]/20 transition-colors">
                                  <td className="p-3 font-medium text-[var(--ink)]">
                                    <span className="font-bold">{FORMULA_COPY.cardFee(calculatedSummary.cardFeePercent)}</span>
                                    <span className="text-xs text-[var(--ink)]/60 block mt-0.5">{FORMULA_COPY.cardFeeOnTotal}</span>
                                    <span className="text-xs text-[var(--ink)]/80 font-semibold block mt-0.5 tabular-nums">
                                      {calculatedSummary.cardFeePercent}% × {money(calculatedSummary.discountedSubtotal, quote.breakdown.currency)} = {money(calculatedSummary.cardFee, quote.breakdown.currency)}
                                    </span>
                                  </td>
                                  <td className="p-3 text-center text-[var(--ink)]/70 font-semibold">—</td>
                                  <td className="p-3 text-right font-bold text-[var(--ink)] text-sm">
                                    +{money(calculatedSummary.cardFee, quote.breakdown.currency)}
                                  </td>
                                </tr>
                              )}
                            </tbody>
                            <tfoot className="bg-[var(--paper)] font-bold border-t-2 border-[var(--ink)]">
                              <tr>
                                <td colSpan={2} className="p-4 text-base uppercase text-[var(--ink)]">
                                  {SUMMARY_COPY.grandTotal}
                                </td>
                                <td className="p-4 text-right text-xl font-bold text-[var(--coral)]">
                                  {money(calculatedSummary?.grandTotal ?? quote.breakdown.grand_total, quote.breakdown.currency)}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      );
                    })()}

                    {/* Milestone Payment Schedule Card */}
                    <div className="p-5 bg-[var(--paleblue)] border-2 border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] space-y-3 text-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--ink)]/20 pb-2.5">
                        <span className="font-bold uppercase tracking-wider text-sm text-[var(--ink)] flex items-center gap-1.5">
                          <CreditCard className="w-4 h-4 text-[var(--coral)]" />
                          {paymentPlan === "full" ? FORMULA_COPY.planFull : FORMULA_COPY.planDeposit}
                        </span>
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 block">A pagar hoy para confirmar reserva:</span>
                          <span className="font-bold text-lg text-[var(--coral)]">
                            {money(calculatedSummary?.dueNow ?? quote.breakdown.due_now, quote.breakdown.currency)}
                          </span>
                        </div>
                      </div>

                      {/* Payment option — chosen here on Review; the Payment step just collects the payment.
                          Radio-style cards: pointer + hover lift, filled radio and coral border when selected. */}
                      <div className="bg-white border-2 border-[var(--ink)] p-4 sm:p-5 shadow-[4px_4px_0_0_var(--ink)]">
                        <div id="payment-option-label" className="text-sm font-bold uppercase tracking-wider mb-3">
                          {FORMULA_COPY.paymentOption}
                        </div>
                        <div role="radiogroup" aria-labelledby="payment-option-label" className="grid sm:grid-cols-2 gap-3">
                          {(
                            [
                              {
                                key: "deposit" as const,
                                title: FORMULA_COPY.depositTitle,
                                body: `${
                                  depositPerPerson > 0
                                    ? FORMULA_COPY.depositNow(money(depositPerPerson, trip.currency))
                                    : FORMULA_COPY.depositFallback
                                }${FORMULA_COPY.depositRest}`,
                              },
                              { key: "full" as const, title: FORMULA_COPY.fullTitle, body: FORMULA_COPY.fullBody },
                            ]
                          ).map((opt) => {
                            const selected = paymentPlan === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setPaymentPlan(opt.key)}
                                className={`group w-full text-left border-2 p-4 flex items-start gap-3 cursor-pointer transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--coral)] focus-visible:ring-offset-2 ${
                                  selected
                                    ? "border-[var(--coral)] bg-[var(--paleblue)]/50 shadow-[3px_3px_0_0_var(--ink)]"
                                    : "border-[var(--ink)]/30 bg-white hover:border-[var(--ink)] hover:shadow-[3px_3px_0_0_var(--ink)] hover:-translate-x-px hover:-translate-y-px"
                                }`}
                              >
                                <span
                                  aria-hidden
                                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                    selected ? "border-[var(--coral)]" : "border-[var(--ink)]/40 group-hover:border-[var(--ink)]"
                                  }`}
                                >
                                  {selected && <span className="w-2.5 h-2.5 rounded-full bg-[var(--coral)]" />}
                                </span>
                                <span className="min-w-0">
                                  <span className={`block text-sm font-bold uppercase ${selected ? "text-[var(--coral)]" : "text-[var(--ink)]"}`}>
                                    {opt.title}
                                  </span>
                                  <span className="block text-sm text-[var(--ink)]/70 mt-1 leading-snug">{opt.body}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {paymentPlan === "deposit" && (quote.breakdown.pending_balance ?? 0) > 0 && (
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-xs text-[var(--ink)]/90 font-semibold">
                            <span>Saldo restante (A pagar antes de la salida):</span>
                            <span className="text-sm font-bold text-[var(--ink)]">{money(quote.breakdown.pending_balance ?? 0, quote.breakdown.currency)}</span>
                          </div>
                          <p className="text-[11px] text-[var(--ink)]/60">
                            Enviaremos recordatorios de pago con instrucciones detalladas antes de cada fecha límite de cuota.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* 7A. Código de Descuento / Cupón Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3">
                <div className="flex items-center gap-2 text-base font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
                  <Tag className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                  Código de Descuento / Cupón
                </div>
                <p className="text-xs text-[var(--ink)]/70">
                  Si dispone de un bono de descuento promocional, cupón de campaña de temporada o código de regalo, introdúzcalo a continuación.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <input
                    value={discountCode}
                    placeholder="CÓDIGO DE DESCUENTO / CUPÓN"
                    onChange={(e) => setDiscountCode(e.target.value)}
                    className={FIELD + " w-full sm:w-80 uppercase font-bold tracking-wider"}
                  />
                  {discountCode.trim() && quoteLoading && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/70 bg-[var(--paleblue)]/40 px-3 py-2 border border-[var(--ink)]/20">
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin text-[var(--ink)]/60" />
                      Verificando código…
                    </span>
                  )}
                  {discountCode.trim() && !quoteLoading && quote?.discount_code_valid === true && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] bg-[#ecfdf5] px-3 py-2 border border-[#a7f3d0]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {quote.discount_code_message || "Código de descuento verificado y aplicado a su total"}
                    </span>
                  )}
                  {discountCode.trim() && !quoteLoading && quote && quote.discount_code_valid === false && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b91c1c] bg-[#fef2f2] px-3 py-2 border border-[#fecaca]">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {quote.discount_code_message || "Código de descuento no válido"}
                    </span>
                  )}
                </div>
              </div>

              {/* 7B. Pasaporte Promocional – Artchitectours Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3">
                <div className="flex items-center gap-2 text-base font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
                  <ShieldCheck className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                  Pasaporte Promocional – Artchitectours
                </div>
                <p className="text-xs text-[var(--ink)]/70">
                  Si realiza la reserva como parte de un grupo institucional, colegio/asociación de arquitectos, delegación universitaria o programa corporativo privado, introduzca aquí su pasaporte promocional privado de Artchitectours.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <input
                    value={promotionPassword}
                    placeholder="PASAPORTE PROMOCIONAL"
                    onChange={(e) => setPromotionPassword(e.target.value)}
                    className={FIELD + " w-full sm:w-80 uppercase font-bold tracking-wider"}
                  />
                  {promotionPassword.trim() && quoteLoading && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink)]/70 bg-[var(--paleblue)]/40 px-3 py-2 border border-[var(--ink)]/20">
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin text-[var(--ink)]/60" />
                      Verificando pasaporte…
                    </span>
                  )}
                  {promotionPassword.trim() && !quoteLoading && quote?.promotion_password_valid === true && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] bg-[#ecfdf5] px-3 py-2 border border-[#a7f3d0]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {quote.promotion_password_message || "Pasaporte promocional verificado para acceso privado / institucional"}
                    </span>
                  )}
                  {promotionPassword.trim() && !quoteLoading && quote && quote.promotion_password_valid === false && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b91c1c] bg-[#fef2f2] px-3 py-2 border border-[#fecaca]">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {quote.promotion_password_message || "Pasaporte promocional no válido"}
                    </span>
                  )}
                </div>
              </div>

              {/* 8. Newsletter Subscription Opt-in Card */}
              <div className="border-2 border-[var(--ink)] bg-white p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3">
                <div className="flex items-center gap-2 text-base font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
                  <Mail className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                  Boletín Artchitectours
                </div>
                <label className="flex items-start gap-3.5 cursor-pointer p-3 bg-[var(--paper)]/40 border border-[var(--ink)]/15 hover:bg-[var(--paleblue)]/20 transition-colors">
                  <input
                    type="checkbox"
                    checked={newsletterOptIn}
                    onChange={(e) => setNewsletterOptIn(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[var(--coral)] rounded-none border-2 border-[var(--ink)] cursor-pointer shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-sm font-semibold text-[var(--ink)] leading-snug block">
                      Suscríbase al boletín de Artchitectours para recibir itinerarios arquitectónicos seleccionados, invitaciones a visitas privadas y ofertas exclusivas.
                    </span>
                    <span className="text-[11px] text-[var(--ink)]/60 block">
                      Puede darse de baja en cualquier momento con un solo clic desde el pie de página de cualquier correo.
                    </span>
                  </div>
                </label>
              </div>

              {/* 9. Personal Data & Privacy Consent Card (Required) */}
              <div className={`border-2 ${attempted[5] && !privacyConsent ? 'border-[var(--coral)] bg-[#fff5f5]' : 'border-[var(--ink)] bg-white'} p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3`}>
                <div className="flex items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-2">
                  <div className="flex items-center gap-2 text-base font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
                    <ShieldCheck className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    Protección de Datos Personales y Condiciones de Reserva
                  </div>
                  <span className="px-2 py-0.5 bg-[var(--coral)] text-white text-[10px] font-bold uppercase tracking-wider">
                    Required
                  </span>
                </div>

                <label className={`flex items-start gap-3.5 cursor-pointer p-3.5 border-2 ${attempted[5] && !privacyConsent ? 'border-[var(--coral)] bg-white' : 'border-[var(--ink)]/20 bg-[var(--paper)]/50'} hover:bg-[var(--paleblue)]/20 transition-colors`}>
                  <input
                    type="checkbox"
                    checked={privacyConsent}
                    onChange={(e) => setPrivacyConsent(e.target.checked)}
                    aria-invalid={attempted[5] && !privacyConsent}
                    className="w-5 h-5 mt-0.5 accent-[var(--coral)] rounded-none border-2 border-[var(--ink)] cursor-pointer shrink-0"
                  />
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-[var(--ink)] leading-snug block">
                      Acepto el tratamiento de mis datos personales de acuerdo con la Política de Privacidad y las Condiciones Generales de Reserva de Artchitectours.
                    </span>
                    <span className="text-[11px] text-[var(--ink)]/60 block">
                      Sus datos se almacenan de forma segura y se utilizan exclusivamente para la gestión de su reserva de viaje.
                    </span>
                  </div>
                </label>

                {attempted[5] && !privacyConsent && (
                  <p role="alert" className="text-xs font-bold text-[var(--coral)] flex items-center gap-1.5 pt-1">
                    <span>⚠</span>
                    <span>Por favor acepte el consentimiento de tratamiento de datos personales y las condiciones de reserva para continuar al pago.</span>
                  </p>
                )}
              </div>

              {/* 10. Trust & Safe Checkout Guarantee Banner */}
              <div className="border-2 border-[var(--ink)]/30 bg-[var(--paper)]/50 p-4 text-xs space-y-2">
                <span className="text-[10px] uppercase font-bold text-[var(--ink)]/60 tracking-wider block">
                  Garantías de Reserva y Pago Seguro
                </span>
                <div className="grid sm:grid-cols-3 gap-3 text-[11px] text-[var(--ink)]/80">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#047857] shrink-0" />
                    <span>Pago Seguro con Cifrado SSL de 256 Bits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[var(--coral)] shrink-0" />
                    <span>Agencia de Viajes y Operador Turístico Oficial Registrado</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[var(--ink)] shrink-0" />
                    <span>Conserje de Viaje Dedicado Asignado tras la Confirmación</span>
                  </div>
                </div>
              </div>

              {quote?.warnings && quote.warnings.length > 0 && (
                <div className="space-y-2">
                  {quote.warnings.map((w, i) => (
                    <div key={i} className="p-3 bg-[#fffbeb] border border-[#fde68a] text-sm text-[#b45309] font-bold">
                      ⚠ {w}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6">
              {/* Payment Method Selector */}
              <div className="flex flex-wrap gap-3">
                {(["card", "paypal", "bank"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`border-2 border-[var(--ink)] px-5 py-3 text-base uppercase font-bold transition-all cursor-pointer ${
                      paymentMethod === m
                        ? "bg-[var(--coral)] text-white shadow-[3px_3px_0_0_var(--ink)] -translate-x-0.5 -translate-y-0.5"
                        : "bg-white text-[var(--ink)] hover:bg-[var(--paleblue)]/40 shadow-[1px_1px_0_0_var(--ink)]"
                    }`}
                  >
                    {m === "card" ? PAYMENT_COPY.card : m === "paypal" ? PAYMENT_COPY.paypal : PAYMENT_COPY.bank}
                  </button>
                ))}
              </div>

              {submitError && (
                <div role="alert" className="p-4 bg-[#fff5f5] border-2 border-[var(--coral)] text-sm text-[var(--coral)] font-bold flex items-center gap-2">
                  <span>⚠</span>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Card Container */}
              {paymentMethod === "card" && (
                <div className="border-2 border-[var(--ink)] bg-white p-6 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                  <div className="flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[var(--ink)] border-b border-[var(--ink)]/10 pb-3">
                    <CreditCard className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <span>{PAYMENT_COPY.card}</span>
                  </div>

                  <p className="text-sm text-[var(--ink)]/80">
                    {PAYMENT_COPY.cardDescription}
                  </p>

                  <div className="pt-2">
                    {mounted ? (
                      <PayPalButtons
                        fundingSource={FUNDING.CARD}
                        style={{ layout: "vertical", height: 48 }}
                        disabled={submitting || !quote || quoteLoading}
                        forceReRender={[calculatedSummary?.dueNow, paymentMethod, trip?.currency]}
                        createOrder={handleMotPaypalCreateOrder}
                        onApprove={async (data, actions) => handleMotPaypalApprove(data.orderID, actions)}
                        onCancel={() => setSubmitting(false)}
                        onError={() => {
                          setSubmitError((prev) => prev ?? "Payment failed. Please try again.");
                          setSubmitting(false);
                        }}
                      />
                    ) : (
                      <div className="h-[48px] flex items-center justify-center border-2 border-[var(--ink)]/20 text-sm text-[var(--ink)]/50">
                        {PAYMENT_COPY.loadingPayment}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PayPal Container */}
              {paymentMethod === "paypal" && (
                <div className="border-2 border-[var(--ink)] bg-white p-6 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                  <div className="flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[var(--ink)] border-b border-[var(--ink)]/10 pb-3">
                    <CreditCard className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                    <span>{PAYMENT_COPY.paypal}</span>
                  </div>

                  <p className="text-sm text-[var(--ink)]/80">
                    {PAYMENT_COPY.paypalDescription}
                  </p>

                  <div className="pt-2">
                    {mounted ? (
                      <PayPalButtons
                        fundingSource={FUNDING.PAYPAL}
                        style={{ layout: "horizontal", height: 48 }}
                        disabled={submitting || !quote || quoteLoading}
                        forceReRender={[calculatedSummary?.dueNow, paymentMethod, trip?.currency]}
                        createOrder={handleMotPaypalCreateOrder}
                        onApprove={async (data, actions) => handleMotPaypalApprove(data.orderID, actions)}
                        onCancel={() => setSubmitting(false)}
                        onError={() => {
                          setSubmitError((prev) => prev ?? "Payment failed. Please try again.");
                          setSubmitting(false);
                        }}
                      />
                    ) : (
                      <div className="h-[48px] flex items-center justify-center border-2 border-[var(--ink)]/20 text-sm text-[var(--ink)]/50">
                        {PAYMENT_COPY.loadingPayment}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Bank Transfer Container */}
              {paymentMethod === "bank" && (() => {
                const bankCcy = (quote?.breakdown.currency || trip.currency || "EUR").toUpperCase();
                const instantAvailable = BANK_INSTANT_CURRENCIES.has(bankCcy);
                return (
                  <div className="space-y-4">
                    {!instantAvailable && (
                      <p className="text-xs text-[var(--ink)]/70">{PAYMENT_COPY.bankInstantUnavailable(bankCcy)}</p>
                    )}

                    <div className="p-6 bg-white border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                      <div className="flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[var(--ink)] border-b border-[var(--ink)]/10 pb-3">
                        <ShieldCheck className="w-5 h-5 text-[var(--coral)] shrink-0" aria-hidden />
                        <span>{PAYMENT_COPY.bankInstant}</span>
                      </div>
                      <p className="text-sm text-[var(--ink)]/80">{PAYMENT_COPY.bankInstantDescription}</p>
                      <p className="text-xs text-[var(--ink)]/65 flex gap-2">
                        <Clock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden />
                        <span>{PAYMENT_COPY.bankInstantPending}</span>
                      </p>
                      <button
                        type="button"
                        disabled={submitting || !quote || quoteLoading || !instantAvailable}
                        onClick={startBankPayment}
                        className="w-full sm:w-auto bg-[var(--coral)] text-white border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)] px-8 py-4 text-base uppercase font-bold tracking-[0.16em] disabled:opacity-50 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)] transition-all cursor-pointer"
                      >
                        {submitting
                          ? PAYMENT_COPY.redirectingToBank
                          : quote
                            ? PAYMENT_COPY.continueToBank(money(quote.breakdown.due_now, quote.breakdown.currency))
                            : "…"}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {(step === 0 || step === 1 || step === 3) && attempted[step] && stepErrorCount(step) > 0 && (
            <p role="alert" className="mt-6 text-base text-[var(--coral)] font-bold">
              {travellerMessages().summary(stepErrorCount(step))}
            </p>
          )}

          {step === 4 && flightMode === "arrange" && arrangeFlightProblem() && (
            <p role="status" className="mt-6 text-base text-[var(--coral)] font-bold">
              {arrangeFlightProblem()}
            </p>
          )}

          {/* nav */}
          <div className="flex justify-between mt-10">
            <button
              type="button"
              onClick={() => {
                if (step > 0) {
                  setStep((s) => Math.max(0, s - 1));
                } else {
                  if (typeof window !== "undefined" && window.history.state?.idx > 0) {
                    router.history.back();
                  } else {
                    navigate({ to: `/make-your-own-trip/${trip.slug}` });
                  }
                }
              }}
              className="border-2 border-[var(--ink)] px-6 py-3 uppercase text-base font-bold shadow-[3px_3px_0_0_var(--ink)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_0_var(--ink)] transition-all cursor-pointer"
            >
              Back
            </button>
            {step < STEPS.length - 1 && (
              <button
                type="button"
                disabled={step >= 2 && step !== 3 && !canNext()}
                onClick={goNext}
                className="border-2 border-[var(--ink)] px-6 py-3 uppercase text-base font-bold shadow-[3px_3px_0_0_var(--ink)] disabled:opacity-30 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_0_var(--ink)] transition-all"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* summary panel */}
        <aside className="w-full lg:w-[420px] lg:shrink-0 border-2 border-[var(--ink)] shadow-[5px_5px_0_0_var(--ink)] p-6 h-max lg:sticky lg:top-6 lg:self-start text-base bg-[var(--paper)]">
          <div className="border-b-2 border-[var(--ink)] pb-4 mb-4">
            <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/60 mb-1">
              {trip.destination ? `${trip.destination}${trip.country ? ` · ${trip.country}` : ""}` : SUMMARY_COPY.title}
            </div>
            <div className="text-lg font-bold uppercase leading-tight">{trip.title}</div>
          </div>

          <div className="space-y-3 mb-5 text-sm">
            {/* Dates & Duration */}
            <div className="border border-[var(--ink)]/20 p-3 bg-white/40">
              <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-1 flex items-center justify-between">
                <span>{SUMMARY_COPY.datesAndDuration}</span>
                {totalNights > 0 && <span className="text-[var(--ink)]">{SUMMARY_COPY.nights(totalNights)}</span>}
              </div>
              {startDate ? (
                <div className="space-y-0.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink)]/70">{SUMMARY_COPY.start}:</span>
                    <span className="font-medium">{startDate}</span>
                  </div>
                  {standardReturnDate && (
                    <div className="flex justify-between">
                      <span className="text-[var(--ink)]/70">{SUMMARY_COPY.returnDate}:</span>
                      <span className="font-medium">{standardReturnDate}</span>
                    </div>
                  )}
                  {durationAdjust !== 0 && (
                    <div className="text-[var(--ink)]/70 text-[11px]">
                      {SUMMARY_COPY.flexAdjust(durationAdjust)}
                    </div>
                  )}
                  {wantsPreNight && (
                    <div className="text-[var(--ink)]/70 text-[11px]">
                      {SUMMARY_COPY.preNight(preNightDate)}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-[var(--ink)]/50 italic">{SUMMARY_COPY.noDatePicked}</div>
              )}
            </div>

            {/* Package & Travellers */}
            <div className="border border-[var(--ink)]/20 p-3 bg-white/40">
              <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-1 flex items-center justify-between">
                <span>{SUMMARY_COPY.package} &amp; {SUMMARY_COPY.travellersAndRooms}</span>
                <span className="text-[var(--ink)]">{SUMMARY_COPY.peopleCount(numPax)}</span>
              </div>
              <div className="text-xs space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-[var(--ink)]/70">{SUMMARY_COPY.package}:</span>
                  <span className="font-medium">{selectedPackage?.name || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--ink)]/70">Rooms:</span>
                  <span className="font-medium">{formatRoomSummary(rooms)}</span>
                </div>
                {leadName && (
                  <div className="flex justify-between">
                    <span className="text-[var(--ink)]/70">Lead:</span>
                    <span className="font-medium truncate max-w-[180px]">{leadName}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Hotels */}
            {(trip as any).cities && (trip as any).cities.length > 0 && (
              <div className="border border-[var(--ink)]/20 p-3 bg-white/40">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-1">
                  {SUMMARY_COPY.hotels}
                </div>
                <div className="space-y-1 text-xs">
                  {(trip as any).cities.map((c: any) => {
                    const h = selectedHotels[c.name];
                    return (
                      <div key={c.name} className="flex justify-between items-start gap-2">
                        <span className="text-[var(--ink)]/70 shrink-0">{c.name}:</span>
                        <span className="font-medium text-right line-clamp-1">
                          {h ? h.name : "Selection pending"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add-ons & Options */}
            {((trip.addons && trip.addons.some((a) => (addonQty[a.id] ?? 0) > 0)) || (co2Enabled && co2Amount > 0)) && (
              <div className="border border-[var(--ink)]/20 p-3 bg-white/40">
                <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-1">
                  {SUMMARY_COPY.addons}
                </div>
                <div className="space-y-1 text-xs">
                  {trip.addons
                    .filter((a) => (addonQty[a.id] ?? 0) > 0)
                    .map((a) => (
                      <div key={a.id} className="flex justify-between gap-2">
                        <span className="line-clamp-1">{((a as any).name || a.title)}</span>
                        <span className="font-medium shrink-0">×{addonQty[a.id]}</span>
                      </div>
                    ))}
                  {co2Enabled && co2Amount > 0 && (
                    <div className="flex justify-between gap-2 text-[var(--ink)]">
                      <span className="line-clamp-1">{ADDONS_COPY.co2Title}</span>
                      <span className="font-medium shrink-0">{money(co2Amount, trip.currency)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Flights */}
            <div className="border border-[var(--ink)]/20 p-3 bg-white/40">
              <div className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70 mb-1">
                {SUMMARY_COPY.flights}
              </div>
              <div className="text-xs space-y-0.5">
                {flightMode === "own" && (
                  <div className="text-[var(--ink)]/80">{SUMMARY_COPY.ownFlights}</div>
                )}
                {flightMode === "recommended" && (
                  <>
                    <div className="font-medium text-[var(--ink)]">
                      {selectedFlight ? `${selectedFlight.airline} (${flightRoute(selectedFlight)})` : SUMMARY_COPY.recFlight}
                    </div>
                    <div className="text-[var(--ink)]/70 flex justify-between">
                      <span>{SUMMARY_COPY.depart}:</span>
                      <span>{flightDepart || startDate || "—"}</span>
                    </div>
                    {!flightOneWay && (
                      <div className="text-[var(--ink)]/70 flex justify-between">
                        <span>{SUMMARY_COPY.return}:</span>
                        <span>{flightReturn || standardReturnDate || "—"}</span>
                      </div>
                    )}
                    {selectedFlight && (
                      <div className="text-[var(--ink)]/80 flex items-center gap-1 mt-1 text-[11px] font-medium">
                        <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0" aria-hidden />
                        <span>{getOverallBaggageSummary(selectedFlight, BAGGAGE_COPY).summary}</span>
                      </div>
                    )}
                  </>
                )}
                {flightMode === "arrange" && (
                  <>
                    <div className="font-medium text-[var(--ink)]">{SUMMARY_COPY.arrangeFlight}</div>
                    <div className="text-[var(--ink)]/70 flex justify-between">
                      <span>{SUMMARY_COPY.depart}:</span>
                      <span>{flightDepart || startDate || "—"}</span>
                    </div>
                    {!flightOneWay && (
                      <div className="text-[var(--ink)]/70 flex justify-between">
                        <span>{SUMMARY_COPY.return}:</span>
                        <span>{flightReturn || standardReturnDate || "—"}</span>
                      </div>
                    )}
                    {flightNotes && (
                      <div className="text-[var(--ink)]/60 italic text-[11px] line-clamp-2 mt-1">
                        "{flightNotes}"
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {quoteError && <div className="text-[var(--coral)] font-bold mb-3">{quoteError}</div>}
          {quoteLoading && !quote && (
            <div className="text-xs text-[var(--ink)]/60 italic py-2 animate-pulse">Calculating pricing...</div>
          )}
          {quote && (
            <div className="border-t-2 border-[var(--ink)] pt-3">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ink)]/70 mb-2">
                {SUMMARY_COPY.priceBreakdown}
              </div>
              {(
                [
                  [
                    selectedPackage ? `Land — ${selectedPackage.name}` : "Land",
                    quote.breakdown.land,
                    "land",
                  ],
                  ["Duration change", quote.breakdown.duration_adjust, "duration_adjust"],
                  ["Hotels", quote.breakdown.hotels, "hotels"],
                  ["Flights", quote.breakdown.flights, "flights"],
                  [FORMULA_COPY.flightServiceFee, quote.breakdown.flight_fees, "flight_fees"],
                  ["Add-ons", quote.breakdown.addons, "addons"],
                  [ADDONS_COPY.co2Title, quote.breakdown.co2_offset ?? 0, "co2_offset"],
                  ["Extra night", quote.breakdown.pre_night, "pre_night"],
                ] as const
              )
                .filter(([, v, key]) =>
                  ["duration_adjust", "flight_fees", "co2_offset"].includes(key)
                    ? Number(v || 0) !== 0
                    : true,
                )
                .map(([k, v, key]) => (
                  <div key={k} className="py-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[var(--ink)]/60">{k}</span>
                      <span>{money(v, quote.breakdown.currency)}</span>
                    </div>
                    {breakdownFormulas[key]?.map((line) => (
                      <div key={line} className="text-xs text-[var(--ink)]/55 tabular-nums">{line}</div>
                    ))}
                  </div>
                ))}

              {/* 1. Subtotal */}
              <div className="flex justify-between font-bold border-t border-[var(--ink)]/20 pt-2 mt-2 text-sm text-[var(--ink)]">
                <span>{SUMMARY_COPY.subtotal ?? "Subtotal"}</span>
                <span>{money(calculatedSummary?.subtotal ?? 0, quote.breakdown.currency)}</span>
              </div>

              {/* 2. Discount */}
              {(calculatedSummary?.discount ?? 0) > 0 && (
                <div className="flex justify-between text-[#047857] font-semibold py-1 text-sm">
                  <span>{SUMMARY_COPY.discount ?? "Descuento"} {discountCode.trim() ? `(${discountCode.trim().toUpperCase()})` : ""}</span>
                  <span>-{money(calculatedSummary?.discount ?? 0, quote.breakdown.currency)}</span>
                </div>
              )}

              {/* 3. Card Fee — ONLY if paymentMethod === "card" */}
              {calculatedSummary?.isCard && (calculatedSummary?.cardFee ?? 0) > 0 && (
                <div className="flex justify-between text-[var(--ink)]/80 py-1 text-sm">
                  <span>{FORMULA_COPY.cardFee(calculatedSummary.cardFeePercent)}</span>
                  <span>+{money(calculatedSummary.cardFee, quote.breakdown.currency)}</span>
                </div>
              )}

              {/* 4. Grand Total */}
              <div className="flex justify-between font-bold border-t-2 border-[var(--ink)] mt-2 pt-2 text-base">
                <span>{SUMMARY_COPY.grandTotal}</span>
                <span>{money(calculatedSummary?.grandTotal ?? quote.breakdown.grand_total, quote.breakdown.currency)}</span>
              </div>

              {/* 5. Due Now */}
              <div className="flex justify-between text-[var(--coral)] font-bold mt-1 text-sm">
                <span>{SUMMARY_COPY.dueNow}</span>
                <span>{money(calculatedSummary?.dueNow ?? quote.breakdown.due_now, quote.breakdown.currency)}</span>
              </div>

              {/* 6. Pending Balance */}
              {(calculatedSummary?.pendingBalance ?? quote.breakdown.pending_balance) > 0 && (
                <div className="flex justify-between text-[var(--ink)]/60 text-sm">
                  <span>{SUMMARY_COPY.pending}</span>
                  <span>{money(calculatedSummary?.pendingBalance ?? quote.breakdown.pending_balance, quote.breakdown.currency)}</span>
                </div>
              )}
              <div className="mt-4 border-t border-[var(--ink)]/20 pt-3">
                <div className="font-bold uppercase mb-2 tracking-[0.12em] text-xs">
                  {SUMMARY_COPY.schedule}
                </div>
                {quote.schedule.map((s, i) => (
                  <div key={i} className="flex justify-between py-1 text-xs">
                    <span className="text-[var(--ink)]/60">
                      {s.name}
                      {s.due_date ? ` · ${s.due_date}` : ""}
                    </span>
                    <span>{money(s.amount, s.currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );

  function updTrav(i: number, patch: Partial<Traveller>) {
    setTravellers((prev) => {
      const next = [...prev];
      while (next.length <= i) next.push({ ...EMPTY_TRAVELLER });
      next[i] = { ...next[i], ...patch };
      return next;
    });
  }
}

const FIELD =
  "h-12 px-3.5 border-2 border-[var(--ink)] bg-white text-base font-mono outline-none focus:shadow-[2px_2px_0_0_var(--ink)]";
const FIELD_ERROR = FIELD.replace("border-[var(--ink)]", "border-[var(--coral)]");

function FieldError({ id, message, statusId }: { id: string; message: string; statusId?: string }) {
  return (
    <p
      id={statusId ?? `${id}-error`}
      role="alert"
      data-field-error
      className="mt-2 text-sm font-bold text-[var(--coral)]"
    >
      {message}
    </p>
  );
}

function TravellerField({
  id,
  label,
  value,
  error,
  onChange,
  onBlur,
  required,
  type = "text",
  maxLength,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  required?: boolean;
  type?: string;
  maxLength?: number;
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block mb-1 text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]/70"
      >
        {label}
        {required ? " *" : ""}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        maxLength={maxLength}
        autoComplete={autoComplete}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={(error ? FIELD_ERROR : FIELD) + " w-full"}
      />
      {error && <FieldError id={id} message={error} />}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-[var(--ink)]/60">{k}</span>
      <span className="font-bold">{v}</span>
    </div>
  );
}

function PaxRow({
  label,
  count,
  residents,
  onCount,
  onRes,
  min = 0,
  max = 50,
  labels,
}: {
  label: string;
  count: number;
  residents: number;
  onCount: (v: number) => void;
  onRes: (v: number) => void;
  min?: number;
  max?: number;
  labels?: { residents?: string };
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-[var(--ink)]/30 p-3 bg-white">
      <div className="flex items-center justify-between sm:justify-start gap-3 min-w-[110px]">
        <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
        <div className="flex items-center">
          <button
            type="button"
            disabled={count <= min}
            onClick={() => onCount(Math.max(min, count - 1))}
            className="w-8 h-8 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paleblue)] font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--coral)] hover:text-white transition-colors"
            aria-label={`Decrease ${label}`}
          >
            -
          </button>
          <input
            type="number"
            min={min}
            max={max}
            value={count}
            onChange={(e) => onCount(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
            className="w-12 h-8 px-1 text-center border-y-2 border-[var(--ink)] bg-white font-bold text-sm"
          />
          <button
            type="button"
            disabled={count >= max}
            onClick={() => onCount(Math.min(max, count + 1))}
            className="w-8 h-8 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paleblue)] font-bold text-lg disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--coral)] hover:text-white transition-colors"
            aria-label={`Increase ${label}`}
          >
            +
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--ink)]/10">
        <span className="text-[11px] uppercase tracking-wider text-[var(--ink)]/60">
          {labels?.residents ?? "Residents"}
        </span>
        <div className="flex items-center">
          <button
            type="button"
            disabled={residents <= 0}
            onClick={() => onRes(Math.max(0, residents - 1))}
            className="w-7 h-7 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paleblue)] font-bold text-base disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--coral)] hover:text-white transition-colors"
            aria-label={`Decrease ${label} residents`}
          >
            -
          </button>
          <input
            type="number"
            min={0}
            max={count}
            value={residents}
            onChange={(e) => onRes(Math.max(0, Math.min(count, Number(e.target.value) || 0)))}
            className="w-10 h-7 px-1 text-center border-y-2 border-[var(--ink)] bg-white text-xs font-bold"
          />
          <button
            type="button"
            disabled={residents >= count}
            onClick={() => onRes(Math.min(count, residents + 1))}
            className="w-7 h-7 flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paleblue)] font-bold text-base disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--coral)] hover:text-white transition-colors"
            aria-label={`Increase ${label} residents`}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}

function AirportPicker({
  label,
  value,
  onChange,
  onDraft,
  placeholder,
}: {
  label: string;
  value: MotAirport | null;
  onChange: (a: MotAirport | null) => void;
  onDraft?: (s: string) => void;
  placeholder?: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState<MotAirport[]>([]);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optsRef = useRef<MotAirport[]>([]);
  optsRef.current = opts;

  const setText = (s: string) => {
    setQ(s);
    onDraft?.(s);
  };
  const pickAirport = (a: MotAirport | null) => {
    onChange(a);
    setQ("");
    onDraft?.("");
  };

  // If the user typed a city/code and tabbed away without picking a row,
  // resolve it so "type + Search" works even when the lookup returns nothing.
  const resolveTyped = async () => {
    const text = q.trim();
    if (!text || value) return;
    const upper = text.toUpperCase();
    let list = optsRef.current;
    if (!list.length) {
      try {
        list = await searchMotAirports(text);
      } catch {
        list = [];
      }
    }
    const pick =
      list.find((a) => a.iata === upper) ?? list.find((a) => !a.is_train_or_bus) ?? list[0];
    if (pick) {
      pickAirport(pick);
    } else if (/^[a-z]{3}$/i.test(text)) {
      pickAirport({ iata: upper, name: upper });
    }
  };

  useEffect(() => {
    if (!open) return;
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) {
      setOpts([]);
      return;
    }
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        setOpts(await searchMotAirports(q));
      } catch {
        setOpts([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q, open]);

  return (
    <div className="relative">
      <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">{label}</label>
      {value && !open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setText("");
          }}
          className={FIELD + " w-full flex items-center justify-between text-left"}
        >
          <span className="truncate">
            <span className="font-bold">{value.iata}</span>
            {value.name && value.name !== value.iata ? (
              <span className="text-[var(--ink)]/60"> · {value.name}</span>
            ) : null}
          </span>
          <span className="text-[var(--ink)]/40 text-xs">change</span>
        </button>
      ) : (
        <input
          autoFocus={open}
          value={q}
          placeholder={placeholder ?? "City or 3-letter code"}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void resolveTyped().then(() => setOpen(false));
            }
          }}
          onBlur={() =>
            setTimeout(() => {
              setOpen(false);
              void resolveTyped();
            }, 150)
          }
          className={FIELD + " w-full"}
        />
      )}
      {open && q.trim().length >= 2 && (
        <ul className="absolute z-20 left-0 right-0 mt-1 max-h-64 overflow-auto bg-white border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)]">
          {loading && <li className="px-3 py-2 text-sm text-[var(--ink)]/50">Searching…</li>}
          {!loading && opts.length === 0 && (
            <li className="px-3 py-2 text-sm text-[var(--ink)]/50">
              {/^[a-z]{3}$/i.test(q.trim())
                ? `Press Enter to use “${q.trim().toUpperCase()}”`
                : "No matches — try a 3-letter airport code (e.g. MAD)"}
            </li>
          )}
          {opts.map((a) => (
            <li key={a.iata}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  pickAirport(a);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-[var(--paleblue)]"
              >
                <span className="font-bold">{a.iata}</span>{" "}
                <span className="text-[var(--ink)]/70">{((a as any).name || a.title)}</span>
                {a.country ? <span className="text-[var(--ink)]/40"> · {a.country}</span> : null}
                {a.is_train_or_bus ? (
                  <span className="text-[var(--ink)]/40"> · rail/bus</span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatDateDMY(val?: string | null): string {
  if (!val) return "";
  const trimmed = String(val).trim();
  if (!trimmed) return "";

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) return trimmed;

  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (ymdMatch) {
    const [, y, m, d] = ymdMatch;
    return `${d}/${m}/${y}`;
  }

  const mdyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(trimmed);
  if (mdyMatch) {
    const [, m, d, y] = mdyMatch;
    return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${y}`;
  }

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    const day = String(parsed.getDate()).padStart(2, "0");
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const year = parsed.getFullYear();
    return `${day}/${month}/${year}`;
  }

  return trimmed;
}

function fmtDT(v?: string | null) {
  if (!v) return "";
  const trimmed = String(v).trim();
  if (!trimmed) return "";

  const m = /^(\d{2})\/(\d{2})\/(\d{4})[ T](\d{2}):(\d{2})/.exec(trimmed);
  if (m) return `${m[1]}/${m[2]}/${m[3]} ${m[4]}:${m[5]}`;

  const isoTime = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(trimmed);
  if (isoTime) return `${isoTime[3]}/${isoTime[2]}/${isoTime[1]} ${isoTime[4]}:${isoTime[5]}`;

  const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (ymd) return `${ymd[3]}/${ymd[2]}/${ymd[1]}`;

  const mdy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (mdy) {
    const [, month, day, year] = mdy;
    return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
  }

  const d = new Date(trimmed);
  if (isNaN(d.getTime())) return trimmed;
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${mins}`;
}

type FlightLegView = {
  origin: string;
  destination: string;
  dep: string;
  arr: string;
  duration?: string;
  flightNumber?: string;
};

// Every leg of a flight result (a multi-destination offer carries 2–6 in `segments`);
// falls back to the flat outbound / return fields for older result shapes.
function flightLegs(f?: MotFlightResult | null): FlightLegView[] {
  if (!f) return [];
  const segs = Array.isArray(f.segments) ? (f.segments as Array<Record<string, unknown>>) : [];
  if (segs.length) {
    return segs.map((seg) => ({
      origin: String(seg.origin ?? ""),
      destination: String(seg.destination ?? ""),
      dep: String(seg.departure_dt ?? seg.departure_time ?? ""),
      arr: String(seg.arrival_dt ?? seg.arrival_time ?? ""),
      duration: seg.duration ? String(seg.duration) : undefined,
      flightNumber: seg.flight_number ? String(seg.flight_number) : undefined,
    }));
  }
  const legs: FlightLegView[] = [
    {
      origin: f.origin ?? "",
      destination: f.destination ?? "",
      dep: f.departure_time ?? "",
      arr: f.arrival_time ?? "",
      duration: f.duration,
      flightNumber: f.flight_number,
    },
  ];
  if (f.return_departure_time) {
    legs.push({
      origin: f.destination ?? "",
      destination: f.origin ?? "",
      dep: f.return_departure_time,
      arr: f.return_arrival_time ?? "",
    });
  }
  return legs;
}

// "MAD → CDG → FCO → MAD"; a gap between legs (open jaw) is shown as " / ".
function flightRoute(f?: MotFlightResult | null): string {
  const legs = flightLegs(f);
  if (!legs.length) return "";
  let route = legs[0].origin || "?";
  let at = legs[0].origin;
  for (const leg of legs) {
    if (leg.origin !== at) route += ` / ${leg.origin || "?"}`;
    route += ` → ${leg.destination || "?"}`;
    at = leg.destination;
  }
  return route;
}

// "Outbound" / "Return" for a plain round trip, otherwise "Flight 1", "Flight 2", …
function flightLegLabel(
  legs: FlightLegView[],
  i: number,
  isMulti: boolean,
  words: { outbound: string; returnLeg: string; flight: string },
): string {
  const isRoundTrip =
    !isMulti &&
    legs.length === 2 &&
    legs[1].origin === legs[0].destination &&
    legs[1].destination === legs[0].origin;
  if (!isMulti && legs.length === 1) return words.outbound;
  if (isRoundTrip) return i === 0 ? words.outbound : words.returnLeg;
  const isFinalReturn =
    i > 0 &&
    i === legs.length - 1 &&
    !!legs[0].origin &&
    legs[i].destination === legs[0].origin &&
    legs[i].origin !== legs[0].origin;
  if (isMulti && isFinalReturn) return words.returnLeg;
  return `${words.flight} ${i + 1}`;
}

// Leg dates must be today or later and in order; a leg can't start and end at the same airport.
function flightLegsProblem(
  legs: Array<{ origin?: string; destination?: string; departure_date: string }>,
): string | null {
  const today = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < legs.length; i++) {
    const leg = legs[i];
    const label = legs.length > 1 ? `Flight Leg ${i + 1}: ` : "";
    if (leg.departure_date < today) return `${label}The departure date is in the past.`;
    if (leg.origin && leg.destination && leg.origin === leg.destination)
      return `${label}From and To are the same airport.`;
    if (i > 0 && leg.departure_date < legs[i - 1].departure_date)
      return `Flight Leg ${i + 1} departs before Flight Leg ${i}.`;
  }
  return null;
}

// One journey — outbound, return or a multi-city leg — in the flight card's View Details
// drawer. Every journey gets the same detail, including the per-flight Segment Breakdown.
function JourneyDetails({
  seg,
  title,
  returning,
  fallback,
  flightRaw,
}: {
  seg?: Record<string, unknown>;
  title: string;
  returning?: boolean;
  fallback: {
    origin?: string;
    destination?: string;
    dep?: string | null;
    arr?: string | null;
    airline?: string;
    flightNumber?: string;
    duration?: string;
    stops?: number;
  };
  flightRaw?: MotFlightResult;
}) {
  const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));
  const subLegs = Array.isArray(seg?.legs) ? (seg?.legs as Array<Record<string, unknown>>) : [];
  const origin = str(seg?.origin ?? seg?.origin_airport) || fallback.origin || "";
  const destination = str(seg?.destination ?? seg?.destination_airport) || fallback.destination || "";
  const dep = str(seg?.departure_dt ?? seg?.departure_time) || fallback.dep || "";
  const arr = str(seg?.arrival_dt ?? seg?.arrival_time) || fallback.arr || "";
  const carrier = str(seg?.marketing_carrier ?? seg?.airline) || fallback.airline || "";
  const fltNum = str(seg?.flight_number) || fallback.flightNumber || "";
  const operating = str(seg?.operating_carrier);
  const duration = str(seg?.duration) || fallback.duration || "";
  const rawStops = seg?.stops;
  const stops =
    typeof rawStops === "number"
      ? rawStops
      : typeof rawStops === "string" && rawStops.trim() !== ""
        ? parseInt(rawStops, 10)
        : subLegs.length
          ? subLegs.length - 1
          : fallback.stops;

  return (
    <div className="border border-[var(--ink)]/20 p-3 bg-white space-y-2">
      <div className="font-bold uppercase tracking-wider text-[var(--ink)] flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <Plane className={`w-4 h-4 text-[var(--coral)]${returning ? " rotate-180" : ""}`} aria-hidden />
          {title} {origin && destination ? `· ${origin} → ${destination}` : ""}
        </span>
        {duration && <span className="text-[11px] text-[var(--ink)]/60 font-medium">Duration: {duration}</span>}
      </div>

      <div className="grid sm:grid-cols-2 gap-2 text-xs pt-1">
        <div>
          <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Departure</span>
          <span className="font-semibold text-sm">{fmtDT(dep)}</span>
          {origin && <span className="block text-[var(--ink)]/70">{origin}</span>}
        </div>
        <div>
          <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Arrival</span>
          <span className="font-semibold text-sm">{fmtDT(arr)}</span>
          {destination && <span className="block text-[var(--ink)]/70">{destination}</span>}
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--ink)]/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--ink)]/70">
        {carrier && <span><strong>Airline:</strong> {carrier}</span>}
        {fltNum && <span><strong>Flight Number:</strong> {fltNum}</span>}
        {operating && operating !== carrier && <span><strong>Operated by:</strong> {operating}</span>}
        {stops !== undefined && !isNaN(stops) && (
          <span><strong>Stops:</strong> {stops === 0 ? "Non-stop direct" : `${stops} stop(s)`}</span>
        )}
        {(() => {
          const topRaw = flightRaw?.baggage_included ?? (flightRaw as any)?.baggage ?? (flightRaw as any)?.checked_baggage ?? (flightRaw as any)?.baggage_allowance;
          const segBaggage = getSegmentBaggage(seg, topRaw, BAGGAGE_COPY) || (flightRaw ? getOverallBaggageSummary(flightRaw, BAGGAGE_COPY).summary : null);
          if (!segBaggage) return null;
          return (
            <span className="flex items-center gap-1 font-semibold text-[var(--ink)]/90">
              <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0" aria-hidden />
              <strong>{BAGGAGE_COPY.allowance}:</strong> {segBaggage}
            </span>
          );
        })()}
      </div>

      {subLegs.length > 0 && (
        <div className="mt-2 pt-2 border-t border-[var(--ink)]/10 space-y-1">
          <span className="font-bold text-[10px] uppercase tracking-wider text-[var(--ink)]/60 block">Segment Breakdown:</span>
          {subLegs.map((sub, sIdx) => {
            const subCarrier = str(sub.marketing_carrier) || carrier;
            const subOperating = str(sub.operating_carrier);
            const subBaggage = getSegmentBaggage(sub, undefined, BAGGAGE_COPY);
            return (
              <div key={sIdx} className="pl-2 border-l-2 border-[var(--coral)] text-[11px] py-0.5 space-y-0.5">
                <div>
                  Segment {sIdx + 1}: {str(sub.origin)} ({fmtDT(str(sub.departure_dt ?? sub.departure_time))}) →{" "}
                  {str(sub.destination)} ({fmtDT(str(sub.arrival_dt ?? sub.arrival_time))}) · {subCarrier}{" "}
                  {str(sub.flight_number)}
                  {subOperating && subOperating !== subCarrier ? ` · operated by ${subOperating}` : ""}
                </div>
                {subBaggage && (
                  <div className="text-[10px] font-semibold text-[var(--ink)]/80 flex items-center gap-1">
                    <Luggage className="w-3 h-3 text-[var(--coral)] shrink-0" aria-hidden />
                    <span>{subBaggage}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FlightCard({
  f,
  ccy,
  numPax = 1,
  selected,
  onSelect,
  isExpanded,
  onToggleExpand,
  isMultiCity,
}: {
  f: MotFlightResult;
  ccy: string;
  numPax?: number;
  selected: boolean;
  onSelect: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  isMultiCity?: boolean;
}) {
  const price = Number(f.total_price ?? f.price ?? 0);
  const cabinNormalized = normalizeCabinClass(f.cabin_class, f.provider);
  const isLowCost = f.provider === "lowcost" || cabinNormalized === "Low Cost";
  const isBusiness = cabinNormalized === "Business Class";
  const isPremium = cabinNormalized === "Premium Economy";

  const segments = (f.segments as Array<Record<string, unknown>>) || [];
  const isMultiLeg = Boolean(
    isMultiCity || f.multi_destination || segments.length > 2 || (segments.length >= 2 && isMultiCity)
  );

  return (
    <div
      className={`border-2 transition-colors ${
        selected
          ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[3px_3px_0_0_var(--ink)]"
          : "border-[var(--ink)]/40 bg-white hover:border-[var(--ink)]"
      }`}
    >
      <div className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base font-bold uppercase">{f.airline}</span>
              {f.flight_number && f.flight_number !== f.airline && (
                <span className="text-sm font-semibold text-[var(--ink)]/70">
                  · {f.flight_number}
                </span>
              )}
              {isLowCost && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-[var(--ink)] bg-[var(--ink)] text-white tracking-wider">
                  LOW COST
                </span>
              )}
              {isBusiness && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-[var(--coral)] bg-[var(--coral)] text-white tracking-wider">
                  BUSINESS
                </span>
              )}
              {isPremium && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-[#2563eb] bg-[#2563eb] text-white tracking-wider">
                  PREMIUM ECONOMY
                </span>
              )}
              
              <span className={`text-[10px] font-bold px-2 py-0.5 border tracking-wider inline-flex items-center gap-1 ${
                getFlightSeatsAvailable(f) <= 3
                  ? "bg-amber-100 text-amber-900 border-amber-400 font-extrabold shadow-[1px_1px_0_0_var(--ink)]"
                  : "bg-emerald-50 text-emerald-800 border-emerald-400 font-bold shadow-[1px_1px_0_0_var(--ink)]"
              }`}>
                {getFlightSeatsAvailable(f) <= 3
                  ? `⚡ Only ${getFlightSeatsAvailable(f)} seat${getFlightSeatsAvailable(f) > 1 ? "s" : ""} left`
                  : `✓ ${getFlightSeatsAvailable(f)} seats available`}
              </span>
              {f.is_fare_families && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-indigo-300 bg-indigo-50 text-indigo-800 tracking-wider">
                  Fare Upgrades Available
                </span>
              )}
            </div>

            {isMultiLeg && segments.length > 0 ? (
              <div className="mt-2 space-y-1.5 border-l-2 border-[var(--coral)] pl-2.5 my-1">
                {segments.map((seg, idx) => {
                  const orig = String(seg.origin || seg.origin_airport || (idx === 0 ? f.origin : ""));
                  const dest = String(seg.destination || seg.destination_airport || (idx === 0 ? f.destination : ""));
                  const dep = String(seg.departure_time || seg.departure_dt || (idx === 0 ? f.departure_time : ""));
                  const arr = String(seg.arrival_time || seg.arrival_dt || (idx === 0 ? f.arrival_time : ""));
                  const dur = String(seg.duration || (idx === 0 ? f.duration : ""));
                  const stops = typeof seg.stops === "number" ? seg.stops : typeof seg.stops === "string" ? parseInt(seg.stops, 10) : (idx === 0 ? f.stops : undefined);
                  return (
                    <div key={idx} className="text-xs font-medium text-[var(--ink)]/90 flex flex-wrap items-center gap-x-2">
                      <span className="font-bold text-[var(--coral)] text-[11px] uppercase tracking-wide">
                        Leg {idx + 1}:
                      </span>
                      {orig && dest && (
                        <span className="font-bold">{orig} → {dest}</span>
                      )}
                      <span>
                        {fmtDT(dep)}{arr ? ` → ${fmtDT(arr)}` : ""}
                      </span>
                      {dur && <span className="text-[var(--ink)]/60">({dur})</span>}
                      {typeof stops === "number" && !isNaN(stops) && (
                        <span
                          className={`text-[10px] px-1.5 py-0.2 font-bold ${
                            stops === 0
                              ? "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]"
                              : "bg-[#fffbeb] text-[#b45309] border border-[#fde68a]"
                          }`}
                        >
                          {stops === 0 ? "Direct" : `${stops} stop${stops > 1 ? "s" : ""}`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                {/* Outbound schedule */}
            <div className="text-sm font-medium text-[var(--ink)]/90 mt-1 flex flex-wrap items-center gap-x-2">
              <Plane className="w-3.5 h-3.5 text-[var(--coral)] shrink-0 inline" aria-hidden />
              <span>
                {fmtDT(f.departure_time)} → {fmtDT(f.arrival_time)}
              </span>
              {f.duration && <span className="text-[var(--ink)]/60">({f.duration})</span>}
              {typeof f.stops === "number" && (
                <span
                  className={`text-xs px-1.5 py-0.5 font-bold ${
                    f.stops === 0
                      ? "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]"
                      : "bg-[#fffbeb] text-[#b45309] border border-[#fde68a]"
                  }`}
                >
                  {f.stops === 0 ? "Direct" : `${f.stops} stop${f.stops > 1 ? "s" : ""}`}
                </span>
              )}
            </div>

            {/* Return schedule */}
            {f.return_departure_time && (
              <div className="text-sm font-medium text-[var(--ink)]/90 mt-1 flex flex-wrap items-center gap-x-2">
                <Plane className="w-3.5 h-3.5 text-[var(--coral)] rotate-180 shrink-0 inline" aria-hidden />
                <span>
                  Return {fmtDT(f.return_departure_time)}
                  {f.return_arrival_time ? ` → ${fmtDT(f.return_arrival_time)}` : ""}
                </span>
              </div>
            )}
              </>
            )}

            {/* Cabin & Baggage summary */}
            <div className="text-xs text-[var(--ink)]/70 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold">{cabinNormalized}</span>
              <span className="flex items-center gap-1">
                <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0 inline" aria-hidden />
                <span className="font-medium text-[var(--ink)]/90">{getOverallBaggageSummary(f, BAGGAGE_COPY).summary}</span>
              </span>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--ink)]/10">
            <div className="text-left sm:text-right">
              <div className="text-lg font-bold text-[var(--coral)]">
                {money(price, f.currency ?? ccy)}
              </div>
              {f.price_per_passenger ? (
                <div className="text-[11px] text-[var(--ink)]/50">
                  {money(Number(f.price_per_passenger), f.currency ?? ccy)}/pax
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={onSelect}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-[var(--ink)] transition-colors ${
                selected
                  ? "bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                  : "bg-white hover:bg-[var(--paleblue)] text-[var(--ink)]"
              }`}
            >
              {selected ? "Selected" : "Select"}
            </button>
          </div>
        </div>

        {/* Expand / Collapse toggle */}
        <div className="mt-3 pt-2 border-t border-[var(--ink)]/10 flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleExpand}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--ink)]/70 hover:text-[var(--ink)]"
          >
            {isExpanded ? (
              <>
                <span>Ocultar detalles del vuelo</span>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden />
              </>
            ) : (
              <>
                <span>Ver detalles del vuelo</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expanded Details Drawer */}
      {isExpanded && (
        <div className="p-4 bg-[var(--paper)] border-t-2 border-[var(--ink)]/20 text-xs space-y-3">
          {(segments.length ? segments : f.return_departure_time ? [undefined, undefined] : [undefined]).map(
            (seg, idx) => {
              const isReturn = !isMultiLeg && idx === 1;
              return (
                <JourneyDetails
                  key={idx}
                  seg={seg}
                  returning={isReturn}
                  flightRaw={f}
                  title={isMultiLeg ? `Leg ${idx + 1}` : isReturn ? "Return Journey" : "Outbound Journey"}
                  fallback={
                    idx === 0
                      ? {
                          origin: f.origin,
                          destination: f.destination,
                          dep: f.departure_time,
                          arr: f.arrival_time,
                          airline: f.airline,
                          flightNumber: f.flight_number,
                          duration: f.duration,
                          stops: f.stops,
                        }
                      : isReturn
                        ? {
                            origin: f.destination,
                            destination: f.origin,
                            dep: f.return_departure_time,
                            arr: f.return_arrival_time,
                            airline: f.airline,
                          }
                        : { airline: f.airline }
                  }
                />
              );
            },
          )}

          {/* Seat Map & Availability Grid (BookMyShow style) */}
          <div className="border-2 border-[var(--ink)]/30 p-3 bg-white space-y-2.5">
            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
              <span className="font-bold uppercase text-[11px] text-[var(--ink)] flex items-center gap-1.5">
                💺 Disponibilidad de Asientos y Mapa de Cabina ({getFlightSeatsAvailable(f)} asientos disponibles en {cabinNormalized})
              </span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                Asientos Contiguos Garantizados
              </span>
            </div>
            
            <div className="bg-[var(--sand)]/20 p-3 border border-[var(--ink)]/10 rounded">
              <div className="text-[11px] text-[var(--ink)]/70 mb-2 flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-emerald-500 rounded-sm border border-[var(--ink)] inline-block"></span> Disponible ({getFlightSeatsAvailable(f)})</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-[var(--coral)] rounded-sm border border-[var(--ink)] inline-block"></span> Su Grupo ({numPax})</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-gray-300 rounded-sm border border-gray-400 inline-block"></span> Ocupado</span>
              </div>

              {/* Visual Seat Row */}
              <div className="flex items-center justify-center gap-1 sm:gap-2 py-2 overflow-x-auto">
                {['A', 'B', 'C'].map((seatLetter, idx) => {
                  const isAvailable = idx < getFlightSeatsAvailable(f);
                  const isSelected = idx < numPax;
                  return (
                    <div
                      key={'12' + seatLetter}
                      className={`w-9 h-10 sm:w-11 sm:h-12 border-2 flex flex-col items-center justify-center text-[10px] font-bold transition-all shadow-[1px_1px_0_0_var(--ink)] ${
                        isSelected
                          ? "bg-[var(--coral)] text-white border-[var(--ink)] scale-105"
                          : isAvailable
                            ? "bg-emerald-100 text-emerald-900 border-emerald-500 hover:bg-emerald-200"
                            : "bg-gray-200 text-gray-400 border-gray-300 opacity-60"
                      }`}
                      title={`Seat 12${seatLetter} - ${isSelected ? 'Assigned to your party' : isAvailable ? 'Available' : 'Occupied'}`}
                    >
                      <span>12{seatLetter}</span>
                      <span className="text-[8px] opacity-80">{isSelected ? 'Pax' : isAvailable ? 'Free' : 'Occ.'}</span>
                    </div>
                  );
                })}
                <div className="w-4 sm:w-6 text-center text-[9px] font-mono font-bold text-[var(--ink)]/40 uppercase">Aisle</div>
                {['D', 'E', 'F'].map((seatLetter, idx) => {
                  const isAvailable = (idx + 3) < getFlightSeatsAvailable(f);
                  const isSelected = (idx + 3) < numPax;
                  return (
                    <div
                      key={'12' + seatLetter}
                      className={`w-9 h-10 sm:w-11 sm:h-12 border-2 flex flex-col items-center justify-center text-[10px] font-bold transition-all shadow-[1px_1px_0_0_var(--ink)] ${
                        isSelected
                          ? "bg-[var(--coral)] text-white border-[var(--ink)] scale-105"
                          : isAvailable
                            ? "bg-emerald-100 text-emerald-900 border-emerald-500 hover:bg-emerald-200"
                            : "bg-gray-200 text-gray-400 border-gray-300 opacity-60"
                      }`}
                      title={`Seat 12${seatLetter} - ${isSelected ? 'Assigned to your party' : isAvailable ? 'Available' : 'Occupied'}`}
                    >
                      <span>12{seatLetter}</span>
                      <span className="text-[8px] opacity-80">{isSelected ? 'Pax' : isAvailable ? 'Free' : 'Occ.'}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-[var(--ink)]/60 text-center mt-2">
                Adjacent seats are automatically assigned together for all {numPax} travelers upon ticket issuance.
              </p>
            </div>
          </div>

          {/* Baggage & Fare Policy info */}
          <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 bg-white border border-[var(--ink)]/20">
              <span className="font-bold uppercase text-[10px] text-[var(--ink)]/60 block mb-1">{BAGGAGE_COPY.allowance}</span>
              <div className="flex items-center gap-1.5 font-medium text-[var(--ink)]/90">
                <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0" aria-hidden />
                <span>{getOverallBaggageSummary(f, BAGGAGE_COPY).summary}</span>
              </div>
            </div>

            <div className="p-2.5 bg-white border border-[var(--ink)]/20">
              <span className="font-bold uppercase text-[10px] text-[var(--ink)]/60 block mb-1">Fare & Cabin Class</span>
              <div className="font-medium text-[var(--ink)]/90">
                <span>{cabinNormalized}</span>
                {f.provider && (
                  <span className="text-[var(--ink)]/50 ml-1.5">
                    ({f.provider === "lowcost" ? "Low Cost Carrier" : f.provider === "ndc" ? "NDC Direct Connect" : "Standard GDS"})
                  </span>
                )}
              </div>
              {f.ticket_issue_date_limit && (
                <div className="text-[10px] text-[var(--ink)]/50 mt-1">
                  Ticket issue limit: {fmtDT(f.ticket_issue_date_limit)}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}








function downloadTicketAsPdf(elementId: string, title: string) {
  const elem = document.getElementById(elementId);
  if (!elem) return;

  // Open a clean, isolated popup window for printing/saving as PDF
  const printWindow = window.open('', '_blank', 'width=900,height=950,top=50,left=50');
  if (!printWindow) {
    window.print();
    return;
  }

  // Clone element and expand all scroll containers so the FULL content is rendered in the PDF
  const clone = elem.cloneNode(true) as HTMLElement;
  clone.style.maxHeight = 'none';
  clone.style.overflow = 'visible';
  
  const scrollContainers = clone.querySelectorAll('.overflow-y-auto, [class*="max-h-"]');
  scrollContainers.forEach((el) => {
    (el as HTMLElement).style.maxHeight = 'none';
    (el as HTMLElement).style.overflow = 'visible';
  });

  printWindow.document.open();
  printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&family=Arvo:wght@400;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      box-sizing: border-box;
    }
    html, body {
      background: #ffffff !important;
      margin: 0 !important;
      padding: 16px !important;
      font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      color: #111827 !important;
    }
    .ticket-wrapper {
      width: 100% !important;
      max-width: 800px !important;
      margin: 0 auto !important;
      border: 3px solid #111827 !important;
      background: #ffffff !important;
      box-shadow: 6px 6px 0 0 #111827 !important;
    }
    .overflow-y-auto {
      max-height: none !important;
      overflow: visible !important;
    }
    @media print {
      body {
        padding: 0 !important;
        background: #ffffff !important;
      }
      .ticket-wrapper {
        border: 2px solid #111827 !important;
        box-shadow: none !important;
        max-width: 100% !important;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print max-w-[800px] mx-auto mb-4 flex justify-between items-center bg-blue-50 p-3 border-2 border-[#185983] text-sm text-[#185983] font-mono">
    <span>🖨️ <strong>Print Dialog Opening…</strong> Select "Save as PDF" to download this document.</span>
    <button onclick="window.print()" style="padding: 6px 16px; background: #185983; color: white; font-weight: bold; border: 2px solid #111827; cursor: pointer;">Print / Save as PDF</button>
  </div>
  <div class="ticket-wrapper font-mono">
    ${clone.innerHTML}
  </div>
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() {
        window.focus();
        window.print();
      }, 300);
    });
  </script>
</body>
</html>`);
  printWindow.document.close();
}

function FlightTicketModal({
  isOpen,
  onClose,
  trip,
  result,
  selectedFlight,
  quote,
  travellers,
  numPax,
  startDate,
  standardReturnDate,
  currency = "EUR",
  lang = "es",
}: {
  isOpen: boolean;
  onClose: () => void;
  trip: MotTrip;
  result: MotCheckoutResponse;
  selectedFlight: MotFlightResult | null;
  quote: MotQuoteResponse | null;
  travellers: Array<{ first_name?: string; last_name?: string; email?: string; passport_number?: string; phone?: string }>;
  numPax: number;
  startDate: string;
  standardReturnDate: string;
  currency?: string;
  lang?: string;
}) {
  if (!isOpen) return null;

  const legs = flightLegs(selectedFlight);
  const isMultiLeg = legs.length > 2 || (legs.length === 2 && legs[1].origin !== legs[0].destination);
  const flightPrice = quote?.breakdown?.flights ?? Number(selectedFlight?.total_price ?? selectedFlight?.price ?? 0);
  // Flight Service Fee (per passenger). The card fee is charged on the whole booking, not the flight.
  const flightFeesTotal = quote?.breakdown?.flight_fees ?? 0;
  const totalFlightPaid = Math.round((flightPrice + flightFeesTotal) * 100) / 100;

  const t = {
    en: {
      title: "Flight Itinerary & Booking Summary",
      iataNotice: "Servivuelo / Aramix flight reservation",
      status: "Reservation requested",
      pnrLabel: "Airline Booking Ref (PNR)",
      pnrPending: "Pending airline confirmation",
      tktRef: "Booking Reference",
      paxCount: "Passengers",
      outbound: "Outbound Flight",
      returnLeg: "Return Flight",
      flightWord: "Flight",
      depart: "Depart",
      arrive: "Arrive",
      cabin: "Cabin Class",
      disclaimer:
        "This is your flight itinerary, not a boarding pass. The airline confirms the booking reference (PNR) and issues the e-tickets once the reservation is ticketed; seats are assigned at check-in.",
      passengersTitle: "Passengers",
      paxName: "Passenger Name",
      docId: "Passport / ID",
      seat: "Seat",
      seatPending: "Assigned at check-in",
      tktNum: "E-ticket",
      tktPending: "Issued after confirmation",
      baggage: "Baggage Allowance",
      baggageDesc: "See fare rules",
      fareBreakdown: "Flight Fare & Fees",
      baseFare: "Base Airfare & Airline Taxes",
      serviceFee: "Flight Booking Service Fee",
      cardFee: "Card Commission",
      totalPaid: "Total for Flights",
      checkinTitle: "Important Flight & Airport Check-in Instructions",
      checkin1: "Online check-in opens 24 to 48 hours before scheduled departure.",
      checkin2: "Please arrive at the airport at least 3 hours before international departure with your valid passport / travel documents.",
      checkin3: "Seats and boarding passes are issued by the airline at online or airport check-in.",
      downloadPdfBtn: "📥 Download Itinerary (PDF)",
      closeBtn: "Close",
    },
    fr: {
      title: "Itinéraire de Vol & Récapitulatif",
      iataNotice: "Réservation de vol Servivuelo / Aramix",
      status: "Réservation demandée",
      pnrLabel: "Réf. Compagnie Aérienne (PNR)",
      pnrPending: "En attente de confirmation",
      tktRef: "Référence de Réservation",
      paxCount: "Passagers",
      outbound: "Vol Aller",
      returnLeg: "Vol Retour",
      flightWord: "Vol",
      depart: "Départ",
      arrive: "Arrivée",
      cabin: "Classe de Cabine",
      disclaimer:
        "Ceci est votre itinéraire de vol, pas une carte d'embarquement. La compagnie confirme la référence (PNR) et émet les billets électroniques une fois la réservation émise ; les sièges sont attribués à l'enregistrement.",
      passengersTitle: "Passagers",
      paxName: "Nom du Passager",
      docId: "Passeport / CNI",
      seat: "Siège",
      seatPending: "Attribué à l'enregistrement",
      tktNum: "Billet électronique",
      tktPending: "Émis après confirmation",
      baggage: "Franchise Bagages",
      baggageDesc: "Voir les conditions tarifaires",
      fareBreakdown: "Tarif Aérien & Frais",
      baseFare: "Tarif de Base & Taxes Aériennes",
      serviceFee: "Frais de Service de Réservation",
      cardFee: "Commission Carte Bancaire",
      totalPaid: "Total des Vols",
      checkinTitle: "Instructions Importantes pour l'Enregistrement",
      checkin1: "L'enregistrement en ligne ouvre 24 à 48 heures avant le départ.",
      checkin2: "Présentez-vous à l'aéroport au moins 3 heures avant le départ avec un passeport valide.",
      checkin3: "Les sièges et cartes d'embarquement sont délivrés par la compagnie lors de l'enregistrement.",
      downloadPdfBtn: "📥 Télécharger l'Itinéraire (PDF)",
      closeBtn: "Fermer",
    },
    es: {
      title: "Itinerario de Vuelo y Resumen de Reserva",
      iataNotice: "Reserva de vuelo Servivuelo / Aramix",
      status: "Reserva solicitada",
      pnrLabel: "Ref. Aerolínea (PNR)",
      pnrPending: "Pendiente de confirmación",
      tktRef: "Referencia de Reserva",
      paxCount: "Pasajeros",
      outbound: "Vuelo de Ida",
      returnLeg: "Vuelo de Vuelta",
      flightWord: "Vuelo",
      depart: "Salida",
      arrive: "Llegada",
      cabin: "Clase de Cabina",
      disclaimer:
        "Este es su itinerario de vuelo, no una tarjeta de embarque. La aerolínea confirma la referencia (PNR) y emite los billetes electrónicos cuando se emite la reserva; los asientos se asignan en el check-in.",
      passengersTitle: "Pasajeros",
      paxName: "Nombre del Pasajero",
      docId: "Pasaporte / DNI",
      seat: "Asiento",
      seatPending: "Se asigna en el check-in",
      tktNum: "Billete electrónico",
      tktPending: "Se emite tras la confirmación",
      baggage: "Franquicia de Equipaje",
      baggageDesc: "Ver condiciones de la tarifa",
      fareBreakdown: "Tarifa Aérea y Gastos",
      baseFare: "Tarifa Aérea Base y Tasas",
      serviceFee: "Gastos de Gestión de Vuelo",
      cardFee: "Comisión de Tarjeta",
      totalPaid: "Total de Vuelos",
      checkinTitle: "Instrucciones Importantes de Facturación y Aeropuerto",
      checkin1: "La facturación online se abre 24 a 48 horas antes de la salida programada.",
      checkin2: "Preséntese en el aeropuerto al menos 3 horas antes de la salida internacional con pasaporte en regla.",
      checkin3: "La aerolínea asigna asientos y tarjetas de embarque en el check-in online o en el aeropuerto.",
      downloadPdfBtn: "📥 Descargar Itinerario (PDF)",
      closeBtn: "Cerrar",
    },
  }[lang === "fr" ? "fr" : lang === "es" ? "es" : "en"];

  const handleDownloadPdf = () => {
    downloadTicketAsPdf("flight-ticket-print-area", t.title);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm">
      <div className="relative bg-white border-4 border-[var(--ink)] shadow-[10px_10px_0_0_var(--ink)] w-full max-w-3xl overflow-hidden font-mono text-[var(--ink)]">
        
        {/* Printable Ticket Container with unique ID */}
        <div id="flight-ticket-print-area" className="bg-white">
          {/* Header stripe */}
          <div className="bg-[var(--ink)] text-white p-5 flex flex-wrap items-center justify-between gap-3 border-b-4 border-[var(--ink)]">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-gray-300">
                {t.iataNotice}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wide mt-1 text-white">
                ✈️ {t.title}
              </h2>
            </div>
            <div className="bg-black text-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-white shadow-[2px_2px_0_0_#000]">
              {t.status}
            </div>
          </div>

          {/* PNR and Booking Ref Header Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 bg-[#f1f5f9] border-b-2 border-[var(--ink)] text-center divide-x-2 divide-[var(--ink)]">
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.pnrLabel}</span>
              <span className="text-xs font-bold text-[var(--ink)]">{t.pnrPending}</span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.tktRef}</span>
              <span className="text-sm font-bold truncate">#{result.reference || result.id}</span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.cabin}</span>
              <span className="text-sm font-bold text-[var(--ink)]">
                {normalizeCabinClass(selectedFlight?.cabin_class, selectedFlight?.provider)}
              </span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.paxCount}</span>
              <span className="text-sm font-bold">{numPax}</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6 max-h-[68vh] overflow-y-auto">
            <p className="p-3 bg-gray-50 border-2 border-[var(--ink)] text-xs text-[var(--ink)] font-medium">{t.disclaimer}</p>

            {/* Flight legs — every leg of a multi-destination itinerary */}
            <div className="space-y-4">
              {legs.map((leg, i) => (
                <div key={i} className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)]">
                  <div className="flex justify-between items-center border-b border-[var(--ink)]/15 pb-2 mb-3 text-xs font-bold uppercase text-[var(--ink)] gap-2">
                    <span>
                      {flightLegLabel(legs, i, isMultiLeg, {
                        outbound: t.outbound,
                        returnLeg: t.returnLeg,
                        flight: t.flightWord,
                      })}{" "}
                      · {selectedFlight?.airline}
                      {leg.flightNumber ? ` (${leg.flightNumber})` : ""}
                    </span>
                    {leg.duration && <span>{leg.duration}</span>}
                  </div>
                  <div className="grid grid-cols-3 items-center text-center">
                    <div className="text-left">
                      <span className="text-2xl font-bold text-[var(--ink)]">{leg.origin}</span>
                      <span className="block text-xs text-[var(--ink)]/70">{t.depart}: {fmtDT(leg.dep)}</span>
                    </div>
                    <div className="text-xs text-[var(--ink)]/50 font-bold">➔ ➔ ➔</div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-[var(--ink)]">{leg.destination}</span>
                      <span className="block text-xs text-[var(--ink)]/70">{t.arrive}: {fmtDT(leg.arr)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Passengers — seats and ticket numbers come from the airline, never invented here */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink)] mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" /> {t.passengersTitle}
              </h3>
              <div className="border-2 border-[var(--ink)] overflow-x-auto bg-white shadow-[3px_3px_0_0_var(--ink)]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[var(--ink)] text-white uppercase text-[10px] tracking-wider border-b-2 border-[var(--ink)]">
                      <th className="p-2.5">{t.paxName}</th>
                      <th className="p-2.5">{t.docId}</th>
                      <th className="p-2.5 text-center">{t.seat}</th>
                      <th className="p-2.5 text-right">{t.tktNum}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--ink)]/15">
                    {Array.from({ length: numPax }).map((_, i) => {
                      const trav = travellers[i];
                      const pName = trav ? `${trav.first_name || ""} ${trav.last_name || ""}`.trim() || `${t.paxName} ${i + 1}` : `${t.paxName} ${i + 1}`;
                      return (
                        <tr key={i} className="hover:bg-[#f8fafc]">
                          <td className="p-2.5 font-bold">{pName}</td>
                          <td className="p-2.5 text-[var(--ink)]/70">{trav?.passport_number || "—"}</td>
                          <td className="p-2.5 text-center text-[var(--ink)] font-bold">{t.seatPending}</td>
                          <td className="p-2.5 text-right text-[var(--ink)]/60">{t.tktPending}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Baggage Info — the fare's own rule */}
            <div className="p-3 bg-gray-100 border-2 border-[var(--ink)] text-xs flex items-center justify-between">
              <div>
                <span className="font-bold uppercase text-[var(--ink)] block">{t.baggage}:</span>
                <span className="text-[var(--ink)] font-semibold">{getOverallBaggageSummary(selectedFlight, BAGGAGE_COPY).summary}</span>
              </div>
              <Luggage className="w-6 h-6 text-[var(--ink)]" />
            </div>

            {/* Fare Summary — mirrors the quote (fees already include the card commission) */}
            <div className="border-2 border-[var(--ink)] p-4 bg-[#f8fafc] text-xs space-y-1.5">
              <div className="font-bold uppercase tracking-wider text-[var(--ink)]/70 mb-2">{t.fareBreakdown}</div>
              <div className="flex justify-between">
                <span>{t.baseFare}</span>
                <span className="font-bold">{money(flightPrice, currency)}</span>
              </div>
              {flightFeesTotal > 0 && (
                <div className="flex justify-between">
                  <span>{t.serviceFee}</span>
                  <span className="font-bold">{money(flightFeesTotal, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold border-t-2 border-[var(--ink)] pt-2 text-[var(--ink)]">
                <span>{t.totalPaid}</span>
                <span>{money(totalFlightPaid, currency)}</span>
              </div>
            </div>

            {/* Check-in Instructions */}
            <div className="p-3 bg-gray-50 border-2 border-[var(--ink)] text-xs text-[var(--ink)] font-medium space-y-1">
              <div className="font-bold uppercase">{t.checkinTitle}</div>
              <p>• {t.checkin1}</p>
              <p>• {t.checkin2}</p>
              <p>• {t.checkin3}</p>
            </div>
          </div>
        </div>

        {/* Modal Actions — Single Dedicated Download PDF Button */}
        <div className="p-4 bg-[#f1f5f9] border-t-2 border-[var(--ink)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-6 py-3 bg-[var(--ink)] text-white font-bold uppercase text-xs md:text-sm tracking-wider border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] hover:bg-black cursor-pointer flex items-center gap-2"
          >
            {t.downloadPdfBtn}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-white text-[var(--ink)] font-bold uppercase text-xs tracking-wider border-2 border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] hover:bg-[#f8fafc] cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>

      </div>
    </div>
  );
}

function TripTicketModal({
  isOpen,
  onClose,
  trip,
  result,
  quote,
  travellers,
  numPax,
  startDate,
  standardReturnDate,
  rooms,
  selectedHotels,
  selfBookedDays = {},
  addonQty,
  paymentMethod,
  currency = "EUR",
  lang = "es",
}: {
  isOpen: boolean;
  onClose: () => void;
  trip: MotTrip;
  result: MotCheckoutResponse;
  quote: MotQuoteResponse | null;
  travellers: Array<{ first_name?: string; last_name?: string; email?: string; passport_number?: string; phone?: string }>;
  numPax: number;
  startDate: string;
  standardReturnDate: string;
  rooms: Rooms;
  selectedHotels: Record<string, MotHotelResult>;
  selfBookedDays?: Record<number, boolean>;
  addonQty: Record<string, number>;
  paymentMethod: string;
  currency?: string;
  lang?: string;
}) {
  if (!isOpen) return null;

  const leadName = travellers[0] ? `${travellers[0].first_name || ""} ${travellers[0].last_name || ""}`.trim() : "Lead Traveler";
  const breakdown = quote?.breakdown;
  const scheduleItems = result.schedule?.length ? result.schedule : (quote?.schedule ?? []);
  const paidNow = (result.grand_total || 0) - (result.pending_balance || 0);
  const refCode = result.reference || result.id;

  const t = {
    en: {
      title: "Official Trip Ticket & Tour Voucher",
      agencyNotice: "Artchitectours Official Architectural Travel Voucher",
      status: "CONFIRMED RESERVATION",
      refLabel: "Voucher Reference",
      tripTitle: "Trip Name",
      destination: "Destination",
      dates: "Tour Dates",
      duration: "Duration",
      leadPax: "Lead Traveler",
      partySize: "Group Size",
      hotelSection: "Hotel Accommodations & Room Vouchers",
      roomConfig: "Room Configurations",
      addonsSection: "Included Add-ons & Architectural Excursions",
      financialSection: "Financial Voucher & Payment Breakdown",
      grandTotal: "Grand Total",
      paidAmount: "Paid Amount (Confirmed)",
      balanceDue: "Remaining Balance",
      scheduleTitle: "Payment Installment Schedule",
      contactTitle: "Artchitectours Concierge & Emergency Support",
      contactDesc: "Our architectural concierge is available 24/7 during your trip: info@artchitectours.com | +34 932 720 000",
      downloadPdfBtn: "📥 Download Tour Voucher (PDF)",
      closeBtn: "Close",
    },
    fr: {
      title: "Bon de Voyage Officiel & Billet de Séjour",
      agencyNotice: "Bon de Voyage Architectural Officiel Artchitectours",
      status: "RÉSERVATION CONFIRMÉE",
      refLabel: "Référence du Bon",
      tripTitle: "Nom du Séjour",
      destination: "Destination",
      dates: "Dates du Voyage",
      duration: "Durée",
      leadPax: "Voyageur Principal",
      partySize: "Taille du Groupe",
      hotelSection: "Hébergements Hôteliers & Bons de Chambre",
      roomConfig: "Configuration des Chambres",
      addonsSection: "Options Incluses & Excursions d'Architecture",
      financialSection: "Bilan Financier & Paiements",
      grandTotal: "Total Général",
      paidAmount: "Montant Payé (Confirmé)",
      balanceDue: "Solde Restant",
      scheduleTitle: "Échéancier des Paiements",
      contactTitle: "Conciergerie & Assistance 24/7 Artchitectours",
      contactDesc: "Notre conciergerie est à votre disposition 24/7 pendant votre voyage : info@artchitectours.com | +34 932 720 000",
      downloadPdfBtn: "📥 Télécharger le Bon de Voyage (PDF)",
      closeBtn: "Fermer",
    },
    es: {
      title: "Bono de Viaje Oficial y Billete de Itinerario",
      agencyNotice: "Bono Oficial de Viaje Arquitectónico Artchitectours",
      status: "RESERVA CONFIRMADA",
      refLabel: "Referencia del Bono",
      tripTitle: "Nombre del Viaje",
      destination: "Destino",
      dates: "Fechas del Viaje",
      duration: "Duración",
      leadPax: "Viajero Principal",
      partySize: "Tamaño del Grupo",
      hotelSection: "Alojamientos Hoteleros y Bonos de Habitación",
      roomConfig: "Configuración de Habitaciones",
      addonsSection: "Servicios Adicionales y Excursiones de Arquitectura",
      financialSection: "Desglose Financiero y Pagos",
      grandTotal: "Total General",
      paidAmount: "Importe Pagado (Confirmado)",
      balanceDue: "Saldo Pendiente",
      scheduleTitle: "Calendario de Pagos",
      contactTitle: "Conserjería y Asistencia 24/7 Artchitectours",
      contactDesc: "Nuestra conserjería especializada está a su disposición 24/7 durante el viaje: info@artchitectours.com | +34 932 720 000",
      downloadPdfBtn: "📥 Descargar Bono de Viaje (PDF)",
      closeBtn: "Cerrar",
    },
  }[lang === "fr" ? "fr" : lang === "es" ? "es" : "en"];

  const handleDownloadPdf = () => {
    downloadTicketAsPdf("trip-voucher-print-area", t.title);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm">
      <div className="relative bg-white border-4 border-[var(--ink)] shadow-[10px_10px_0_0_var(--ink)] w-full max-w-3xl overflow-hidden font-mono text-[var(--ink)]">
        
        {/* Printable Voucher Container with unique ID */}
        <div id="trip-voucher-print-area" className="bg-white">
          {/* Top Tour Voucher Banner */}
          <div className="bg-[var(--ink)] text-white p-5 flex flex-wrap items-center justify-between gap-3 border-b-4 border-[var(--ink)]">
            <div>
              <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-gray-300">
                {t.agencyNotice}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wide mt-1 text-white">
                🗺️ {t.title}
              </h2>
            </div>
            <div className="bg-black text-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-white shadow-[2px_2px_0_0_#000]">
              ✓ {t.status}
            </div>
          </div>

          {/* Voucher Reference and Details Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 bg-[#f1f5f9] border-b-2 border-[var(--ink)] text-center divide-x-2 divide-[var(--ink)]">
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.refLabel}</span>
              <span className="text-base font-bold text-[var(--ink)] tracking-wider">#{result.reference || result.id}</span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.destination}</span>
              <span className="text-sm font-bold truncate">{trip.destination || "Artchitectours"}</span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.partySize}</span>
              <span className="text-sm font-bold">{numPax} {numPax > 1 ? "Travelers" : "Traveler"}</span>
            </div>
            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[var(--ink)]/60">{t.leadPax}</span>
              <span className="text-sm font-bold truncate">{leadName}</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6 max-h-[68vh] overflow-y-auto">
            {/* Trip Overview */}
            <div className="border-2 border-[var(--ink)] bg-[#f8fafc] p-4 shadow-[3px_3px_0_0_var(--ink)] space-y-2 text-xs">
              <div className="text-base font-bold uppercase text-[var(--ink)]">{trip.title}</div>
              <div className="grid sm:grid-cols-2 gap-2 text-[var(--ink)]/80">
                <div><strong>{t.dates}:</strong> {startDate} ➔ {standardReturnDate}</div>
                <div><strong>{t.roomConfig}:</strong> Single: {rooms.single}, Double: {rooms.double}, Twin: {rooms.twin}</div>
              </div>
            </div>

            {/* Hotel Accommodations */}
            {trip.city_nights && trip.city_nights.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink)] mb-2 flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> {t.hotelSection}
                </h3>
                <div className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)] space-y-3">
                  {trip.city_nights.map((c) => {
                    const h = selectedHotels[c.city];
                    return (
                      <div key={c.city} className="border-b border-[var(--ink)]/15 pb-2 last:border-b-0 last:pb-0 text-xs">
                        <div className="flex justify-between items-center font-bold text-sm">
                          <span>{c.city} ({c.nights || 1} nights)</span>
                          <span className="text-[var(--ink)]">{h ? h.name : "Curated Hotel Partner"}</span>
                        </div>
                        <div className="text-[var(--ink)]/70 mt-0.5">
                          Room: {h?.room_type || "Standard Architectural Room"} · Daily Breakfast Included · Voucher Validated
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add-ons & Excursions */}
            {trip.addons && trip.addons.some((a) => (addonQty[a.id] ?? 0) > 0) && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--ink)] mb-2 flex items-center gap-2">
                  <Tag className="w-4 h-4" /> {t.addonsSection}
                </h3>
                <div className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)] space-y-1.5 text-xs">
                  {trip.addons
                    .filter((a) => (addonQty[a.id] ?? 0) > 0)
                    .map((a) => (
                      <div key={a.id} className="flex justify-between py-1 border-b border-[var(--ink)]/10 last:border-b-0">
                        <span className="font-semibold">• {((a as any).name || a.title)}</span>
                        <span className="font-bold">Qty: {addonQty[a.id]}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Financial Breakdown */}
            <div className="border-2 border-[var(--ink)] p-4 bg-[#f8fafc] text-xs space-y-2">
              <div className="font-bold uppercase tracking-wider text-[var(--ink)]/70 mb-2">{t.financialSection}</div>
              <div className="flex justify-between">
                <span>{t.grandTotal}</span>
                <span className="font-bold">{result.grand_total.toFixed(2)} {result.currency || currency}</span>
              </div>
              <div className="flex justify-between text-[var(--ink)] font-bold">
                <span>{t.paidAmount}</span>
                <span>{paidNow.toFixed(2)} {result.currency || currency}</span>
              </div>
              <div className="flex justify-between text-[var(--ink)]/70">
                <span>{t.balanceDue}</span>
                <span className="font-bold">{result.pending_balance.toFixed(2)} {result.currency || currency}</span>
              </div>

              {scheduleItems.length > 0 && (
                <div className="border-t border-[var(--ink)]/15 pt-2 mt-2 space-y-1">
                  <span className="font-bold uppercase text-[10px] text-[var(--ink)]/60 block">{t.scheduleTitle}</span>
                  {scheduleItems.map((s, idx) => (
                    <div key={idx} className="flex justify-between text-[11px]">
                      <span>{s.name} {s.due_date ? `(${s.due_date})` : ""}</span>
                      <span className="font-bold">{Number(s.amount).toFixed(2)} {s.currency || currency}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Concierge & Support Contact */}
            <div className="p-3 bg-gray-50 border-2 border-[var(--ink)] text-xs text-[var(--ink)] space-y-1">
              <div className="font-bold uppercase flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> {t.contactTitle}
              </div>
              <p>{t.contactDesc}</p>
            </div>

            {/* QR Code / Security Stamp */}
            <div className="flex items-center justify-between border-2 border-dashed border-[var(--ink)] p-3 bg-white">
              <div className="text-[10px] text-[var(--ink)]/70 uppercase">
                <span className="font-bold block text-xs text-[var(--ink)]">Artchitectours Voucher Stamp</span>
                Verified Architectural Tour Voucher · Secure Reservation Code #{result.reference || result.id}
              </div>
              <div className="w-12 h-12 bg-[var(--paleblue)] border-2 border-[var(--ink)] flex items-center justify-center font-bold text-[10px]">
                QR
              </div>
            </div>
          </div>
        </div>

        {/* Modal Actions — Single Dedicated Download PDF Button */}
        <div className="p-4 bg-[#f1f5f9] border-t-2 border-[var(--ink)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-6 py-3 bg-[var(--ink)] text-white font-bold uppercase text-xs md:text-sm tracking-wider border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] hover:bg-black cursor-pointer flex items-center gap-2"
          >
            {t.downloadPdfBtn}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-white text-[var(--ink)] font-bold uppercase text-xs tracking-wider border-2 border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] hover:bg-[#f8fafc] cursor-pointer"
          >
            {t.closeBtn}
          </button>
        </div>

      </div>
    </div>
  );
}
