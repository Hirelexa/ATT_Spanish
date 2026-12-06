import fs from 'fs';

function updateMotBookingWizard(repo, lang) {
  const filePath = 'C:/Users/HP/Documents/GitHub/' + repo + '/src/components/site/MotBookingWizard.tsx';
  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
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
    }
  }[lang];

  // 1. Add state fields if not present
  if (!code.includes('flightTripType')) {
    const targetStateAnchor = 'const [flightLowCost, setFlightLowCost] = useState(false);';
    const newStateCode = `const [flightLowCost, setFlightLowCost] = useState(false);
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

    code = code.replace(targetStateAnchor, newStateCode);
  }

  // 2. Sync startDate effect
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

  // 3. Update runFlightSearch to support multi_city
  if (!code.includes('if (flightTripType === "multi_city")')) {
    const oldRunSearchStart = '  const runFlightSearch = async () => {\n    setFlightError(null);\n    setSelectedFlight(null);\n\n    const from = await resolveAirport(flightFrom, flightFromDraft);';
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

  // 4. Update composeFlightNotes
  if (!code.includes('if (flightTripType === "multi_city")')) {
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

  // 5. Update Flight UI in Step 4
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
                          <span>Multi-Destination Flight Itinerary ({multiLegs.length} Legs)</span>
                          <span className="text-[11px] text-[var(--ink)]/50 font-semibold">${labels.maxLegs}</span>
                        </div>

                        {multiLegs.map((leg, idx) => (
                          <div key={idx} className="p-4 bg-[var(--paper)]/40 border-2 border-[var(--ink)]/20 space-y-3">
                            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
                              <span className="font-bold text-xs uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                                <Plane className="w-3.5 h-3.5 text-[var(--coral)]" />
                                Flight Leg {idx + 1}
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
                      </div>
                    )}`;

    code = code.replace(flightUIOld, flightUINew);
  }

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(repo + ': Updated MotBookingWizard.tsx for Multi-Destination Flight search.');
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach((repo) => {
  const lang = repo === 'ATT_French' ? 'fr' : repo === 'ATT_Spanish' ? 'es' : 'en';
  updateMotBookingWizard(repo, lang);
});
