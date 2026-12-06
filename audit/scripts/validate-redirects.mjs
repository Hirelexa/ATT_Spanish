// Validates every row of audit/MIGRATION-MATRIX.csv against a running build:
//  - 301 rows: exactly one hop to the expected target, and the target answers 200
//  - 410 rows: 410
//  - 200 rows: 200
// plus a sample of WordPress attachment URLs (parent-page fallback).
// Usage: node audit/scripts/validate-redirects.mjs http://localhost:3000 [tours-origin]
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "");
const toursOrigin = (process.argv[3] ?? "https://architectural-canvas-three.vercel.app").replace(
  /\/+$/,
  "",
);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

const rows = parseCsv(readFileSync(path.join(root, "audit", "MIGRATION-MATRIX.csv"), "utf8"));
const cases = rows.map((r) => ({ path: r.old_path, http: r.http, target: r.new_target }));
// Attachment pages live under their parent post on WordPress.
cases.push(
  {
    path: "/dutch-architecture/dutch-architecture-001/",
    http: "301",
    target: "/trips/dutch-architecture",
  },
  {
    path: "/tour/architecture-trip-to-chicago/72/",
    http: "301",
    target: "/trips/architecture-trip-to-chicago",
  },
  {
    path: "/architecture-trips-tourism-discover-best-cities-getaways/map-marker/",
    http: "301",
    target: "/",
  },
  { path: "/trips?region=america", http: "301", target: "/destinations/america" },
  { path: "/trips/", http: "301", target: "/trips" },
);

const expectedLocation = (t) => (t.startsWith("tours:") ? `${toursOrigin}${t.slice(6)}` : t);
const results = [];
let failures = 0;
const targetStatus = new Map();

for (const c of cases) {
  const res = await fetch(base + c.path, { redirect: "manual" });
  const location = res.headers.get("location");
  let ok = String(res.status) === c.http;
  let detail = "";
  if (ok && c.http === "301") {
    const expected = expectedLocation(c.target);
    if (location !== expected) {
      ok = false;
      detail = `location ${location} != ${expected}`;
    } else if (!expected.startsWith("http")) {
      const targetPath = expected.split("#")[0];
      if (!targetStatus.has(targetPath)) {
        const t = await fetch(base + targetPath, { redirect: "manual" });
        targetStatus.set(targetPath, t.status);
      }
      const st = targetStatus.get(targetPath);
      if (st !== 200) {
        ok = false;
        detail = `target ${targetPath} answered ${st}`;
      }
    }
  } else if (!ok) {
    detail = `status ${res.status}${location ? ` -> ${location}` : ""}`;
  }
  if (!ok) failures++;
  results.push({ path: c.path, expected: c.http, status: res.status, location, ok, detail });
}

const report = {
  base,
  checked: results.length,
  passed: results.length - failures,
  failed: failures,
  failures: results.filter((r) => !r.ok),
  generatedAt: new Date().toISOString(),
};
writeFileSync(
  path.join(root, "audit", "redirect-validation-report.json"),
  JSON.stringify(report, null, 2),
);
console.log(`[redirects] ${report.passed}/${report.checked} passed`);
for (const f of report.failures) console.log("  FAIL", f.path, f.detail);
process.exit(failures ? 1 : 0);
