import fs from 'fs';

function updateWizard(repoName, lang) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repoName}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    return;
  }

  let code = fs.readFileSync(filePath, 'utf8');

  // 1. Update Step 6 Review summary for flights to handle multi-segment display
  const oldReviewFlightPattern = /\{flightMode === "recommended" && selectedFlight && \([\s\S]*?<div className="grid sm:grid-cols-2 gap-3 text-xs">[\s\S]*?<\/div>\s*\)\}/m;

  const newReviewFlightCode = `{flightMode === "recommended" && selectedFlight && (
                  <div className="border-2 border-[var(--ink)]/20 p-4 bg-[var(--paper)]/40 text-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ink)]/10 pb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base uppercase text-[var(--ink)]">{selectedFlight.airline}</span>
                        {selectedFlight.flight_number && <span className="text-xs font-semibold text-[var(--ink)]/70">· {selectedFlight.flight_number}</span>}
                        {selectedFlight.cabin_class && (
                          <span className="px-2 py-0.5 font-bold text-[10px] bg-[var(--ink)] text-white tracking-wider uppercase">
                            {selectedFlight.cabin_class}
                          </span>
                        )}
                        {typeof selectedFlight.stops === "number" && (
                          <span className="px-1.5 py-0.5 font-bold text-[10px] bg-[var(--paleblue)] border border-[var(--ink)]/30">
                            {selectedFlight.stops === 0 ? "${lang === 'fr' ? 'Vol direct' : lang === 'es' ? 'Vuelo directo' : 'Non-stop direct'}" : \`\${selectedFlight.stops} ${lang === 'fr' ? 'escale(s)' : lang === 'es' ? 'escala(s)' : 'stop(s)'}\`}
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-base text-[var(--coral)]">
                        {money(Number(selectedFlight.total_price ?? selectedFlight.price ?? 0), selectedFlight.currency ?? trip.currency)}
                      </span>
                    </div>

                    {Array.isArray(selectedFlight.segments) && (selectedFlight.segments as Array<Record<string, unknown>>).length > 0 ? (
                      <div className="space-y-2">
                        {(selectedFlight.segments as Array<Record<string, unknown>>).map((seg, idx) => (
                          <div key={idx} className="p-2.5 bg-white border border-[var(--ink)]/10 space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase text-[var(--ink)]/60">
                              <span>${lang === 'fr' ? 'Vol' : lang === 'es' ? 'Trayecto' : 'Leg'} \${idx + 1}: \${String(seg.origin || "")} → \${String(seg.destination || "")}</span>
                              {seg.duration && <span>\${String(seg.duration)}</span>}
                            </div>
                            <div className="font-bold text-sm text-[var(--ink)]">
                              {fmtDT(String(seg.departure_time || seg.departure_dt || ""))} → {fmtDT(String(seg.arrival_time || seg.arrival_dt || ""))}
                            </div>
                            <div className="text-[11px] text-[var(--ink)]/70 flex flex-wrap items-center gap-x-3">
                              <span><strong>${lang === 'fr' ? 'Compagnie' : lang === 'es' ? 'Aerolínea' : 'Airline'}:</strong> \${String(seg.marketing_carrier || selectedFlight.airline)} \${String(seg.flight_number || "")}</span>
                              {seg.operating_carrier && seg.operating_carrier !== (seg.marketing_carrier || selectedFlight.airline) && (
                                <span className="text-amber-800 font-semibold bg-amber-50 px-1 py-0.5 border border-amber-200">
                                  ⚠️ ${lang === 'fr' ? 'Opéré par' : lang === 'es' ? 'Operado por' : 'Operated by'}: \${String(seg.operating_carrier)}
                                </span>
                              )}
                              {seg.cabin_class && <span><strong>${lang === 'fr' ? 'Cabine' : lang === 'es' ? 'Cabina' : 'Cabin'}:</strong> \${String(seg.cabin_class)}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 bg-white border border-[var(--ink)]/10 space-y-1">
                          <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 block">${lang === 'fr' ? 'Vol Aller' : lang === 'es' ? 'Vuelo de Ida' : 'Outbound Flight'}:</span>
                          <div className="font-bold text-sm text-[var(--ink)]">{fmtDT(selectedFlight.departure_time)} → {fmtDT(selectedFlight.arrival_time)}</div>
                          {selectedFlight.duration && <div className="text-[11px] text-[var(--ink)]/60">Duration: {selectedFlight.duration}</div>}
                        </div>

                        {selectedFlight.return_departure_time && (
                          <div className="p-2.5 bg-white border border-[var(--ink)]/10 space-y-1">
                            <span className="text-[10px] uppercase font-bold text-[var(--ink)]/50 block">${lang === 'fr' ? 'Vol Retour' : lang === 'es' ? 'Vuelo de Vuelta' : 'Return Flight'}:</span>
                            <div className="font-bold text-sm text-[var(--ink)]">{fmtDT(selectedFlight.return_departure_time)} → {fmtDT(selectedFlight.return_arrival_time)}</div>
                            {(selectedFlight as any)?.return_duration && <div className="text-[11px] text-[var(--ink)]/60">Duration: {String((selectedFlight as any).return_duration)}</div>}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}`;

  if (oldReviewFlightPattern.test(code)) {
    code = code.replace(oldReviewFlightPattern, newReviewFlightCode);
  }

  // 2. Update E-Ticket receipt modal flight segments list for multi-destination bookings
  const oldTicketSegmentsPattern = /\{\/\* Flight Segments \*\/\}\s*<div className="space-y-4">[\s\S]*?<\/div>\s*<\/div>\s*\{\/\* Passenger Manifest/m;

  const newTicketSegmentsCode = `{/* Flight Segments */}
            <div className="space-y-4">
              {Array.isArray(selectedFlight?.segments) && (selectedFlight?.segments as Array<Record<string, unknown>>).length > 0 ? (
                (selectedFlight?.segments as Array<Record<string, unknown>>).map((seg, idx) => {
                  const orig = String(seg.origin || seg.origin_code || "");
                  const dest = String(seg.destination || seg.destination_code || "");
                  const depTime = String(seg.departure_time || seg.departure_dt || "");
                  const arrTime = String(seg.arrival_time || seg.arrival_dt || "");
                  const carrier = String(seg.marketing_carrier || selectedFlight?.airline || "Airline");
                  const flightNum = String(seg.flight_number || selectedFlight?.flight_number || \`FL-\${idx + 101}\`);
                  return (
                    <div key={idx} className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)]">
                      <div className="flex justify-between items-center border-b border-[var(--ink)]/15 pb-2 mb-3 text-xs font-bold uppercase text-[#185983]">
                        <span>${lang === 'fr' ? 'Vol' : lang === 'es' ? 'Trayecto' : 'Leg'} \${idx + 1} · \${carrier} (\${flightNum})</span>
                        <span>{fmtDT(depTime)}</span>
                      </div>
                      <div className="grid grid-cols-3 items-center text-center">
                        <div className="text-left">
                          <span className="text-2xl font-bold text-[#185983]">{orig || "ORIG"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.depart}: {fmtDT(depTime)}</span>
                        </div>
                        <div className="text-xs text-[var(--ink)]/50 font-bold">
                          ➔ ➔ ➔
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#185983]">{dest || "DEST"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.arrive}: {fmtDT(arrTime)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <>
                  {outbound && (
                    <div className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)]">
                      <div className="flex justify-between items-center border-b border-[var(--ink)]/15 pb-2 mb-3 text-xs font-bold uppercase text-[#185983]">
                        <span>{t.outbound} · {selectedFlight?.airline || "Commercial Airline"} ({selectedFlight?.flight_number || outbound.flight_number || "FL-101"})</span>
                        <span>{outbound.departure?.at ? outbound.departure.at.slice(0, 10) : startDate}</span>
                      </div>
                      <div className="grid grid-cols-3 items-center text-center">
                        <div className="text-left">
                          <span className="text-2xl font-bold text-[#185983]">{outbound.departure?.iata || "ORIG"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.depart}: {outbound.departure?.at ? (outbound.departure.at.slice(11, 16) || outbound.departure.at) : "10:30"}</span>
                        </div>
                        <div className="text-xs text-[var(--ink)]/50 font-bold">
                          ➔ ➔ ➔
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#185983]">{outbound.arrival?.iata || "DEST"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.arrive}: {outbound.arrival?.at ? (outbound.arrival.at.slice(11, 16) || outbound.arrival.at) : "14:15"}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {ret && (
                    <div className="border-2 border-[var(--ink)] bg-white p-4 shadow-[3px_3px_0_0_var(--ink)]">
                      <div className="flex justify-between items-center border-b border-[var(--ink)]/15 pb-2 mb-3 text-xs font-bold uppercase text-[#185983]">
                        <span>{t.returnLeg} · {selectedFlight?.airline || "Commercial Airline"} ({ret.flight_number || "FL-102"})</span>
                        <span>{ret.departure?.at ? ret.departure.at.slice(0, 10) : standardReturnDate}</span>
                      </div>
                      <div className="grid grid-cols-3 items-center text-center">
                        <div className="text-left">
                          <span className="text-2xl font-bold text-[#185983]">{ret.departure?.iata || "DEST"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.depart}: {ret.departure?.at ? (ret.departure.at.slice(11, 16) || ret.departure.at) : "16:00"}</span>
                        </div>
                        <div className="text-xs text-[var(--ink)]/50 font-bold">
                          ➔ ➔ ➔
                        </div>
                        <div className="text-right">
                          <span className="text-2xl font-bold text-[#185983]">{ret.arrival?.iata || "ORIG"}</span>
                          <span className="block text-xs text-[var(--ink)]/70">{t.arrive}: {ret.arrival?.at ? (ret.arrival.at.slice(11, 16) || ret.arrival.at) : "19:45"}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Passenger Manifest`;

  if (oldTicketSegmentsPattern.test(code)) {
    code = code.replace(oldTicketSegmentsPattern, newTicketSegmentsCode);
  }

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`[SUCCESS] Updated Servivuelo Multi-City flow in ${repoName}`);
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach((repo) => {
  const lang = repo === 'ATT_French' ? 'fr' : repo === 'ATT_Spanish' ? 'es' : 'en';
  updateWizard(repo, lang);
});
