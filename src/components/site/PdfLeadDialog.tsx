import { useState, type FormEvent } from "react";
import { Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { requestPdfDownload, type PdfLeadResult } from "@/lib/api";
import { track } from "@/lib/analytics";
import { LEGAL_NOTE_URL } from "@/lib/site";
import { getSiteLang, siteLanguageName, t, tf } from "@/lib/i18n";
import { friendlyError } from "@/lib/friendlyError";

// Email-gated download for the trips catalogue (home page) and the programme
// of a programmed trip (trip page). Submitting saves the visitor as a lead
// (source, trip/catalogue, date, language, consent) in the CRM, emails the PDF
// automatically and starts the download straight away.

const labelClass = "text-xs font-bold tracking-[0.14em] uppercase text-[var(--ink)]";
const inputClass =
  "w-full border border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5 text-[15px] text-[var(--ink)] focus:outline-none focus:bg-[var(--paleblue)]";

type Kind = "catalogue" | "programme";

export function PdfLeadDialog({
  kind,
  tripSlug,
  tripName,
  open,
  onOpenChange,
}: {
  kind: Kind;
  tripSlug?: string;
  tripName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfLeadResult | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (form.get("privacyConsent") !== "on") {
      setError(t("pdf.consentRequired"));
      return;
    }
    // Open the tab while we still hold the click: browsers block windows
    // opened after an await. It is pointed at the PDF once the lead is saved.
    const tab = typeof window !== "undefined" ? window.open("", "_blank") : null;
    setSubmitting(true);
    setError(null);
    try {
      const res = await requestPdfDownload({
        kind,
        tripSlug,
        email: String(form.get("email") ?? "").trim(),
        firstName: String(form.get("firstName") ?? "").trim() || undefined,
        subscribeNewsletter: form.get("subscribeNewsletter") === "on",
        privacyConsent: true,
        language: siteLanguageName(),
        lang: getSiteLang(),
        pageUrl: typeof window !== "undefined" ? window.location.href : undefined,
      });
      setResult(res);
      if (tab) {
        tab.location.href = res.downloadUrl;
      }
      track("generate_lead", { form: `${kind}_download` });
    } catch (err) {
      tab?.close();
      setError(friendlyError(err, t("pdf.error")));
      track("form_error", { form: `${kind}_download` });
    } finally {
      setSubmitting(false);
    }
  }

  const title = kind === "catalogue" ? t("pdf.catalogueTitle") : t("pdf.programmeTitle");
  const intro =
    kind === "catalogue"
      ? t("pdf.catalogueIntro")
      : tf("pdf.programmeIntro", { trip: tripName || "" });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setResult(null);
          setError(null);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="bg-[var(--paper)] border-2 border-[var(--ink)] rounded-none max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold uppercase tracking-tight">{title}</DialogTitle>
          <DialogDescription className="text-sm text-[var(--ink)]/80">{intro}</DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="grid gap-4" role="status">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
              {result.emailSent ? t("pdf.sentEmail") : t("pdf.sentNoEmail")}
            </p>
            <a
              href={result.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-coral btn-coral-hover justify-center"
            >
              {t("pdf.open")} <span aria-hidden>→</span>
            </a>
          </div>
        ) : (
          <form className="grid gap-4" onSubmit={handleSubmit} noValidate={false}>
            <label className="grid gap-1.5">
              <span className={labelClass}>{t("pdf.firstName")}</span>
              <input
                name="firstName"
                type="text"
                autoComplete="given-name"
                className={inputClass}
              />
            </label>
            <label className="grid gap-1.5">
              <span className={labelClass}>{t("pdf.email")} *</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className={inputClass}
              />
            </label>
            <label className="flex items-start gap-2 text-xs font-bold tracking-[0.06em] uppercase leading-snug">
              <input
                type="checkbox"
                name="privacyConsent"
                required
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--coral)]"
              />
              <span>
                {t("pdf.consent")} *{" "}
                <a
                  href={LEGAL_NOTE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline normal-case tracking-normal"
                >
                  ({t("privacy.policy")})
                </a>
              </span>
            </label>
            <label className="flex items-start gap-2 text-xs font-bold tracking-[0.06em] uppercase leading-snug">
              <input
                type="checkbox"
                name="subscribeNewsletter"
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--coral)]"
              />
              <span>{t("pdf.newsletter")}</span>
            </label>
            <p className="text-[12px] leading-snug text-[var(--ink)]/70">{t("pdf.privacy")}</p>
            {error && (
              <div
                role="alert"
                className="text-sm text-red-700 border border-red-700 px-3 py-2 font-bold"
              >
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="btn-coral btn-coral-hover justify-center disabled:opacity-60"
            >
              {submitting ? t("pdf.sending") : t("pdf.submit")} <span aria-hidden>→</span>
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function PdfLeadButton({
  kind,
  tripSlug,
  tripName,
  className,
  label,
}: {
  kind: Kind;
  tripSlug?: string;
  tripName?: string;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "inline-flex items-center gap-2 bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] px-3.5 py-2 text-[11px] md:text-xs font-extrabold uppercase tracking-[0.14em] shadow-[2px_2px_0_0_var(--ink)] hover:bg-[var(--coral)] transition-colors cursor-pointer"
        }
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden />
        <span>
          {label ?? (kind === "catalogue" ? t("pdf.catalogueButton") : t("pdf.programmeButton"))}
        </span>
      </button>
      <PdfLeadDialog
        kind={kind}
        tripSlug={tripSlug}
        tripName={tripName}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
