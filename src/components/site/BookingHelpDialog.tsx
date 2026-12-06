import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createInquiry } from "@/lib/api";
import type { Trip } from "./TripCard";
import { friendlyError } from "@/lib/friendlyError";

const fieldLabelClass = "text-xs font-bold tracking-[0.14em] uppercase text-[var(--ink)]";
const fieldClass =
  "w-full border border-[var(--ink)] bg-[var(--paper)] rounded-none px-3.5 py-3 text-sm uppercase tracking-[0.05em] text-[var(--ink)] truncate focus:outline-none focus:bg-[oklch(0.96_0.004_90)]";

const INQUIRY_TYPES = [
  "Tours",
  "Conferences",
  "Trips",
  "Events",
  "Presentations and workshops",
  "Collaboration",
  "Other",
];

const LANGUAGES = ["English", "Spanish", "French", "Portuguese"];

export function BookingHelpDialog({ trips }: { trips: Trip[] }) {
  const [open, setOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setError(null);
    setSubmitting(true);
    const form = new FormData(formEl);
    const trip = trips.find((t) => t.slug === selectedTrip);
    let message = String(form.get("message") ?? "");
    if (trip) {
      const tripLine = `Trip: ${trip.destination} (${trip.dates})`;
      message = message ? `${tripLine}\n\n${message}` : tripLine;
    }
    try {
      await createInquiry({
        firstName: String(form.get("firstName") ?? ""),
        lastName: String(form.get("lastName") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        destination: String(form.get("destination") ?? "") || undefined,
        groupSize: form.get("groupSize") ? Number(form.get("groupSize")) : undefined,
        inquiryType: String(form.get("inquiryType") ?? ""),
        message,
        language: String(form.get("language") ?? "English"),
        subscribeNewsletter: form.get("subscribeNewsletter") === "true",
      });
      setSent(true);
      formEl.reset();
      setSelectedTrip("");
    } catch (err) {
      setError(friendlyError(err, "Something went wrong. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSent(false);
          setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="flex items-center whitespace-nowrap bg-[var(--coral)] border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] px-4 py-2.5 md:px-5 md:py-3 font-extrabold text-[12px] md:text-[14px] uppercase tracking-[-0.01em] leading-none text-[var(--paper)] hover:brightness-110 active:brightness-95 transition-[filter] cursor-pointer"
        >
          Need help with a booking?
        </button>
      </DialogTrigger>

      <DialogContent className="rounded-none border-[var(--ink)] max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="uppercase tracking-[0.05em] font-extrabold text-lg">
            Need help with a booking?
          </DialogTitle>
        </DialogHeader>

        {sent ? (
          <div className="p-4 border border-[var(--ink)] bg-[var(--paleblue)]/40 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.1em]">
              Thanks — we've received your request.
            </p>
            <p className="mt-1 text-sm text-[var(--ink)]/80">
              Our team will get back to you shortly.
            </p>
          </div>
        ) : (
          <form className="grid gap-6" onSubmit={handleSubmit}>
            <div className="grid gap-4">
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--ink)]/60 border-b border-[var(--ink)]/20 pb-1">
                Trip
              </span>
              <label className="grid gap-2">
                <span className={fieldLabelClass}>Select trip</span>
                <Select value={selectedTrip} onValueChange={setSelectedTrip}>
                  <SelectTrigger className="w-full border border-[var(--ink)] bg-[var(--paper)] rounded-none px-3.5 py-3 h-auto text-sm uppercase tracking-[0.05em] focus:outline-none focus:bg-[oklch(0.96_0.004_90)] cursor-pointer">
                    <SelectValue placeholder="Select a trip (optional)" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none border-[var(--ink)] max-h-[16rem]">
                    {trips.map((t) => (
                      <SelectItem key={t.slug} value={t.slug}>
                        {t.destination} — {t.dates}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Destination</span>
                  <input
                    type="text"
                    name="destination"
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Group size</span>
                  <input
                    type="number"
                    name="groupSize"
                    min={1}
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
              </div>
              <label className="grid gap-2">
                <span className={fieldLabelClass}>Inquiry type</span>
                <select
                  required
                  name="inquiryType"
                  defaultValue=""
                  className={fieldClass}
                  disabled={submitting}
                >
                  <option value="" disabled>
                    Select an option
                  </option>
                  {INQUIRY_TYPES.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2">
                <span className={fieldLabelClass}>Message</span>
                <textarea rows={4} name="message" className={fieldClass} disabled={submitting} />
              </label>
            </div>

            <div className="grid gap-4">
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--ink)]/60 border-b border-[var(--ink)]/20 pb-1">
                Your details
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>First name</span>
                  <input
                    required
                    type="text"
                    name="firstName"
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Last name</span>
                  <input
                    required
                    type="text"
                    name="lastName"
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Email</span>
                  <input
                    required
                    type="email"
                    name="email"
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Phone</span>
                  <input type="tel" name="phone" className={fieldClass} disabled={submitting} />
                </label>
              </div>
            </div>

            <div className="grid gap-4">
              <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--ink)]/60 border-b border-[var(--ink)]/20 pb-1">
                Preferences
              </span>
              <label className="grid gap-2">
                <span className={fieldLabelClass}>Subscribe newsletter</span>
                <select
                  name="subscribeNewsletter"
                  defaultValue="false"
                  className={fieldClass}
                  disabled={submitting}
                >
                  <option value="true">I want to receive the newsletter</option>
                  <option value="false">I do not want to receive the newsletter</option>
                </select>
              </label>
              <label className="grid gap-2">
                <span className={fieldLabelClass}>Language</span>
                <select
                  name="language"
                  defaultValue="English"
                  className={fieldClass}
                  disabled={submitting}
                >
                  {LANGUAGES.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {error && (
              <div className="text-sm text-red-600 border border-red-600 px-3 py-2 font-bold uppercase">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full text-white bg-[var(--coral)] hover:opacity-90 transition-opacity py-3 text-xs font-bold uppercase tracking-[0.22em] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Sending..." : "Send request"}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
