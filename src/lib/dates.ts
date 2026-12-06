/**
 * Date helpers for the public trips site (client feedback 25/11 #2.4).
 *
 * Every date a visitor reads or types is DD/MM/YYYY (French style), whatever the
 * browser locale. Data keeps travelling as ISO "YYYY-MM-DD".
 *
 * Two rules avoid the off-by-one-day bugs the site used to have:
 *  - never parse a date-only ISO string with `new Date("2026-05-05")`: that is UTC
 *    midnight, which is still the previous day anywhere west of Greenwich;
 *  - never build one with `toISOString().slice(0, 10)`: that is the UTC day, which
 *    differs from the local day late in the evening, and adding 24 h across a DST
 *    change lands on the wrong day.
 * Calendar arithmetic is done on year/month/day components in local time instead.
 */

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/;

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function isValidYMD(y: number, m: number, d: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (y < 1000 || y > 9999 || m < 1 || m > 12 || d < 1) return false;
  return d <= new Date(y, m, 0).getDate();
}

/** Local calendar day of a Date as "YYYY-MM-DD" (no UTC conversion). */
export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * "YYYY-MM-DD" (or the date part of "YYYY-MM-DDTHH:mm…") → a Date at LOCAL midnight
 * of that calendar day. Returns null for anything else or an impossible date.
 */
export function parseISODate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const m = ISO_DATE_RE.exec(String(value).trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (!isValidYMD(y, mo, d)) return null;
  return new Date(y, mo - 1, d);
}

/** Today's LOCAL date as "YYYY-MM-DD". */
export function todayISO(): string {
  return toISODate(new Date());
}

/** `iso` plus `days` calendar days (DST-safe). Returns "" when `iso` is not a date. */
export function addDaysISO(iso: string | null | undefined, days: number): string {
  const d = parseISODate(iso);
  if (!d) return "";
  return toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

/** Whole calendar days from `a` to `b` (b − a); null if either is not a date. */
export function diffDaysISO(
  a: string | null | undefined,
  b: string | null | undefined,
): number | null {
  const da = parseISODate(a);
  const db = parseISODate(b);
  if (!da || !db) return null;
  const ua = Date.UTC(da.getFullYear(), da.getMonth(), da.getDate());
  const ub = Date.UTC(db.getFullYear(), db.getMonth(), db.getDate());
  return Math.round((ub - ua) / 864e5);
}

/**
 * Typed text → ISO "YYYY-MM-DD", or null when it is not a complete, real date.
 * Accepts DD/MM/YYYY with "/", "-", "." or spaces as separators, one-digit day or
 * month ("5/3/2027"), and the 8 digits on their own ("25122026").
 */
export function parseDMY(text: string | null | undefined): string | null {
  if (!text) return null;
  const clean = String(text).trim();
  let m = /^(\d{1,2})[\s./-]+(\d{1,2})[\s./-]+(\d{4})$/.exec(clean);
  if (!m) m = /^(\d{2})(\d{2})(\d{4})$/.exec(clean);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (!isValidYMD(y, mo, d)) return null;
  return `${y}-${pad2(mo)}-${pad2(d)}`;
}

/**
 * Keeps a DD/MM/YYYY field readable while typing: slashes are inserted after the
 * day and the month ("2512" → "25/12", "25122026" → "25/12/2026", and typing on
 * after an inserted slash keeps working: "25/122" → "25/12/2"). Separators the
 * visitor typed are kept when they make sense ("5/3/2027"); "-", "." and spaces
 * become "/".
 */
export function maskDMYInput(text: string): string {
  const raw = text.replace(/[^\d/.\- ]/g, "").replace(/[.\- ]/g, "/");
  const parts = raw.split("/");
  const typedSeparators =
    parts.length > 1 &&
    parts.length <= 3 &&
    parts.slice(0, -1).every((p) => p.length >= 1 && p.length <= 2) &&
    parts[parts.length - 1].length <= (parts.length === 3 ? 4 : 2);
  if (typedSeparators) return raw.slice(0, 10);
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

type DateLike = string | Date | null | undefined;

/**
 * Any date the site handles → "DD/MM/YYYY".
 *  - "YYYY-MM-DD…" strings: the calendar day as written (never timezone-shifted);
 *  - Date objects: their local calendar day;
 *  - "DD/MM/YYYY" is returned unchanged; anything unparseable is returned as is.
 */
export function formatDateDMY(value: DateLike): string {
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return `${pad2(value.getDate())}/${pad2(value.getMonth() + 1)}/${value.getFullYear()}`;
  }
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) return trimmed;
  // The calendar day as written, even with a time/offset after it: date columns are
  // often serialised as "…T00:00:00Z", and converting those to local time would move
  // them to the previous day west of Greenwich.
  const m = ISO_DATE_RE.exec(trimmed);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return trimmed;
}

/**
 * Date + time → "DD/MM/YYYY HH:MM" (24-hour). ISO strings without "Z" keep the wall
 * clock as written — flight times are local airport times and must not be moved to
 * the visitor's timezone. A trailing "Z" (a UTC instant) is shown in local time.
 * A date with no time part gives just "DD/MM/YYYY".
 */
export function formatDateTimeDMY(value: DateLike): string {
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    return `${formatDateDMY(value)} ${pad2(value.getHours())}:${pad2(value.getMinutes())}`;
  }
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  const dmyTime = /^(\d{2}\/\d{2}\/\d{4})[ T](\d{2}):(\d{2})/.exec(trimmed);
  if (dmyTime) return `${dmyTime[1]} ${dmyTime[2]}:${dmyTime[3]}`;
  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(trimmed);
  if (iso) {
    if (/Z$/i.test(trimmed) && iso[4] !== undefined) {
      const d = new Date(trimmed);
      if (!Number.isNaN(d.getTime())) return formatDateTimeDMY(d);
    }
    const date = `${iso[3]}/${iso[2]}/${iso[1]}`;
    return iso[4] !== undefined ? `${date} ${iso[4]}:${iso[5]}` : date;
  }
  return trimmed;
}

/** "DD/MM/YYYY – DD/MM/YYYY" (either side may be missing). */
export function formatDateRangeDMY(start: DateLike, end: DateLike): string {
  const a = formatDateDMY(start);
  const b = formatDateDMY(end);
  if (a && b) return a === b ? a : `${a} – ${b}`;
  return a || b;
}
