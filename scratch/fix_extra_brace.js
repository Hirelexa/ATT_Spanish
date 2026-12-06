import fs from 'fs';

function fixBrace(repoName) {
  const filePath = `C:/Users/HP/Documents/GitHub/${repoName}/src/components/site/MotBookingWizard.tsx`;
  if (!fs.existsSync(filePath)) return;

  let code = fs.readFileSync(filePath, 'utf8');
  code = code.replace(/\{\/\* passengers \*\/\}\}/g, '{/* passengers */}');
  fs.writeFileSync(filePath, code, 'utf8');
  console.log(`[FIXED EXTRA BRACE] ${repoName}`);
}

['artchitectours-grid-journey', 'ATT_French', 'ATT_Spanish'].forEach(fixBrace);
