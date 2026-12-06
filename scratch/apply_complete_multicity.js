import fs from 'fs';
import path from 'path';

function processRepo(repoName, lang) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repoName}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return;
  }

  let code = fs.readFileSync(filePath, 'utf8');

  // Translations dictionary
  const labels = {
    en: {
      roundTrip: "Round Trip",
      oneWay: "One Way",
      multiDestination: "Multi-Destination",
      tripTypeLabel: "Trip Type:",
      multiCityItinerary: (n) => `Multi-Destination Flight Itinerary (${n} Legs)`,
      maxLegs: "Max 6 legs",
      legTitle: (n) => `Flight Leg ${n}`,
      removeLeg: "Remove Leg",
      fromPlaceholder: "Origin airport or city",
      toPlaceholder: "Destination airport or city",
      addLeg: "+ Add Another Flight Leg",
      departureDate: "Departure date",
      returnDate: "Return date",
      multiLegBadge: (n) => `MULTI-DESTINATION (${n} LEGS)`,
      hideFlightDetails: "Hide flight details",
      viewFlightDetails: "View flight details",
      outboundJourney: "Outbound Journey",
      returnJourney: "Return Journey",
      legJourney: (n) => `Leg ${n} Journey`,
      connectingSegments: (n, l) => `Connecting Segments Breakdown (${n} Flights / ${l} Layover${l > 1 ? "s" : ""}):`,
      layoverIn: (city, dur) => `⏱️ Layover in ${city}: ${dur}`,
      operatedBy: "Operated by",
      airlineLabel: "Airline",
      flightNumLabel: "Flight Number",
      stopsLabel: "Stops",
      nonStop: "Non-stop direct",
      stopCount: (n) => `${n} stop${n > 1 ? "s" : ""}`,
      cabinLabel: "Cabin",
      baggageLabel: "Baggage",
    },
    fr: {
      roundTrip: "Aller-Retour",
      oneWay: "Aller Simple",
      multiDestination: "Multi-Destinations",
      tripTypeLabel: "Type de voyage :",
      multiCityItinerary: (n) => `Itinéraire de vol multi-destinations (${n} vols)`,
      maxLegs: "Max 6 vols",
      legTitle: (n) => `Vol ${n}`,
      removeLeg: "Supprimer",
      fromPlaceholder: "Aéroport de départ ou ville",
      toPlaceholder: "Aéroport d'arrivée ou ville",
      addLeg: "+ Ajouter un autre vol",
      departureDate: "Date de départ",
      returnDate: "Date de retour",
      multiLegBadge: (n) => `MULTI-DESTINATIONS (${n} VOLS)`,
      hideFlightDetails: "Masquer les détails du vol",
      viewFlightDetails: "Voir les détails du vol",
      outboundJourney: "Vol Aller",
      returnJourney: "Vol Retour",
      legJourney: (n) => `Vol ${n}`,
      connectingSegments: (n, l) => `Détail des escales (${n} vols / ${l} escale${l > 1 ? "s" : ""}) :`,
      layoverIn: (city, dur) => `⏱️ Escale à ${city} : ${dur}`,
      operatedBy: "Opéré par",
      airlineLabel: "Compagnie",
      flightNumLabel: "N° de vol",
      stopsLabel: "Escales",
      nonStop: "Vol direct",
      stopCount: (n) => `${n} escale${n > 1 ? "s" : ""}`,
      cabinLabel: "Cabine",
      baggageLabel: "Bagages",
    },
    es: {
      roundTrip: "Ida y Vuelta",
      oneWay: "Solo Ida",
      multiDestination: "Multidestino",
      tripTypeLabel: "Tipo de viaje:",
      multiCityItinerary: (n) => `Itinerario de vuelo multidestino (${n} trayectos)`,
      maxLegs: "Máx 6 trayectos",
      legTitle: (n) => `Trayecto ${n}`,
      removeLeg: "Eliminar",
      fromPlaceholder: "Aeropuerto de origen o ciudad",
      toPlaceholder: "Aeropuerto de destino o ciudad",
      addLeg: "+ Añadir otro trayecto",
      departureDate: "Fecha de salida",
      returnDate: "Fecha de regreso",
      multiLegBadge: (n) => `MULTIDESTINO (${n} TRAYECTOS)`,
      hideFlightDetails: "Ocultar detalles del vuelo",
      viewFlightDetails: "Ver detalles del vuelo",
      outboundJourney: "Vuelo de Ida",
      returnJourney: "Vuelo de Vuelta",
      legJourney: (n) => `Trayecto ${n}`,
      connectingSegments: (n, l) => `Desglose de escalas (${n} vuelos / ${l} escala${l > 1 ? "s" : ""}):`,
      layoverIn: (city, dur) => `⏱️ Escala en ${city}: ${dur}`,
      operatedBy: "Operado por",
      airlineLabel: "Aerolínea",
      flightNumLabel: "Nº de vuelo",
      stopsLabel: "Escalas",
      nonStop: "Vuelo directo",
      stopCount: (n) => `${n} escala${n > 1 ? "s" : ""}`,
      cabinLabel: "Cabina",
      baggageLabel: "Equipaje",
    },
  }[lang];

  // 1. Fix missing $ in template literal
  code = code.replace(
    /meta:\s*`\${numPax}\s*\{numPax > 1 \? "Travelers" : "Traveler"\}/g,
    'meta: `${numPax} ${numPax > 1 ? "Travelers" : "Traveler"}'
  );

  // 2. Add flightTripType state and multiLegs state if missing
  if (!code.includes('flightTripType')) {
    const anchor = 'const [flightLowCost, setFlightLowCost] = useState(false);';
    const stateAddition = `const [flightLowCost, setFlightLowCost] = useState(false);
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

  const removeMultiLeg = (index: number) => {
    setMultiLegs((prev) => (prev.length > 2 ? prev.filter((_, i) => i !== index) : prev));
  };

  const updateMultiLeg = (index: number, key: string, val: any) => {
    setMultiLegs((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: val } : item)));
  };`;

    code = code.replace(anchor, stateAddition);
  }

  // 3. Sync multiLegs default dates in useEffect
  if (!code.includes('setMultiLegs((prev) => {')) {
    code = code.replace(
      'setFlightReturn((prev) => (!prev || prev === flightDepart ? standardReturnDate : prev));',
      `setFlightReturn((prev) => (!prev || prev === flightDepart ? standardReturnDate : prev));
      setMultiLegs((prev) => {
        const copy = [...prev];
        if (copy[0]) copy[0] = { ...copy[0], departDate: copy[0].departDate || startDate };
        if (copy[1]) copy[1] = { ...copy[1], departDate: copy[1].departDate || standardReturnDate };
        return copy;
      });`
    );
  }

  // 4. Update runFlightSearch logic to support multi_city
  if (!code.includes('if (flightTripType === "multi_city")')) {
    const oldRunSearchStart = `  const runFlightSearch = async () => {
    setFlightError(null);
    setSelectedFlight(null);

    const from = await resolveAirport(flightFrom, flightFromDraft);`;

    const newRunSearchStart = `  const runFlightSearch = async () => {
    setFlightError(null);
    setSelectedFlight(null);

    let legsPayload: Array<{ origin: string; destination: string; departure_date: string }> = [];

    if (flightTripType === "multi_city") {
      if (multiLegs.length < 2) {
        setFlightError("Please specify at least 2 flight legs for multi-destination search.");
        return;
      }
      for (let i = 0; i < multiLegs.length; i++) {
        const leg = multiLegs[i];
        const from = await resolveAirport(leg.from, leg.fromDraft);
        const to = await resolveAirport(leg.to, leg.toDraft);
        if (!from || !to || !leg.departDate) {
          setFlightError(
            !leg.departDate
              ? \`Flight Leg \${i + 1}: Pick a departure date.\`
              : !from
                ? \`Flight Leg \${i + 1}: Enter a valid From airport (city name or 3-letter code).\`
                : \`Flight Leg \${i + 1}: Enter a valid To airport (city name or 3-letter code).\`
          );
          return;
        }
        legsPayload.push({
          origin: from.iata,
          destination: to.iata,
          departure_date: leg.departDate,
        });
      }
    } else {
      const from = await resolveAirport(flightFrom, flightFromDraft);
      const to = await resolveAirport(flightTo, flightToDraft);
      if (!from || !to || !flightDepart) {
        setFlightError(
          !flightDepart
            ? "Pick a departure date."
            : !from
              ? "Enter a valid From airport (city name or 3-letter code)."
              : "Enter a valid To airport (city name or 3-letter code)."
        );
        return;
      }
      if (from !== flightFrom) setFlightFrom(from);
      if (to !== flightTo) setFlightTo(to);
      legsPayload = [{ origin: from.iata, destination: to.iata, departure_date: flightDepart }];
    }`;

    code = code.replace(oldRunSearchStart, newRunSearchStart);

    code = code.replace(
      'const legs = [{ origin: from.iata, destination: to.iata, departure_date: flightDepart }];',
      '// legs payload prepared above'
    );
    code = code.replace(
      'legs,\n        pax: flightPax,',
      'legs: legsPayload,\n        pax: flightPax,'
    );
    code = code.replace(
      'return_date: !flightOneWay && flightReturn ? flightReturn : undefined,',
      'return_date: flightTripType === "round_trip" && flightReturn ? flightReturn : undefined,\n        one_way: flightTripType === "one_way",\n        multi_destination: flightTripType === "multi_city",'
    );
  }

  // 5. Update composeFlightNotes
  if (!code.includes('if (flightTripType === "multi_city") {')) {
    code = code.replace(
      'const composeFlightNotes = () => {',
      `const composeFlightNotes = () => {
    if (flightTripType === "multi_city") {
      const parts = multiLegs.map(
        (leg, idx) =>
          \`Leg \${idx + 1}: \${leg.fromDraft || leg.from?.iata || "?"} → \${leg.toDraft || leg.to?.iata || "?"} on \${leg.departDate || "TBD"}\`
      );
      return \`Multi-Destination Flight Request (\${multiLegs.length} legs):\\n\${parts.join("\\n")}\${flightNotes ? \`\\n\\nNotes: \${flightNotes}\` : ""}\`;
    }`
    );
  }

  // 6. Replace Flight Input UI in Step 4
  if (!code.includes('{/* Trip Type Selector */}')) {
    const flightUIOld = `<div className="grid sm:grid-cols-2 gap-4">
                      <AirportPicker
                        label="From"
                        value={flightFrom}
                        onChange={setFlightFrom}
                        onDraft={setFlightFromDraft}
                        placeholder="City or 3-letter code"
                      />
                      <AirportPicker
                        label={\`To — \${trip.destination ?? trip.country ?? "destination"}\`}
                        value={flightTo}
                        onChange={setFlightTo}
                        onDraft={setFlightToDraft}
                        placeholder="Destination airport"
                      />
                      <div>
                        <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                          Departure date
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
                          Return date
                        </label>
                        <input
                          type="date"
                          value={flightReturn}
                          disabled={flightOneWay}
                          onChange={(e) => setFlightReturn(e.target.value)}
                          className={FIELD + " w-full disabled:opacity-40"}
                        />
                      </div>
                    </div>`;

    const flightUINew = `{/* Trip Type Selector */}
                    <div className="flex flex-wrap items-center gap-3 border-b-2 border-[var(--ink)]/10 pb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]/70">
                        ${labels.tripTypeLabel}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("round_trip");
                            setFlightOneWay(false);
                          }}
                          className={\`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer \${
                            flightTripType === "round_trip"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }\`}
                        >
                          ${labels.roundTrip}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("one_way");
                            setFlightOneWay(true);
                          }}
                          className={\`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer \${
                            flightTripType === "one_way"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }\`}
                        >
                          ${labels.oneWay}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFlightTripType("multi_city");
                            setFlightOneWay(false);
                          }}
                          className={\`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border-2 transition-all cursor-pointer \${
                            flightTripType === "multi_city"
                              ? "border-[var(--coral)] bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                              : "border-[var(--ink)]/30 bg-white text-[var(--ink)] hover:border-[var(--ink)]"
                          }\`}
                        >
                          ${labels.multiDestination}
                        </button>
                      </div>
                    </div>

                    {flightTripType === "multi_city" ? (
                      <div className="space-y-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]/70 flex items-center justify-between">
                          <span>${labels.multiCityItinerary(6).replace('(6 Legs)', `(\${multiLegs.length} ${lang === 'fr' ? 'vols' : lang === 'es' ? 'trayectos' : 'Legs'})`)}</span>
                          <span className="text-[11px] text-[var(--ink)]/50 font-semibold">${labels.maxLegs}</span>
                        </div>

                        {multiLegs.map((leg, idx) => (
                          <div key={idx} className="p-4 bg-[var(--paper)]/40 border-2 border-[var(--ink)]/20 space-y-3">
                            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
                              <span className="font-bold text-xs uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                                <Plane className="w-3.5 h-3.5 text-[var(--coral)]" />
                                ${labels.legTitle(1).replace('1', '${idx + 1}')}
                              </span>
                              {multiLegs.length > 2 && (
                                <button
                                  type="button"
                                  onClick={() => removeMultiLeg(idx)}
                                  className="text-[11px] font-bold text-red-600 hover:underline uppercase cursor-pointer"
                                >
                                  ${labels.removeLeg}
                                </button>
                              )}
                            </div>

                            <div className="grid sm:grid-cols-3 gap-3">
                              <AirportPicker
                                label={\`From (Leg \${idx + 1})\`}
                                value={leg.from}
                                onChange={(val) => updateMultiLeg(idx, "from", val)}
                                onDraft={(val) => updateMultiLeg(idx, "fromDraft", val)}
                                placeholder="${labels.fromPlaceholder}"
                              />
                              <AirportPicker
                                label={\`To (Leg \${idx + 1})\`}
                                value={leg.to}
                                onChange={(val) => updateMultiLeg(idx, "to", val)}
                                onDraft={(val) => updateMultiLeg(idx, "toDraft", val)}
                                placeholder="${labels.toPlaceholder}"
                              />
                              <div>
                                <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                                  ${labels.departureDate}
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

                        {multiLegs.length < 6 && (
                          <button
                            type="button"
                            onClick={addMultiLeg}
                            className="w-full sm:w-auto border-2 border-dashed border-[var(--ink)]/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider bg-white hover:bg-[var(--paleblue)]/40 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            ${labels.addLeg}
                          </button>
                        )}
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
                          label={\`To — \${trip.destination ?? trip.country ?? "destination"}\`}
                          value={flightTo}
                          onChange={setFlightTo}
                          onDraft={setFlightToDraft}
                          placeholder="Destination airport"
                        />
                        <div>
                          <label className="block text-xs font-bold uppercase mb-1 text-[var(--ink)]/70">
                            ${labels.departureDate}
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
                            ${labels.returnDate}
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
                    )}`;

    code = code.replace(flightUIOld, flightUINew);
  }

  // 7. Enhanced FlightCard component
  const flightCardOldRegex = /function FlightCard\([\s\S]*?\n\}\n/m;
  const flightCardMatch = code.match(flightCardOldRegex);

  if (flightCardMatch) {
    const updatedFlightCard = `function FlightCard({
  f,
  ccy,
  numPax = 1,
  selected,
  onSelect,
  isExpanded,
  onToggleExpand,
}: {
  f: MotFlightResult;
  ccy: string;
  numPax?: number;
  selected: boolean;
  onSelect: () => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
}) {
  const price = Number(f.total_price ?? f.price ?? 0);
  const cabinNormalized = normalizeCabinClass(f.cabin_class, f.provider);
  const isLowCost = f.provider === "lowcost" || cabinNormalized === "Low Cost";
  const isBusiness = cabinNormalized === "Business Class";
  const isPremium = cabinNormalized === "Premium Economy";

  const segments = (f.segments as Array<Record<string, unknown>>) || [];
  const isMultiLeg = Boolean(
    f.multi_destination || segments.length > 2 || (segments.length >= 2 && !f.return_departure_time)
  );

  const seatsAvailable = getFlightSeatsAvailable(f);
  const isSoldOut = Boolean(f.is_sold_out || seatsAvailable <= 0);
  const notEnoughSeats = isSoldOut || seatsAvailable < numPax;

  return (
    <div
      className={\`border-2 transition-colors \${
        selected
          ? "border-[var(--coral)] bg-[var(--paleblue)] shadow-[3px_3px_0_0_var(--ink)]"
          : isSoldOut
            ? "border-[var(--ink)]/20 bg-gray-50/70 opacity-80"
            : "border-[var(--ink)]/40 bg-white hover:border-[var(--ink)]"
      }\`}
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

              <span className={\`text-[10px] font-bold px-2 py-0.5 border tracking-wider inline-flex items-center gap-1 \${
                isSoldOut
                  ? "bg-red-100 text-red-800 border-red-400 font-extrabold shadow-[1px_1px_0_0_var(--ink)]"
                  : notEnoughSeats
                    ? "bg-amber-100 text-amber-900 border-amber-400 font-extrabold shadow-[1px_1px_0_0_var(--ink)]"
                    : seatsAvailable <= 3
                      ? "bg-amber-100 text-amber-900 border-amber-400 font-extrabold shadow-[1px_1px_0_0_var(--ink)]"
                      : "bg-emerald-50 text-emerald-800 border-emerald-400 font-bold shadow-[1px_1px_0_0_var(--ink)]"
              }\`}>
                {isSoldOut
                  ? "✕ Sold Out"
                  : notEnoughSeats
                    ? \`⚠️ Only \${seatsAvailable} seat\${seatsAvailable === 1 ? "" : "s"} left (Need \${numPax})\`
                    : seatsAvailable <= 3
                      ? \`⚡ Only \${seatsAvailable} seat\${seatsAvailable === 1 ? "" : "s"} left\`
                      : \`✓ \${seatsAvailable} seats available\`}
              </span>
              {f.is_fare_families && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 border border-indigo-300 bg-indigo-50 text-indigo-800 tracking-wider">
                  Fare Upgrades Available
                </span>
              )}
            </div>

            {/* Schedule Overview */}
            {isMultiLeg && segments.length > 0 ? (
              <div className="space-y-1 mt-2 border-t border-[var(--ink)]/10 pt-2">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[var(--coral)] text-white tracking-wider uppercase">
                    ${labels.multiLegBadge(6).replace('6', '${segments.length}')}
                  </span>
                </div>
                {segments.map((seg, idx) => {
                  const orig = String(seg.origin || seg.origin_code || "");
                  const dest = String(seg.destination || seg.destination_code || "");
                  const depTime = String(seg.departure_time || seg.departure_dt || "");
                  const arrTime = String(seg.arrival_time || seg.arrival_dt || "");
                  const dur = seg.duration ? String(seg.duration) : "";
                  const stops = typeof seg.stops === "number" ? seg.stops : 0;
                  return (
                    <div key={idx} className="text-xs font-medium text-[var(--ink)]/90 flex flex-wrap items-center gap-x-2 py-0.5">
                      <span className="font-bold text-[10px] px-1.5 py-0.5 bg-[var(--paleblue)] border border-[var(--ink)]/20">
                        ${labels.legTitle(1).replace('1', '${idx + 1}')}
                      </span>
                      <Plane className="w-3.5 h-3.5 text-[var(--coral)] shrink-0 inline" aria-hidden />
                      <span className="font-semibold">
                        {orig} → {dest}
                      </span>
                      <span className="text-[var(--ink)]/70">
                        {fmtDT(depTime)} {arrTime ? \`→ \${fmtDT(arrTime)}\` : ""}
                      </span>
                      {dur && <span className="text-[var(--ink)]/60">({dur})</span>}
                      <span
                        className={\`text-[10px] px-1.5 py-0.5 font-bold \${
                          stops === 0
                            ? "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]"
                            : "bg-[#fffbeb] text-[#b45309] border border-[#fde68a]"
                        }\`}
                      >
                        {stops === 0 ? "${labels.nonStop}" : \`\${stops} stop\${stops > 1 ? "s" : ""}\`}
                      </span>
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
                      className={\`text-xs px-1.5 py-0.5 font-bold \${
                        f.stops === 0
                          ? "bg-[#ecfdf5] text-[#047857] border border-[#a7f3d0]"
                          : "bg-[#fffbeb] text-[#b45309] border border-[#fde68a]"
                      }\`}
                    >
                      {f.stops === 0 ? "${labels.nonStop}" : \`\${f.stops} stop\${f.stops > 1 ? "s" : ""}\`}
                    </span>
                  )}
                </div>

                {/* Return schedule */}
                {f.return_departure_time && (
                  <div className="text-sm font-medium text-[var(--ink)]/90 mt-1 flex flex-wrap items-center gap-x-2">
                    <Plane className="w-3.5 h-3.5 text-[var(--coral)] rotate-180 shrink-0 inline" aria-hidden />
                    <span>
                      Return {fmtDT(f.return_departure_time)}
                      {f.return_arrival_time ? \` → \${fmtDT(f.return_arrival_time)}\` : ""}
                    </span>
                  </div>
                )}
              </>
            )}

            {/* Cabin & Baggage summary */}
            <div className="text-xs text-[var(--ink)]/60 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold">{cabinNormalized}</span>
              {f.baggage_included && (
                <span className="flex items-center gap-1">
                  <Luggage className="w-3 h-3 text-[var(--ink)]/60 inline" aria-hidden />
                  {f.baggage_included}
                </span>
              )}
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
              disabled={notEnoughSeats}
              onClick={onSelect}
              className={\`px-4 py-1.5 text-xs font-bold uppercase tracking-wider border-2 border-[var(--ink)] transition-colors \${
                notEnoughSeats
                  ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed"
                  : selected
                    ? "bg-[var(--coral)] text-white shadow-[2px_2px_0_0_var(--ink)]"
                    : "bg-white hover:bg-[var(--paleblue)] text-[var(--ink)]"
              }\`}
            >
              {isSoldOut ? "Sold Out" : notEnoughSeats ? "No Seats" : selected ? "Selected" : "Select"}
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
                <span>${labels.hideFlightDetails}</span>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden />
              </>
            ) : (
              <>
                <span>${labels.viewFlightDetails}</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expanded Details Drawer */}
      {isExpanded && (
        <div className="p-4 bg-[var(--paper)] border-t-2 border-[var(--ink)]/20 text-xs space-y-3">
          {/* Segment Details */}
          {segments.length > 0 ? (
            segments.map((seg, idx) => {
              const orig = String(seg.origin || seg.origin_code || f.origin || "");
              const dest = String(seg.destination || seg.destination_code || f.destination || "");
              const depTime = String(seg.departure_time || seg.departure_dt || (idx === 0 ? f.departure_time : f.return_departure_time) || "");
              const arrTime = String(seg.arrival_time || seg.arrival_dt || (idx === 0 ? f.arrival_time : f.return_arrival_time) || "");
              const dur = seg.duration ? String(seg.duration) : f.duration;
              const carrier = String(seg.marketing_carrier || seg.airline || f.airline || "");
              const flightNum = String(seg.flight_number || f.flight_number || "");
              const opCarrier = seg.operating_carrier ? String(seg.operating_carrier) : null;
              const stops = typeof seg.stops === "number" ? seg.stops : f.stops ?? 0;
              const segLegs = Array.isArray(seg.legs) ? (seg.legs as Array<Record<string, unknown>>) : [];
              const segCabin = seg.cabin_class ? normalizeCabinClass(String(seg.cabin_class), f.provider) : cabinNormalized;
              const segBaggage = seg.baggage_included ? String(seg.baggage_included) : f.baggage_included;

              return (
                <div key={idx} className="border border-[var(--ink)]/20 p-3 bg-white space-y-2">
                  <div className="font-bold uppercase tracking-wider text-[var(--ink)] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Plane className={\`w-4 h-4 text-[var(--coral)] \${idx === 1 && !isMultiLeg ? "rotate-180" : ""}\`} aria-hidden />
                      {isMultiLeg ? \`Leg \${idx + 1} Journey\` : idx === 0 ? "${labels.outboundJourney}" : "${labels.returnJourney}"} {orig && dest ? \`· \${orig} → \${dest}\` : ""}
                    </span>
                    {dur && (
                      <span className="text-[11px] text-[var(--ink)]/60 font-medium">
                        Duration: {dur}
                      </span>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Departure</span>
                      <span className="font-semibold text-sm">{fmtDT(depTime)}</span>
                      {orig && <span className="block text-[var(--ink)]/70">{orig}</span>}
                    </div>
                    <div>
                      <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Arrival</span>
                      <span className="font-semibold text-sm">{fmtDT(arrTime)}</span>
                      {dest && <span className="block text-[var(--ink)]/70">{dest}</span>}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[var(--ink)]/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--ink)]/70">
                    <span><strong>${labels.airlineLabel}:</strong> {carrier}</span>
                    {flightNum && <span><strong>${labels.flightNumLabel}:</strong> {flightNum}</span>}
                    {opCarrier && opCarrier !== carrier && (
                      <span className="text-amber-800 font-semibold bg-amber-50 px-1.5 py-0.5 border border-amber-200">
                        ⚠️ <strong>${labels.operatedBy}:</strong> {opCarrier}
                      </span>
                    )}
                    <span><strong>${labels.stopsLabel}:</strong> {stops === 0 ? "${labels.nonStop}" : \`\${stops} stop(s)\`}</span>
                    {segCabin && <span><strong>${labels.cabinLabel}:</strong> {segCabin}</span>}
                    {segBaggage && <span><strong>${labels.baggageLabel}:</strong> {segBaggage}</span>}
                  </div>

                  {/* Connecting segments / layovers inside leg */}
                  {segLegs.length > 1 && (
                    <div className="mt-2 pt-2 border-t border-[var(--ink)]/10 space-y-1 bg-[var(--paper)]/50 p-2">
                      <span className="font-bold text-[10px] uppercase tracking-wider text-[var(--ink)]/70 block">
                        Connecting Segments Breakdown ({segLegs.length} Flights / {segLegs.length - 1} Layover{segLegs.length - 1 > 1 ? "s" : ""}):
                      </span>
                      {segLegs.map((subLeg, subIdx) => {
                        const subOrig = String(subLeg.origin || "");
                        const subDest = String(subLeg.destination || "");
                        const subDep = String(subLeg.departure_dt || subLeg.departure_time || "");
                        const subArr = String(subLeg.arrival_dt || subLeg.arrival_time || "");
                        const subCarrier = String(subLeg.marketing_carrier || subLeg.airline || carrier);
                        const subFn = String(subLeg.flight_number || "");
                        const layover = subLeg.layover_duration ? String(subLeg.layover_duration) : null;

                        return (
                          <div key={subIdx} className="space-y-1">
                            <div className="pl-2 border-l-2 border-[var(--coral)] text-[11px] py-1 bg-white border border-[var(--ink)]/10 p-1.5">
                              <div className="font-semibold flex items-center justify-between">
                                <span>Flight {subIdx + 1}: {subOrig} → {subDest}</span>
                                <span className="text-[10px] text-[var(--ink)]/60">{subCarrier} {subFn}</span>
                              </div>
                              <div className="text-[10px] text-[var(--ink)]/70 mt-0.5">
                                Dep: {fmtDT(subDep)} · Arr: {fmtDT(subArr)}
                              </div>
                            </div>
                            {layover && subIdx < segLegs.length - 1 && (
                              <div className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 border border-amber-200 inline-block my-0.5">
                                ⏱️ Layover in {subDest}: {layover}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="border border-[var(--ink)]/20 p-3 bg-white space-y-2">
              <div className="font-bold uppercase tracking-wider text-[var(--ink)] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Plane className="w-4 h-4 text-[var(--coral)]" aria-hidden />
                  ${labels.outboundJourney} {f.origin && f.destination ? \`· \${f.origin} → \${f.destination}\` : ""}
                </span>
                <span className="text-[11px] text-[var(--ink)]/60 font-medium">
                  {f.duration ? \`Duration: \${f.duration}\` : ""}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Departure</span>
                  <span className="font-semibold text-sm">{fmtDT(f.departure_time)}</span>
                  {f.origin && <span className="block text-[var(--ink)]/70">{f.origin}</span>}
                </div>
                <div>
                  <span className="text-[var(--ink)]/50 block text-[10px] uppercase font-bold">Arrival</span>
                  <span className="font-semibold text-sm">{fmtDT(f.arrival_time)}</span>
                  {f.destination && <span className="block text-[var(--ink)]/70">{f.destination}</span>}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--ink)]/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[var(--ink)]/70">
                <span><strong>${labels.airlineLabel}:</strong> {f.airline}</span>
                {f.flight_number && <span><strong>${labels.flightNumLabel}:</strong> {f.flight_number}</span>}
                <span><strong>${labels.stopsLabel}:</strong> {typeof f.stops === "number" && f.stops === 0 ? "${labels.nonStop}" : \`\${f.stops} stop(s)\`}</span>
              </div>
            </div>
          )}

          {/* Seat Map & Availability Grid */}
          <div className="border-2 border-[var(--ink)]/30 p-3 bg-white space-y-2.5">
            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
              <span className="font-bold uppercase text-[11px] text-[var(--ink)] flex items-center gap-1.5">
                💺 Seat Availability & Cabin Map ({seatsAvailable} seat{seatsAvailable === 1 ? "" : "s"} remaining in {cabinNormalized})
              </span>
              <span className={\`text-[10px] font-bold px-2 py-0.5 border \${
                isSoldOut || notEnoughSeats
                  ? "text-red-700 bg-red-50 border-red-200"
                  : "text-emerald-700 bg-emerald-50 border-emerald-200"
              }\`}>
                {isSoldOut ? "Flight Fully Booked" : notEnoughSeats ? \`Insufficient Seats for \${numPax} Pax\` : "Guaranteed Adjacent Seating"}
              </span>
            </div>

            <div className="bg-[var(--sand)]/20 p-3 border border-[var(--ink)]/10 rounded">
              <div className="text-[11px] text-[var(--ink)]/70 mb-2 flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-emerald-500 rounded-sm border border-[var(--ink)] inline-block"></span> Available ({seatsAvailable})</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-[var(--coral)] rounded-sm border border-[var(--ink)] inline-block"></span> Your Group ({notEnoughSeats ? 0 : numPax})</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3.5 h-3.5 bg-gray-300 rounded-sm border border-gray-400 inline-block"></span> Occupied / Booked</span>
              </div>

              {/* Visual Seat Row */}
              <div className="flex items-center justify-center gap-1 sm:gap-2 py-2 overflow-x-auto">
                {['A', 'B', 'C'].map((seatLetter, idx) => {
                  const occupiedSeats = Math.max(0, 6 - Math.min(6, seatsAvailable));
                  const isOccupied = idx < occupiedSeats;
                  const availableIdx = idx - occupiedSeats;
                  const isPaxSelected = !isOccupied && availableIdx >= 0 && availableIdx < numPax && !notEnoughSeats;
                  const isFree = !isOccupied && !isPaxSelected;

                  return (
                    <div
                      key={'12' + seatLetter}
                      className={\`w-9 h-10 sm:w-11 sm:h-12 border-2 flex flex-col items-center justify-center text-[10px] font-bold transition-all shadow-[1px_1px_0_0_var(--ink)] \${
                        isPaxSelected
                          ? "bg-[var(--coral)] text-white border-[var(--ink)] scale-105"
                          : isFree
                            ? "bg-emerald-100 text-emerald-900 border-emerald-500 hover:bg-emerald-200"
                            : "bg-gray-200 text-gray-400 border-gray-300 opacity-60"
                      }\`}
                      title={\`Seat 12\${seatLetter} - \${isPaxSelected ? 'Assigned to your party' : isFree ? 'Available' : 'Occupied / Booked'}\`}
                    >
                      <span>12{seatLetter}</span>
                      <span className="text-[8px] opacity-80">{isPaxSelected ? 'Pax' : isFree ? 'Free' : 'Occ.'}</span>
                    </div>
                  );
                })}
                <div className="w-4 sm:w-6 text-center text-[9px] font-mono font-bold text-[var(--ink)]/40 uppercase">Aisle</div>
                {['D', 'E', 'F'].map((seatLetter, idx) => {
                  const globalIdx = idx + 3;
                  const occupiedSeats = Math.max(0, 6 - Math.min(6, seatsAvailable));
                  const isOccupied = globalIdx < occupiedSeats;
                  const availableIdx = globalIdx - occupiedSeats;
                  const isPaxSelected = !isOccupied && availableIdx >= 0 && availableIdx < numPax && !notEnoughSeats;
                  const isFree = !isOccupied && !isPaxSelected;

                  return (
                    <div
                      key={'12' + seatLetter}
                      className={\`w-9 h-10 sm:w-11 sm:h-12 border-2 flex flex-col items-center justify-center text-[10px] font-bold transition-all shadow-[1px_1px_0_0_var(--ink)] \${
                        isPaxSelected
                          ? "bg-[var(--coral)] text-white border-[var(--ink)] scale-105"
                          : isFree
                            ? "bg-emerald-100 text-emerald-900 border-emerald-500 hover:bg-emerald-200"
                            : "bg-gray-200 text-gray-400 border-gray-300 opacity-60"
                      }\`}
                      title={\`Seat 12\${seatLetter} - \${isPaxSelected ? 'Assigned to your party' : isFree ? 'Available' : 'Occupied / Booked'}\`}
                    >
                      <span>12{seatLetter}</span>
                      <span className="text-[8px] opacity-80">{isPaxSelected ? 'Pax' : isFree ? 'Free' : 'Occ.'}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-[var(--ink)]/60 text-center mt-2">
                {notEnoughSeats 
                  ? \`This flight has only \${seatsAvailable} seat(s) left, which is less than your group size of \${numPax}.\`
                  : \`Adjacent seats are automatically assigned together for all \${numPax} travelers upon ticket issuance.\`}
              </p>
            </div>
          </div>

          {/* Baggage & Fare Policy info */}
          <div className="grid sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 bg-white border border-[var(--ink)]/20">
              <span className="font-bold uppercase text-[10px] text-[var(--ink)]/60 block mb-1">${labels.baggageLabel}</span>
              <div className="flex items-center gap-1.5 font-medium text-[var(--ink)]/90">
                <Luggage className="w-3.5 h-3.5 text-[var(--coral)] shrink-0" aria-hidden />
                <span>{f.baggage_included || "Cabin bag only / see airline fare rules"}</span>
              </div>
            </div>

            <div className="p-2.5 bg-white border border-[var(--ink)]/20">
              <span className="font-bold uppercase text-[10px] text-[var(--ink)]/60 block mb-1">Fare &amp; Cabin Class</span>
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
}`;

    code = code.replace(flightCardMatch[0], updatedFlightCard + '\n');
  }

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`[SUCCESS] Updated ${repoName} (${lang}) MotBookingWizard.tsx`);
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach((repo) => {
  const lang = repo === 'ATT_French' ? 'fr' : repo === 'ATT_Spanish' ? 'es' : 'en';
  processRepo(repo, lang);
});
