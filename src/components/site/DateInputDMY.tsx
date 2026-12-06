import { useEffect, useId, useRef, useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { enGB, es, fr } from "date-fns/locale";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { formatDateDMY, maskDMYInput, parseDMY, parseISODate, toISODate } from "@/lib/dates";
import { getSiteLang, t, tf } from "@/lib/i18n";

const DEFAULT_INPUT_CLASS =
  "h-12 px-3.5 border-2 border-[var(--ink)] bg-white text-base font-mono outline-none focus:shadow-[2px_2px_0_0_var(--ink)]";

export interface DateInputDMYProps {
  id?: string;
  name?: string;
  /** ISO "YYYY-MM-DD", or "" when no date is set. */
  value: string;
  /** Called with ISO "YYYY-MM-DD", or "" while the text is empty / not a valid date. */
  onChange: (iso: string) => void;
  /** Earliest / latest selectable day, ISO "YYYY-MM-DD". */
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  /** Marks the field invalid from the outside (form-level validation). */
  invalid?: boolean;
  /** Wrapper classes (width, margins). */
  className?: string;
  /** Classes of the text box; defaults to the booking-form field style. */
  inputClassName?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/**
 * Date field that always reads and accepts DD/MM/YYYY (client feedback 25/11 #2.4).
 *
 * A native <input type="date"> follows the browser locale (MM/DD/YYYY in an en-US
 * browser, so "25122026" was rejected). This is a text box with a DD/MM/YYYY mask
 * plus a calendar button; the value exchanged with the form stays ISO.
 */
export function DateInputDMY({
  id,
  name,
  value,
  onChange,
  min,
  max,
  disabled,
  required,
  invalid,
  className = "",
  inputClassName = DEFAULT_INPUT_CLASS,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
}: DateInputDMYProps) {
  const autoId = useId();
  const inputId = id ?? `date-${autoId}`;
  const errorId = `${inputId}-error`;
  const [text, setText] = useState(() => formatDateDMY(value));
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // The last value this field reported; a different `value` prop came from outside.
  const lastEmitted = useRef(value);

  useEffect(() => {
    if (value !== lastEmitted.current) {
      lastEmitted.current = value;
      setText(formatDateDMY(value));
      setError(null);
    }
  }, [value]);

  const emit = (iso: string) => {
    lastEmitted.current = iso;
    if (iso !== value) onChange(iso);
  };

  const rangeProblem = (iso: string): string | null => {
    if (min && iso < min) return tf("date.notBefore", { date: formatDateDMY(min) });
    if (max && iso > max) return tf("date.notAfter", { date: formatDateDMY(max) });
    return null;
  };

  const handleText = (raw: string) => {
    const masked = maskDMYInput(raw);
    setText(masked);
    const iso = parseDMY(masked);
    if (iso && !rangeProblem(iso)) {
      setError(null);
      emit(iso);
    } else {
      emit("");
    }
  };

  const handleBlur = () => {
    if (!text.trim()) {
      setError(null);
      return;
    }
    const iso = parseDMY(text);
    if (!iso) {
      setError(t("date.invalid"));
      return;
    }
    const problem = rangeProblem(iso);
    setError(problem);
    if (!problem) setText(formatDateDMY(iso));
  };

  const selected = parseISODate(value) ?? undefined;
  const minDate = parseISODate(min) ?? undefined;
  const maxDate = parseISODate(max) ?? undefined;
  const lang = getSiteLang();
  const locale = lang === "es" ? es : lang === "fr" ? fr : enGB;
  const disabledDays = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];
  const showInvalid = Boolean(error) || Boolean(invalid);
  const describedBy = [ariaDescribedBy, error ? errorId : undefined].filter(Boolean).join(" ");

  return (
    <div className={className}>
      <div className="flex items-stretch">
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          maxLength={10}
          placeholder={t("date.placeholder")}
          value={text}
          disabled={disabled}
          required={required}
          aria-label={ariaLabel}
          aria-invalid={showInvalid ? true : undefined}
          aria-describedby={describedBy || undefined}
          data-date-dmy
          onChange={(e) => handleText(e.target.value)}
          onBlur={handleBlur}
          className={`${inputClassName} min-w-0 flex-1 ${showInvalid ? "!border-[var(--coral)]" : ""} disabled:opacity-40`}
        />
        <Popover open={open} onOpenChange={(o) => !disabled && setOpen(o)}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label={t("date.openCalendar")}
              title={t("date.openCalendar")}
              className="shrink-0 w-12 -ml-[2px] flex items-center justify-center border-2 border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--paleblue)] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CalendarIcon className="w-5 h-5" aria-hidden />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            className="w-auto p-1 rounded-none border-2 border-[var(--ink)] bg-[var(--paper)] shadow-[4px_4px_0_0_var(--ink)] font-mono"
          >
            <Calendar
              mode="single"
              locale={locale}
              weekStartsOn={1}
              selected={selected}
              defaultMonth={selected ?? minDate ?? new Date()}
              startMonth={minDate}
              endMonth={maxDate}
              disabled={disabledDays.length ? disabledDays : undefined}
              onSelect={(d) => {
                if (!d) return;
                const iso = toISODate(d);
                setText(formatDateDMY(iso));
                setError(null);
                emit(iso);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs font-bold text-[var(--coral)]">
          {error}
        </p>
      )}
    </div>
  );
}
