import fs from 'fs';

function fixLegsInRepo(repoName, lang) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repoName}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return;
  }

  let code = fs.readFileSync(filePath, 'utf8');

  // Match the runFlightSearch function block
  const oldRunSearchRegex = /const runFlightSearch = async \(\) => \{[\s\S]*?setFlightLoading\(true\);[\s\S]*?const res = await searchMotFlights\(\{[\s\S]*?\}\);/m;

  const newRunSearchCode = `const runFlightSearch = async () => {
    setFlightError(null);
    setSelectedFlight(null);

    let legsPayload: Array<{ origin: string; destination: string; departure_date: string }> = [];

    if (flightTripType === "multi_city") {
      if (multiLegs.length < 2) {
        setFlightError(
          "${lang === "fr" ? "Veuillez spécifier au moins 2 vols pour la recherche multi-destinations." : lang === "es" ? "Por favor, especifique al menos 2 trayectos para la búsqueda multidestino." : "Please specify at least 2 flight legs for multi-destination search."}"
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
              ? \`${lang === "fr" ? "Vol \${i + 1} : Choisissez une date de départ." : lang === "es" ? "Trayecto \${i + 1}: Elija una fecha de salida." : "Flight Leg \${i + 1}: Pick a departure date."}\`
              : !from
                ? \`${lang === "fr" ? "Vol \${i + 1} : Entrez un aéroport de départ valide." : lang === "es" ? "Trayecto \${i + 1}: Introduzca un aeropuerto de origen válido." : "Flight Leg \${i + 1}: Enter a valid From airport."}\`
                : \`${lang === "fr" ? "Vol \${i + 1} : Entrez un aéroport d'arrivée valide." : lang === "es" ? "Trayecto \${i + 1}: Introduzca un aeropuerto de destino válido." : "Flight Leg \${i + 1}: Enter a valid To airport."}\`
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
            ? "${lang === "fr" ? "Choisissez une date de départ." : lang === "es" ? "Elija una fecha de salida." : "Pick a departure date."}"
            : !from
              ? "${lang === "fr" ? "Entrez un aéroport de départ valide." : lang === "es" ? "Introduzca un aeropuerto de origen válido." : "Enter a valid From airport."}"
              : "${lang === "fr" ? "Entrez un aéroport d'arrivée valide." : lang === "es" ? "Introduzca un aeropuerto de destino válido." : "Enter a valid To airport."}"
        );
        return;
      }
      if (from !== flightFrom) setFlightFrom(from);
      if (to !== flightTo) setFlightTo(to);
      legsPayload = [{ origin: from.iata, destination: to.iata, departure_date: flightDepart }];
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
        cabin_class: flightCabinPref !== "ALL" ? flightCabinPref : undefined,
      });`;

  if (oldRunSearchRegex.test(code)) {
    code = code.replace(oldRunSearchRegex, newRunSearchCode);
    fs.writeFileSync(filePath, code, 'utf8');
    console.log(`[SUCCESS] Fixed runFlightSearch in ${repoName}`);
  } else {
    console.error(`[ERROR] Could not match runFlightSearch in ${repoName}`);
  }
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach((repo) => {
  const lang = repo === 'ATT_French' ? 'fr' : repo === 'ATT_Spanish' ? 'es' : 'en';
  fixLegsInRepo(repo, lang);
});
