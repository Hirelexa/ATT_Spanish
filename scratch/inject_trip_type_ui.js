import fs from 'fs';

function updateUIInRepo(repoName, lang) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repoName}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return;
  }

  let code = fs.readFileSync(filePath, 'utf8');

  const labels = {
    en: {
      tripTypeLabel: "Trip Type:",
      roundTrip: "Round Trip",
      oneWay: "One Way",
      multiDestination: "Multi-Destination",
      multiCityItinerary: "Multi-Destination Flight Itinerary",
      legUnit: "Legs",
      maxLegs: "Max 6 legs",
      legTitle: "Flight Leg",
      removeLeg: "Remove Leg",
      fromPlaceholder: "Origin airport or city",
      toPlaceholder: "Destination airport or city",
      addLeg: "+ Add Another Flight Leg",
      departureDate: "Departure date",
      returnDate: "Return date",
    },
    fr: {
      tripTypeLabel: "Type de voyage :",
      roundTrip: "Aller-Retour",
      oneWay: "Aller Simple",
      multiDestination: "Multi-Destinations",
      multiCityItinerary: "Itinéraire de vol multi-destinations",
      legUnit: "vols",
      maxLegs: "Max 6 vols",
      legTitle: "Vol",
      removeLeg: "Supprimer",
      fromPlaceholder: "Aéroport de départ ou ville",
      toPlaceholder: "Aéroport d'arrivée ou ville",
      addLeg: "+ Ajouter un autre vol",
      departureDate: "Date de départ",
      returnDate: "Date de retour",
    },
    es: {
      tripTypeLabel: "Tipo de viaje:",
      roundTrip: "Ida y Vuelta",
      oneWay: "Solo Ida",
      multiDestination: "Multidestino",
      multiCityItinerary: "Itinerario de vuelo multidestino",
      legUnit: "trayectos",
      maxLegs: "Máx 6 trayectos",
      legTitle: "Trayecto",
      removeLeg: "Eliminar",
      fromPlaceholder: "Aeropuerto de origen o ciudad",
      toPlaceholder: "Aeropuerto de destino o ciudad",
      addLeg: "+ Añadir otro trayecto",
      departureDate: "Fecha de salida",
      returnDate: "Fecha de regreso",
    },
  }[lang];

  // Pattern matching the inputs inside step 4 flightNeeded div
  const targetPattern = /<div className="p-5 space-y-5">\s*<div className="grid sm:grid-cols-2 gap-4">[\s\S]*?<\/div>\s*<\/div>\s*{\/\* passengers \*\//m;

  const replacementCode = `<div className="p-5 space-y-5">
                    {/* Trip Type Selector */}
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
                          <span>${labels.multiCityItinerary} ({multiLegs.length} ${labels.legUnit})</span>
                          <span className="text-[11px] text-[var(--ink)]/50 font-semibold">${labels.maxLegs}</span>
                        </div>

                        {multiLegs.map((leg, idx) => (
                          <div key={idx} className="p-4 bg-[var(--paper)]/40 border-2 border-[var(--ink)]/20 space-y-3">
                            <div className="flex items-center justify-between border-b border-[var(--ink)]/10 pb-2">
                              <span className="font-bold text-xs uppercase tracking-wider text-[var(--ink)] flex items-center gap-1.5">
                                <Plane className="w-3.5 h-3.5 text-[var(--coral)]" />
                                ${labels.legTitle} {idx + 1}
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
                    )}

                    {/* passengers */}`;

  if (targetPattern.test(code)) {
    code = code.replace(targetPattern, replacementCode);

    // Also update One-Way checkbox onClick handler to sync with tripType
    code = code.replace(
      'onChange={(e) => setFlightOneWay(e.target.checked)}',
      `onChange={(e) => {
                          setFlightOneWay(e.target.checked);
                          setFlightTripType(e.target.checked ? "one_way" : "round_trip");
                        }}`
    );

    fs.writeFileSync(filePath, code, 'utf8');
    console.log(`[SUCCESS] Injected Trip Type UI into ${repoName}`);
  } else {
    console.error(`[ERROR] Pattern targetPattern not matched in ${repoName}`);
  }
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach((repo) => {
  const lang = repo === 'ATT_French' ? 'fr' : repo === 'ATT_Spanish' ? 'es' : 'en';
  updateUIInRepo(repo, lang);
});
