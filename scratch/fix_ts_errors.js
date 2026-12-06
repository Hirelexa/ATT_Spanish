import fs from 'fs';

function fixTsErrorsInRepo(repo) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repo}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) return;

  let code = fs.readFileSync(filePath, 'utf8');

  // Fix 1: selectedFlight.outbound?.departure?.iata -> (selectedFlight as any)?.outbound?.departure?.iata
  code = code.replace(/selectedFlight\.outbound\?\./g, '(selectedFlight as any)?.outbound?.');

  // Fix 2: selectedFlight.return_duration -> (selectedFlight as any)?.return_duration
  code = code.replace(/selectedFlight\.return_duration/g, '(selectedFlight as any)?.return_duration');

  // Fix 3: selectedPackage.price_per_person -> (selectedPackage as any)?.price_per_person ?? selectedPackage?.price
  code = code.replace(/selectedPackage\.price_per_person/g, '((selectedPackage as any)?.price_per_person ?? selectedPackage?.price)');

  // Fix 4: p.price_per_person -> ((p as any).price_per_person ?? p.price)
  code = code.replace(/p\.price_per_person/g, '((p as any).price_per_person ?? p.price)');

  // Fix 5: addon.name -> (addon as any).name || addon.title
  code = code.replace(/([a-zA-Z0-9_$]+)\.name(\s*\|\|\s*["'`])/g, '(($1 as any).name || $1.title)$2');
  code = code.replace(/a\.name/g, '((a as any).name || a.title)');

  // Fix 6: trip.cities -> (trip as any).cities
  code = code.replace(/trip\.cities/g, '(trip as any).cities');

  // Fix 7: Ticket modal outbound & ret casting
  code = code.replace(/const outbound = selectedFlight\?\./g, 'const outbound = (selectedFlight as any)?.');
  code = code.replace(/const ret = selectedFlight\?\./g, 'const ret = (selectedFlight as any)?.');

  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`[FIXED TS ERRORS] ${repo}`);
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach(fixTsErrorsInRepo);
