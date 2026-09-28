import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Landmark, Loader2, Mail } from "lucide-react";
import {
  fetchMotBankPaymentStatus,
  retryMotBankPayment,
  type MotCheckoutResponse,
} from "@/lib/api";

// Global Payments Open Banking — shown after the customer authorises at their
// bank. The backend asks Global Payments for the real status on every poll;
// the booking only turns Paid once GP confirms it (webhook or this lookup).

const POLL_MS = 3000;
const POLL_WINDOW_MS = 3 * 60 * 1000;

const COPY = {
  checkingTitle: "Confirmando tu pago bancario…",
  checkingBody: "Mantén esta página abierta mientras confirmamos el pago con tu banco.",
  paidTitle: "Pago confirmado",
  paidBody: (ref: string) => `Gracias — hemos recibido tu pago bancario para la reserva ${ref}.`,
  emailSent: "Te hemos enviado un e-mail de confirmación con los detalles de tu reserva.",
  paidNow: "Pagado ahora",
  balance: "Saldo pendiente",
  pendingTitle: "Pago pendiente",
  pendingBody: (ref: string) =>
    `Tu banco todavía está procesando el pago de la reserva ${ref}. Tu reserva queda como Pago pendiente — te enviaremos un e-mail en cuanto se confirme el pago.`,
  checkAgain: "Comprobar de nuevo",
  failedTitle: "Pago bancario no completado",
  failedBody: "El pago fue cancelado o rechazado por tu banco. No se ha cobrado ningún importe y tu reserva sigue reservada — puedes volver a intentar el pago bancario.",
  tryAgain: "Reintentar el pago bancario",
  redirecting: "Redirigiendo a tu banco…",
  errorTitle: "No hemos podido comprobar el pago",
  reference: "Referencia de reserva",
};

const SCHEDULE_STATUS: Record<string, string> = { PAID: "PAGADO", PENDING: "PENDIENTE", DUE: "A PAGAR", OVERDUE: "VENCIDO", WAIVED: "EXONERADO" };

function money(n: number, ccy: string) {
  return `${ccy} ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Where GP sends the customer back: this page with no query string, so a retry
 *  never carries over parameters GP appended to a previous return. */
export function bankReturnUrl(): string {
  return window.location.origin + window.location.pathname;
}

/** Booking id from ?bank_booking=… on the return page. GP appends its own
 *  "?X-GP-Signature=…" to our return URL even though it already has a "?", so
 *  the raw param value is "<uuid>?X-GP-Signature=…" — pull out just the uuid,
 *  and tidy the address bar so a refresh keeps working. */
export function readBankBookingParam(): string | null {
  const m = window.location.href.match(/[?&]bank_booking=([0-9a-fA-F-]{36})/);
  if (!m) return null;
  const clean = `${window.location.pathname}?bank_booking=${m[1]}`;
  if (window.location.search !== `?bank_booking=${m[1]}`) {
    window.history.replaceState(window.history.state, "", clean);
  }
  return m[1];
}

type Phase = "checking" | "paid" | "pending" | "failed";

export function MotBankPaymentStatus({
  bookingId,
  onPaid,
  onSettled,
}: {
  bookingId: string;
  /** When set, the parent renders its own confirmation screen (wizard state still in memory). */
  onPaid?: (resp: MotCheckoutResponse) => void;
  /** Called once when the payment is confirmed or has failed. */
  onSettled?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [booking, setBooking] = useState<MotCheckoutResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const startedAt = useRef(Date.now());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Held in a ref so an inline onPaid from the parent doesn't restart polling every render.
  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const consecutiveErrors = useRef(0);

  const poll = useCallback(async () => {
    let hasError = false;
    try {
      const resp = await fetchMotBankPaymentStatus(bookingId);
      setBooking(resp);
      setError(null);
      consecutiveErrors.current = 0;
      if (resp.payment_status === "paid" || resp.payment_status === "deposit_paid") {
        setPhase("paid");
        onSettledRef.current?.();
        onPaidRef.current?.(resp);
        return;
      }
      if (resp.payment_status === "failed") {
        setPhase("failed");
        onSettledRef.current?.();
        return;
      }
    } catch (e) {
      hasError = true;
      consecutiveErrors.current += 1;
      // Transient lookup failure — keep polling within the window.
      setError(e instanceof Error ? e.message : "Algo ha salido mal.");
    }
    if (Date.now() - startedAt.current < POLL_WINDOW_MS) {
      const delay = hasError
        ? Math.min(POLL_MS * Math.pow(2, Math.min(consecutiveErrors.current, 3)), 10000)
        : POLL_MS;
      timer.current = setTimeout(poll, delay);
    } else {
      setPhase((p) => (p === "checking" ? "pending" : p));
    }
  }, [bookingId]);

  useEffect(() => {
    startedAt.current = Date.now();
    poll();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [poll]);

  const checkAgain = () => {
    if (timer.current) clearTimeout(timer.current);
    startedAt.current = Date.now();
    setPhase("checking");
    poll();
  };

  const retry = async () => {
    setRetrying(true);
    setError(null);
    try {
      const { bank_redirect_url, bank_return_reachable } = await retryMotBankPayment(bookingId, bankReturnUrl());
      if (bank_return_reachable || !window.open(bank_redirect_url, "_blank")) {
        window.location.assign(bank_redirect_url);
        return;
      }
      // Dev without the return bridge: bank opened in a new tab — keep polling here.
      setRetrying(false);
      checkAgain();
    } catch (e) {
      setRetrying(false);
      setError(e instanceof Error ? e.message : "No se ha podido reiniciar el pago bancario.");
    }
  };

  const ref = booking?.reference || bookingId.slice(0, 8).toUpperCase();
  const ccy = booking?.currency || "EUR";
  const paidNow = booking ? booking.paid_amount ?? (booking.grand_total || 0) - (booking.pending_balance || 0) : 0;

  const shell = "max-w-2xl mx-auto border-2 border-[var(--ink)] bg-white p-6 md:p-8 shadow-[5px_5px_0_0_var(--ink)] space-y-5 font-mono";
  const btn =
    "bg-[var(--coral)] text-white border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)] px-6 py-3 text-sm uppercase font-bold tracking-[0.14em] disabled:opacity-50 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--ink)] transition-all cursor-pointer";
  const btnGhost =
    "bg-white text-[var(--ink)] border-2 border-[var(--ink)] px-6 py-3 text-sm uppercase font-bold tracking-[0.14em] hover:bg-[var(--paleblue)]/40 transition-all cursor-pointer";

  return (
    <div className="w-full py-10 md:py-14 px-1" aria-live="polite">
      <div className={shell}>
        {phase === "checking" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--coral)] shrink-0" aria-hidden />
              <span>{COPY.checkingTitle}</span>
            </div>
            <p className="text-sm text-[var(--ink)]/75">{COPY.checkingBody}</p>
          </>
        )}

        {phase === "paid" && booking && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[#047857]">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden />
              <span>{COPY.paidTitle}</span>
            </div>
            <p className="text-sm text-[var(--ink)]/80">{COPY.paidBody(ref)}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 bg-[var(--paper)]/40 border border-[var(--ink)]/15">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--ink)]/60 block mb-1">{COPY.paidNow}</span>
                <span className="font-bold">{money(paidNow, ccy)}</span>
              </div>
              <div className="p-3 bg-[var(--paper)]/40 border border-[var(--ink)]/15">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--ink)]/60 block mb-1">{COPY.balance}</span>
                <span className="font-bold">{money(booking.pending_balance || 0, ccy)}</span>
              </div>
            </div>
            {!!booking.schedule?.length && (
              <div className="space-y-2">
                {booking.schedule.map((s, i) => (
                  <div key={s.id ?? i} className="flex justify-between border-t border-[var(--ink)]/15 pt-2 text-sm">
                    <span>
                      {s.name}
                      <span className="text-[var(--ink)]/60 text-xs">
                        {s.due_date ? ` · ${s.due_date}` : ""} · {SCHEDULE_STATUS[s.status.toUpperCase()] ?? s.status.toUpperCase()}
                      </span>
                    </span>
                    <span className="font-bold">{money(s.amount, s.currency || ccy)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-[#185983] bg-[#E6F4FF] border border-[#185983]/30 p-3">
              <Mail className="w-4 h-4 shrink-0" aria-hidden />
              <span>{COPY.emailSent}</span>
            </div>
          </>
        )}

        {phase === "pending" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[#b45309]">
              <Clock className="w-6 h-6 shrink-0" aria-hidden />
              <span>{COPY.pendingTitle}</span>
            </div>
            <p className="text-sm text-[var(--ink)]/80">{COPY.pendingBody(ref)}</p>
            <button type="button" className={btnGhost} onClick={checkAgain}>
              {COPY.checkAgain}
            </button>
          </>
        )}

        {phase === "failed" && (
          <>
            <div className="flex items-center gap-3 text-lg font-bold uppercase tracking-wider text-[var(--coral)]">
              <AlertCircle className="w-6 h-6 shrink-0" aria-hidden />
              <span>{COPY.failedTitle}</span>
            </div>
            <p className="text-sm text-[var(--ink)]/80">{COPY.failedBody}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={btn} onClick={retry} disabled={retrying}>
                <span className="inline-flex items-center gap-2">
                  <Landmark className="w-4 h-4" aria-hidden />
                  {retrying ? COPY.redirecting : COPY.tryAgain}
                </span>
              </button>
            </div>
          </>
        )}

        {error && phase !== "paid" && (
          <p role="alert" className="text-xs text-[var(--coral)] font-bold">
            ⚠ {error}
          </p>
        )}

        <p className="text-[11px] text-[var(--ink)]/55 border-t border-[var(--ink)]/10 pt-3">
          {COPY.reference}: <span className="font-bold">{ref}</span>
        </p>
      </div>
    </div>
  );
}
