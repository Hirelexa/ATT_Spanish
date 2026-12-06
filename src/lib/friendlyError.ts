/**
 * Visitors never see developer/debug messages (client comments 27/10): a form
 * shows the server's message only when it is a plain sentence meant for people
 * ("This email is already registered"); status codes, stack traces, network
 * and validation dumps fall back to the friendly text — and go to the console.
 */
const TECHNICAL =
  /status\s*\d|\b[1-5]\d\d\b|request failed|failed to fetch|networkerror|load failed|json|unexpected token|traceback|exception|internal server|\[object|typeerror|syntaxerror|referenceerror|sqlalchemy|psycopg|\bundefined\b|\bnull\b|\bapi\b|endpoint|backend|aborted|timeout|cors/i;

export function friendlyError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? (err.message || "").trim() : "";
  if (!msg || msg.length > 220 || TECHNICAL.test(msg)) {
    if (err && typeof console !== "undefined") console.warn("[form error]", err);
    return fallback;
  }
  return msg;
}
