import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { PageFrame } from "@/components/site/PageFrame";
import { MotCalendarPicker } from "@/components/site/MotCalendarPicker";
import { getToken, getUser } from "@/lib/auth";
import {
  fetchMotTripDetail,
  fetchMotAvailableDates,
  computeAvailableDatesForTrip,
  searchMotHotels,
  searchMotFlights,
  searchMotAirports,
  requestMotQuote,
  createMotBooking,
  confirmMotPayment,
  type MotTrip,
  type MotQuoteResponse,
  type MotHotelResult,
  type MotFlightResult,
  type MotFlightSearchResult,
  type MotAirport,
  type MotFlightPaxInput,
  type MotCheckoutResponse,
} from "@/lib/api";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string);

export const Route = createFileRoute("/make-your-own-trip/$slug/book")({
  staleTime: 0,
  gcTime: 0,
  loader: async ({ params }) => {
    const trip = await fetchMotTripDetail(params.slug);
    if (!trip) throw notFound();
    const currentYear = new Date().getFullYear();
    const dates = await fetchMotAvailableDates(params.slug, currentYear).catch(() => null);
    let availableDates = dates?.available_dates ?? [];
    if (!availableDates.length) {
      availableDates = computeAvailableDatesForTrip(trip);
    }
    return { trip, availableDates };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `Reservar ${loaderData.trip.title} — Artchitectours`
          : "Reservar — Artchitectours",
      },
    ],
  }),
  component: BookPage,
});

const STEPS = [
  "Paquete y fechas",
  "Viajeros",
  "Hoteles",
  "Extras",
  "Vuelos",
  "Resumen",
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
  const symbol = ccy === "USD" ? "$" : "€";
  return `${symbol}${Number(n || 0).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const FIELD =
  "border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-[var(--coral)]";

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-[var(--ink)]/20 py-1.5">
      <span className="text-[var(--ink)]/70">{k}</span>
      <span className="font-bold">{v}</span>
    </div>
  );
}

function BookPage() {
  return (
    <Elements stripe={stripePromise}>
      <BookInner />
    </Elements>
  );
}

function BookInner() {
  const { trip, availableDates } = Route.useLoaderData() as {
    trip: MotTrip;
    availableDates: string[];
  };
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const currentUser = getUser();

  const packages = trip.packages ?? [];
  const [step, setStep] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [numPax, setNumPax] = useState(trip.min_pax || 2);
  const [rooms, setRooms] = useState({ single: 0, double: 0, twin: 0 });
  const [wantsPreNight, setWantsPreNight] = useState(false);
  const [preNightDate, setPreNightDate] = useState("");
  const [packageId, setPackageId] = useState<string>(packages[0]?.id ?? "");
  const selectedPackage = packages.find((p) => p.id === packageId) ?? null;
  const [paymentPlan, setPaymentPlan] = useState<"deposit" | "full">("deposit");
  const depositPerPerson =
    selectedPackage?.deposit_amount ?? trip.deposit_per_person ?? 0;
  const flexNights = trip.duration_flex_days ?? 0;
  const [durationAdjust, setDurationAdjust] = useState(0);
  const perNightRate = trip.extra_night_land_price_per_person ?? 0;

  const [travellers, setTravellers] = useState<Traveller[]>(
    Array.from({ length: trip.min_pax || 2 }, () => ({ first_name: "", last_name: "" })),
  );
  const [buyer, setBuyer] = useState({
    name: currentUser
      ? `${currentUser.first_name ?? ""} ${currentUser.last_name ?? ""}`.trim()
      : "",
    email: currentUser?.email ?? "",
    phone: "",
  });

  const [hotelResults, setHotelResults] = useState<Record<string, MotHotelResult[]>>({});
  const [selectedHotels, setSelectedHotels] = useState<Record<string, MotHotelResult>>({});
  const [hotelLoading, setHotelLoading] = useState<string | null>(null);

  const [addonQty, setAddonQty] = useState<Record<string, number>>(() =>
    Object.fromEntries(trip.addons.filter((a) => a.is_default).map((a) => [a.id, 1])),
  );

  const [flightMode, setFlightMode] = useState<"own" | "recommended" | "arrange">("own");
  const flightNeeded = flightMode !== "own";
  const [flightNotes, setFlightNotes] = useState("");
  const [flightFrom, setFlightFrom] = useState<MotAirport | null>(null);
  const [flightTo, setFlightTo] = useState<MotAirport | null>(null);
  const [flightDepart, setFlightDepart] = useState("");
  const [flightReturn, setFlightReturn] = useState("");
  const [flightOneWay, setFlightOneWay] = useState(false);
  const [flightDirectOnly, setFlightDirectOnly] = useState(false);
  const [flightLowCost, setFlightLowCost] = useState(true);
  const [flightPax, setFlightPax] = useState<MotFlightPaxInput>({
    adults: 1,
    children: 0,
    youths: 0,
    infants: 0,
    adult_residents: 0,
    child_residents: 0,
    youth_residents: 0,
    infant_residents: 0,
  });
  const [flightFromDraft, setFlightFromDraft] = useState("");
  const [flightToDraft, setFlightToDraft] = useState("");
  const [flightSearch, setFlightSearch] = useState<MotFlightSearchResult | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<MotFlightResult | null>(null);
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState<string | null>(null);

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

  useEffect(() => {
    const raw = `${trip.destination || ""} ${trip.country || ""}`.trim();
    if (!raw) return;
    const tokens = raw
      .split(/[,/&]|\by\b/i)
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
          /* continue */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trip.destination, trip.country]);

  useEffect(() => {
    if (startDate && !flightDepart) setFlightDepart(startDate);
  }, [startDate, flightDepart]);

  useEffect(() => {
    setFlightPax((p) => ({ ...p, adults: Math.max(1, numPax) }));
  }, [numPax]);

  const [discountCode, setDiscountCode] = useState("");
  const [quote, setQuote] = useState<MotQuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"card" | "bank">("card");
  const [agreeAutoCharge, setAgreeAutoCharge] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<MotCheckoutResponse | null>(null);

  useEffect(() => {
    setTravellers((prev) => {
      const next = [...prev];
      while (next.length < numPax) next.push({ first_name: "", last_name: "" });
      next.length = numPax;
      return next;
    });
  }, [numPax]);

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

  const quoteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!startDate) return;
    if (quoteTimer.current) clearTimeout(quoteTimer.current);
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
            .map(([addon_id, quantity]) => ({ addon_id, quantity })),
          selected_hotels: Object.values(selectedHotels).map((h) => {
            const city = Object.keys(selectedHotels).find((k) => selectedHotels[k] === h) ?? "";
            return {
              city,
              hotel_id: h.hotel_id,
              name: h.name,
              nights: nightsByCity[city] ?? 1,
              price_per_night: h.price_per_night,
              image_url: h.image_url,
              stars: h.stars,
            };
          }),
          selected_flight: selectedFlight
            ? {
                offer_id: selectedFlight.offer_id ?? selectedFlight.flight_ref,
                provider: selectedFlight.provider,
                total_price: Number(selectedFlight.total_price ?? selectedFlight.price ?? 0),
                summary: selectedFlight.summary,
              }
            : null,
          flight_needed: flightNeeded,
          flight_mode: flightMode,
          selected_package_id: packageId || undefined,
          duration_adjust_nights: durationAdjust || undefined,
          payment_plan: paymentPlan,
          discount_code: discountCode || undefined,
        });
        setQuote(q);
      } catch (e) {
        setQuote(null);
        setQuoteError(e instanceof Error ? e.message : "No se pudo calcular el precio de este viaje.");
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
    selectedFlight,
    flightNeeded,
    flightMode,
    packageId,
    durationAdjust,
    paymentPlan,
    discountCode,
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
        city,
        checkin,
        checkout,
        guests: numPax,
        rooms: Math.max(1, rooms.single + rooms.double + rooms.twin),
      });
      setHotelResults((p) => ({ ...p, [city]: list }));
    } catch {
      setHotelResults((p) => ({ ...p, [city]: [] }));
    } finally {
      setHotelLoading(null);
    }
  };

  const runFlightSearch = async () => {
    setFlightError(null);
    setSelectedFlight(null);

    const from = await resolveAirport(flightFrom, flightFromDraft);
    const to = await resolveAirport(flightTo, flightToDraft);
    if (!from || !to || !flightDepart) {
      setFlightError(
        !flightDepart
          ? "Selecciona una fecha de salida."
          : !from
            ? "Introduce un aeropuerto de origen válido (ciudad o código IATA)."
            : "Introduce un aeropuerto de destino válido (ciudad o código IATA).",
      );
      return;
    }
    if (from !== flightFrom) setFlightFrom(from);
    if (to !== flightTo) setFlightTo(to);
    const legs = [{ origin: from.iata, destination: to.iata, departure_date: flightDepart }];

    setFlightLoading(true);
    try {
      const res = await searchMotFlights({
        legs,
        pax: flightPax,
        return_date: !flightOneWay && flightReturn ? flightReturn : undefined,
        one_way: flightOneWay,
        direct_only: flightDirectOnly,
        low_cost: flightLowCost,
      });
      setFlightSearch(res);
    } catch (e) {
      setFlightSearch({ flights: [], alternatives: [], message: null, search_id: null });
      setFlightError(e instanceof Error ? e.message : "Error al buscar vuelos.");
    } finally {
      setFlightLoading(false);
    }
  };

  const setPax = (k: keyof MotFlightPaxInput, v: number) =>
    setFlightPax((p) => {
      const next = { ...p, [k]: Math.max(0, v) };
      next.adult_residents = Math.min(next.adult_residents ?? 0, next.adults);
      next.child_residents = Math.min(next.child_residents ?? 0, next.children ?? 0);
      next.youth_residents = Math.min(next.youth_residents ?? 0, next.youths ?? 0);
      next.infant_residents = Math.min(next.infant_residents ?? 0, next.infants ?? 0);
      if (next.adults < 1) next.adults = 1;
      return next;
    });

  const canNext = () => {
    if (step === 0)
      return (
        !!startDate &&
        numPax >= trip.min_pax &&
        numPax <= trip.max_pax &&
        (packages.length === 0 || !!packageId)
      );
    if (step === 1) return travellers.every((t) => t.first_name.trim() && t.last_name.trim());
    if (step === 2) return trip.city_nights.every((c) => selectedHotels[c.city]);
    if (step === 4 && flightMode === "arrange") {
      const fromOk = !!(flightFrom?.iata || flightFromDraft.trim());
      const toOk = !!(flightTo?.iata || flightToDraft.trim());
      return fromOk && toOk && !!flightDepart;
    }
    return true;
  };

  const composeFlightNotes = () => {
    if (flightMode === "recommended" && !selectedFlight) return flightNotes.trim() || undefined;
    if (flightMode !== "arrange") return undefined;

    const from = flightFrom
      ? `${flightFrom.iata}${flightFrom.name && flightFrom.name !== flightFrom.iata ? ` (${flightFrom.name})` : ""}`
      : flightFromDraft.trim();
    const to = flightTo
      ? `${flightTo.iata}${flightTo.name && flightTo.name !== flightTo.iata ? ` (${flightTo.name})` : ""}`
      : flightToDraft.trim();

    const paxBits = [
      `${flightPax.adults} adulto${flightPax.adults === 1 ? "" : "s"}${
        flightPax.adult_residents ? ` (${flightPax.adult_residents} residente)` : ""
      }`,
      flightPax.youths
        ? `${flightPax.youths} joven${flightPax.youth_residents ? ` (${flightPax.youth_residents} residente)` : ""}`
        : "",
      flightPax.children
        ? `${flightPax.children} niño${flightPax.children === 1 ? "" : "s"}${
            flightPax.child_residents ? ` (${flightPax.child_residents} residente)` : ""
          }`
        : "",
      flightPax.infants
        ? `${flightPax.infants} bebé${flightPax.infants === 1 ? "" : "s"}${
            flightPax.infant_residents ? ` (${flightPax.infant_residents} residente)` : ""
          }`
        : "",
    ].filter(Boolean);

    const prefs = [
      flightOneWay ? "solo ida" : "ida y vuelta",
      flightDirectOnly ? "solo vuelos directos" : "",
      flightLowCost ? "low-cost permitido" : "servicio completo preferido",
    ].filter(Boolean);

    const lines = [
      "SOLICITUD DE VUELO — gestionar manualmente",
      `Ruta: ${from || "—"} → ${to || "—"}`,
      `Salida: ${flightDepart || "—"}`,
      flightOneWay ? "" : `Regreso: ${flightReturn || "—"}`,
      `Viajeros: ${paxBits.join(", ")}`,
      `Preferencias: ${prefs.join(", ")}`,
      flightNotes.trim() ? `Notas: ${flightNotes.trim()}` : "",
    ].filter(Boolean);

    return lines.join("\n");
  };

  const submit = async () => {
    if (!quote) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await createMotBooking({
        quote_id: quote.quote_id,
        buyer_name: buyer.name,
        buyer_email: buyer.email,
        buyer_phone: buyer.phone || undefined,
        passengers: travellers.map((t) => ({
          first_name: t.first_name,
          last_name: t.last_name,
          email: t.email || undefined,
          phone: t.phone || undefined,
          passport_number: t.passport_number || undefined,
        })),
        flight_notes: composeFlightNotes(),
        flight_mode: flightMode,
        payment_method: paymentMethod,
        agree_auto_charge:
          paymentMethod === "card" && paymentPlan === "deposit" ? agreeAutoCharge : false,
        authToken: getToken() ?? undefined,
      });

      if (paymentMethod === "card" && booking.client_secret) {
        if (!stripe || !elements) throw new Error("Formulario de pago no disponible.");
        const card = elements.getElement(CardElement);
        if (!card) throw new Error("Datos de la tarjeta incompletos.");
        const { error, paymentIntent } = await stripe.confirmCardPayment(booking.client_secret, {
          payment_method: { card, billing_details: { name: buyer.name, email: buyer.email } },
        });
        if (error) throw new Error(error.message ?? "Error en el pago con tarjeta.");
        if (paymentIntent?.status === "succeeded") {
          const confirmed = await confirmMotPayment(booking.id, paymentIntent.id);
          setResult({ ...booking, ...confirmed });
        } else {
          setResult(booking);
        }
      } else {
        setResult(booking);
      }
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Algo salió mal.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const paidNow = (result.grand_total || 0) - (result.pending_balance || 0);
    return (
      <PageFrame showBackButton={false} backButtonFallback="/make-your-own-trip">
        <div className="max-w-2xl mx-auto px-6 py-16 md:py-20 font-mono text-center">
          <h1 className="text-4xl md:text-5xl font-bold uppercase mb-4">Muchas Gracias</h1>
          <p className="text-base text-[var(--ink)]/70 mb-8">
            Tu solicitud de Viaje a Medida <strong>{result.reference}</strong> ha sido recibida.
          </p>
          <div className="border-2 border-[var(--ink)] shadow-[5px_5px_0_0_var(--ink)] p-6 text-left text-base space-y-2">
            <Row k="Gran total" v={money(result.grand_total, result.currency)} />
            <Row k="Pagado ahora" v={money(paidNow, result.currency)} />
            <Row k="Saldo pendiente" v={money(result.pending_balance, result.currency)} />
          </div>
          {result.schedule.length > 0 && (
            <div className="mt-6 text-left text-base border-2 border-[var(--ink)] shadow-[5px_5px_0_0_var(--ink)] p-6">
              <div className="font-bold uppercase mb-3 tracking-[0.14em]">Calendario de pagos</div>
              {result.schedule.map((s) => (
                <div
                  key={s.id}
                  className="flex justify-between border-t border-[var(--ink)]/20 py-2"
                >
                  <span>
                    {s.name} · {s.due_date ?? "—"} · {s.status}
                  </span>
                  <span className="font-bold">{money(s.amount, s.currency)}</span>
                </div>
              ))}
            </div>
          )}
          <button
            type="button"
            className="mt-10 border-2 border-[var(--ink)] px-8 py-4 text-base uppercase font-bold tracking-[0.16em] shadow-[4px_4px_0_0_var(--ink)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)] transition-all"
            onClick={() => navigate({ to: "/make-your-own-trip" })}
          >
            Volver a viajes
          </button>
        </div>
      </PageFrame>
    );
  }

  return (
    <PageFrame showBackButton={false} backButtonFallback={`/make-your-own-trip/${trip.slug}`}>
      <div className="w-full max-w-screen-2xl mx-auto px-5 md:px-10 lg:px-14 py-10 md:py-14 flex flex-col lg:flex-row gap-10 lg:gap-14 font-mono">
        <div className="min-w-0 lg:flex-1">
          <h1 className="text-3xl md:text-4xl font-bold uppercase mb-8">Configura tu viaje</h1>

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
                  <label className="block text-base font-bold uppercase mb-3">Elige un paquete</label>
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
                            {money(p.price, p.currency ?? trip.currency)} / pers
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

              <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)]">
                <label className="block text-base font-bold uppercase mb-3">Opción de pago</label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentPlan("deposit")}
                    className={`text-left border-2 p-4 ${
                      paymentPlan === "deposit"
                        ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                        : "border-[var(--ink)]/40"
                    }`}
                  >
                    <div className="text-base font-bold uppercase">Depósito por persona</div>
                    <div className="text-sm text-[var(--ink)]/60 mt-1">
                      {depositPerPerson > 0
                        ? `${money(depositPerPerson, trip.currency)} por pers ahora`
                        : "Paga un depósito ahora"}
                      , resto según calendario.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentPlan("full")}
                    className={`text-left border-2 p-4 ${
                      paymentPlan === "full"
                        ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                        : "border-[var(--ink)]/40"
                    }`}
                  >
                    <div className="text-base font-bold uppercase">Pago completo</div>
                    <div className="text-sm text-[var(--ink)]/60 mt-1">
                      Paga el 100% del viaje ahora — nada pendiente después.
                    </div>
                  </button>
                </div>
              </div>

              <MotCalendarPicker
                availableDates={availableDates}
                selectedDate={startDate}
                onSelectDate={setStartDate}
                startingPrice={Math.round(selectedPackage?.price ?? trip.starting_price)}
              />
              {flexNights > 0 && (
                <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)]">
                  <label className="block text-base font-bold uppercase mb-2">
                    Ampliar o reducir el viaje
                  </label>
                  <p className="text-sm text-[var(--ink)]/60 mb-3">
                    Hasta {flexNights} noche{flexNights > 1 ? "s" : ""}
                    {perNightRate > 0
                      ? ` · ${money(perNightRate, trip.currency)} por noche por persona`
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
                        ? "Duración estándar"
                        : `${durationAdjust > 0 ? "+" : ""}${durationAdjust} noche${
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
                    Viajeros ({trip.min_pax}–{trip.max_pax})
                  </label>
                  <input
                    type="number"
                    min={trip.min_pax}
                    max={trip.max_pax}
                    value={numPax}
                    onChange={(e) =>
                      setNumPax(
                        Math.max(
                          trip.min_pax,
                          Math.min(trip.max_pax, Number(e.target.value) || trip.min_pax),
                        ),
                      )
                    }
                    className={FIELD + " w-28"}
                  />
                </div>
                <div>
                  <label className="block text-base font-bold uppercase mb-2">Tipos de habitación</label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["single", "double", "twin"] as const).map((rt) => (
                      <label key={rt} className="text-xs uppercase font-bold text-[var(--ink)]/70">
                        {rt === "single" ? "Individual" : rt === "double" ? "Doble" : "Twin"}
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
                          className={FIELD + " w-full mt-1"}
                        />
                      </label>
                    ))}
                  </div>
                </div>
                <label className="flex items-center gap-3 text-base font-bold uppercase">
                  <input
                    type="checkbox"
                    className="w-5 h-5"
                    checked={wantsPreNight}
                    onChange={(e) => setWantsPreNight(e.target.checked)}
                  />
                  Noche adicional antes del viaje
                  {trip.pre_night_price_per_person
                    ? ` (+${money(trip.pre_night_price_per_person, trip.currency)} por pers)`
                    : ""}
                </label>
                {wantsPreNight && (
                  <input
                    type="date"
                    value={preNightDate}
                    onChange={(e) => setPreNightDate(e.target.value)}
                    className={FIELD + " w-full sm:w-64"}
                  />
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3">
                <h3 className="text-base font-bold uppercase tracking-[0.12em]">
                  Viajero principal / comprador
                </h3>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    placeholder="Nombre completo"
                    value={buyer.name}
                    onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                    className={FIELD}
                  />
                  <input
                    placeholder="Correo electrónico"
                    value={buyer.email}
                    onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                    className={FIELD}
                  />
                  <input
                    placeholder="Teléfono"
                    value={buyer.phone}
                    onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                    className={FIELD}
                  />
                </div>
              </div>

              {travellers.map((t, i) => (
                <div
                  key={i}
                  className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3"
                >
                  <h3 className="text-base font-bold uppercase tracking-[0.12em]">
                    Viajero {i + 1}
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Nombre"
                      value={t.first_name}
                      onChange={(e) => {
                        const next = [...travellers];
                        next[i].first_name = e.target.value;
                        setTravellers(next);
                      }}
                      className={FIELD}
                    />
                    <input
                      placeholder="Apellidos"
                      value={t.last_name}
                      onChange={(e) => {
                        const next = [...travellers];
                        next[i].last_name = e.target.value;
                        setTravellers(next);
                      }}
                      className={FIELD}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              {trip.city_nights.map((c) => {
                const selected = selectedHotels[c.city];
                const list = hotelResults[c.city] ?? [];
                const loading = hotelLoading === c.city;
                const cityNights = nightsByCity[c.city] ?? c.nights;

                return (
                  <div
                    key={c.city}
                    className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-bold uppercase">{c.city}</h3>
                        <p className="text-xs text-[var(--ink)]/60">
                          {cityNights} noche{cityNights === 1 ? "" : "s"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => loadHotels(c.city)}
                        disabled={loading}
                        className="border-2 border-[var(--ink)] px-4 py-2 text-xs uppercase font-bold tracking-[0.12em] bg-[var(--paleblue)]"
                      >
                        {loading ? "Buscando..." : list.length ? "Actualizar" : "Buscar hoteles"}
                      </button>
                    </div>

                    {selected && (
                      <div className="border-2 border-[var(--coral)] p-3 bg-[var(--paleblue)] flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold uppercase">{selected.name}</span>
                          <span className="text-[var(--ink)]/60 ml-2">
                            {money(selected.price_per_night * cityNights, trip.currency)} total
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedHotels((p) => {
                              const n = { ...p };
                              delete n[c.city];
                              return n;
                            })
                          }
                          className="font-bold uppercase text-[var(--coral)]"
                        >
                          Cambiar
                        </button>
                      </div>
                    )}

                    {list.length > 0 && !selected && (
                      <div className="grid sm:grid-cols-2 gap-3 pt-2">
                        {list.map((h) => (
                          <div
                            key={h.hotel_id}
                            className="border border-[var(--ink)]/40 p-3 flex flex-col justify-between"
                          >
                            <div>
                              <div className="font-bold text-sm uppercase">{h.name}</div>
                              <div className="text-xs text-[var(--ink)]/60 mt-1">
                                {money(h.price_per_night, trip.currency)} / noche
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedHotels((p) => ({ ...p, [c.city]: h }))}
                              className="mt-3 border-2 border-[var(--ink)] px-3 py-1 text-xs uppercase font-bold bg-[var(--coral)] text-white"
                            >
                              Seleccionar
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              {trip.addons.map((a) => {
                const qty = addonQty[a.id] ?? 0;
                return (
                  <div
                    key={a.id}
                    className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold uppercase text-base">{a.title}</div>
                      {a.description && (
                        <div className="text-xs text-[var(--ink)]/60 mt-1">{a.description}</div>
                      )}
                      <div className="text-sm font-bold text-[var(--coral)] mt-2">
                        {money(a.price, a.currency || trip.currency)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setAddonQty((p) => ({ ...p, [a.id]: Math.max(0, (p[a.id] ?? 0) - 1) }))
                        }
                        className="w-8 h-8 border-2 border-[var(--ink)] text-base font-bold"
                      >
                        −
                      </button>
                      <span className="font-bold text-base min-w-[2rem] text-center">{qty}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setAddonQty((p) => ({
                            ...p,
                            [a.id]: Math.min(a.max_quantity || 99, (p[a.id] ?? 0) + 1),
                          }))
                        }
                        className="w-8 h-8 border-2 border-[var(--ink)] text-base font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-3">
                <label className="block text-base font-bold uppercase">Gestión de vuelos</label>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(["own", "recommended", "arrange"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFlightMode(m)}
                      className={`p-3 text-left border-2 uppercase font-bold text-xs ${
                        flightMode === m
                          ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                          : "border-[var(--ink)]/40"
                      }`}
                    >
                      {m === "own"
                        ? "Reservaré mis propios vuelos"
                        : m === "recommended"
                          ? "Buscar y elegir vuelos"
                          : "Gestionar por nuestro equipo"}
                    </button>
                  ))}
                </div>
              </div>

              {flightMode === "arrange" && (
                <div className="border-2 border-[var(--ink)] p-5 shadow-[4px_4px_0_0_var(--ink)] space-y-4">
                  <h3 className="text-base font-bold uppercase">Datos del vuelo deseado</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      placeholder="Origen (Ciudad o IATA)"
                      value={flightFromDraft}
                      onChange={(e) => setFlightFromDraft(e.target.value)}
                      className={FIELD}
                    />
                    <input
                      placeholder="Destino (Ciudad o IATA)"
                      value={flightToDraft}
                      onChange={(e) => setFlightToDraft(e.target.value)}
                      className={FIELD}
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={flightDepart}
                      onChange={(e) => setFlightDepart(e.target.value)}
                      className={FIELD}
                    />
                    {!flightOneWay && (
                      <input
                        type="date"
                        value={flightReturn}
                        onChange={(e) => setFlightReturn(e.target.value)}
                        className={FIELD}
                      />
                    )}
                  </div>
                  <textarea
                    placeholder="Notas o preferencias sobre los vuelos..."
                    value={flightNotes}
                    onChange={(e) => setFlightNotes(e.target.value)}
                    rows={3}
                    className={FIELD + " w-full"}
                  />
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="border-2 border-[var(--ink)] p-6 shadow-[5px_5px_0_0_var(--ink)] space-y-4">
              <h2 className="text-2xl font-bold uppercase border-b-2 border-[var(--ink)] pb-3">
                Resumen de la reserva
              </h2>
              {quoteError && <p className="text-sm font-bold text-[var(--coral)]">{quoteError}</p>}
              {quote && (
                <div className="space-y-2 text-base">
                  <Row k="Tarifa terrestre" v={money(quote.breakdown.land, quote.currency)} />
                  {quote.breakdown.hotels > 0 && (
                    <Row k="Hoteles" v={money(quote.breakdown.hotels, quote.currency)} />
                  )}
                  {quote.breakdown.addons > 0 && (
                    <Row k="Extras" v={money(quote.breakdown.addons, quote.currency)} />
                  )}
                  {quote.breakdown.flights > 0 && (
                    <Row k="Vuelos" v={money(quote.breakdown.flights, quote.currency)} />
                  )}
                  <div className="pt-3 border-t-2 border-[var(--ink)] font-bold text-lg flex justify-between">
                    <span>Gran Total</span>
                    <span>{money(quote.breakdown.grand_total, quote.currency)}</span>
                  </div>
                  <div className="text-base font-bold text-[var(--coral)] flex justify-between">
                    <span>A pagar ahora</span>
                    <span>{money(quote.breakdown.due_now, quote.currency)}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 6 && (
            <div className="border-2 border-[var(--ink)] p-6 shadow-[5px_5px_0_0_var(--ink)] space-y-5">
              <h2 className="text-2xl font-bold uppercase border-b-2 border-[var(--ink)] pb-3">
                Método de pago
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`p-4 text-left border-2 uppercase font-bold text-sm ${
                    paymentMethod === "card"
                      ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                      : "border-[var(--ink)]/40"
                  }`}
                >
                  Tarjeta de crédito / débito
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank")}
                  className={`p-4 text-left border-2 uppercase font-bold text-sm ${
                    paymentMethod === "bank"
                      ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[2px_2px_0_0_var(--ink)]"
                      : "border-[var(--ink)]/40"
                  }`}
                >
                  Transferencia bancaria
                </button>
              </div>

              {paymentMethod === "card" && (
                <div className="border-2 border-[var(--ink)] p-4 bg-white">
                  <CardElement options={{ style: { base: { fontSize: "16px" } } }} />
                </div>
              )}

              {submitError && <p className="text-sm font-bold text-[var(--coral)]">{submitError}</p>}

              <button
                type="button"
                onClick={submit}
                disabled={submitting || !quote}
                className="w-full border-2 border-[var(--ink)] bg-[var(--coral)] text-white p-4 font-bold uppercase tracking-[0.16em] text-base shadow-[4px_4px_0_0_var(--ink)] disabled:opacity-40"
              >
                {submitting ? "Procesando..." : "Confirmar y pagar"}
              </button>
            </div>
          )}

          {/* nav buttons */}
          <div className="flex justify-between items-center mt-10 pt-6 border-t-2 border-[var(--ink)]">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="border-2 border-[var(--ink)] px-6 py-3 text-sm font-bold uppercase tracking-[0.12em]"
              >
                ← Anterior
              </button>
            ) : <div />}

            {step < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canNext()}
                className="border-2 border-[var(--ink)] bg-[var(--coral)] text-white px-8 py-3 text-sm font-bold uppercase tracking-[0.12em] shadow-[3px_3px_0_0_var(--ink)] disabled:opacity-40"
              >
                Siguiente →
              </button>
            )}
          </div>
        </div>

        {/* side summary panel */}
        <div className="w-full lg:w-96 shrink-0 font-mono">
          <div className="sticky top-6 border-2 border-[var(--ink)] p-6 bg-[var(--paper)] shadow-[6px_6px_0_0_var(--ink)] space-y-4">
            <h3 className="text-xl font-bold uppercase border-b-2 border-[var(--ink)] pb-2">
              {trip.title}
            </h3>

            <div className="text-sm space-y-1.5 text-[var(--ink)]/80">
              <div>Fecha: {startDate || "Por seleccionar"}</div>
              <div>Viajeros: {numPax}</div>
              {selectedPackage && <div>Paquete: {selectedPackage.name}</div>}
              <div>Plan: {paymentPlan === "deposit" ? "Depósito" : "Pago completo"}</div>
            </div>

            {quote && (
              <div className="border-t-2 border-[var(--ink)] pt-4 space-y-2 text-sm">
                <Row k="Gran total" v={money(quote.breakdown.grand_total, quote.currency)} />
                <div className="text-base font-bold text-[var(--coral)] flex justify-between pt-1">
                  <span>A pagar hoy</span>
                  <span>{money(quote.breakdown.due_now, quote.currency)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
