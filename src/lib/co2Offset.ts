// Rules + messages for the optional "Save Carbon CO2" contribution in the
// "Build Your Trip" wizard. The bounds mirror the backend (mot_service.py
// CO2_OFFSET_MIN / CO2_OFFSET_MAX) — keep the two in sync. The server is the
// authority: it re-validates the amount and adds it to the quote.
import { getSiteLang, type SiteLanguage } from "@/lib/i18n";

export const CO2_MIN = 1;
export const CO2_MAX = 10000;

export type Co2Parse = { ok: true; amount: number } | { ok: false; error: string };

type Messages = {
  required: string;
  invalid: string;
  decimals: string;
  min: (currency: string, minVal?: number) => string;
  max: (currency: string, maxVal?: number) => string;
};

const fmt = (n: number) => n.toLocaleString("en-US");

const MESSAGES: Record<SiteLanguage, Messages> = {
  en: {
    required: "Enter the amount you would like to contribute.",
    invalid: "Enter a valid amount, e.g. 25 or 12.50.",
    decimals: "Use at most 2 decimal places.",
    min: (c, minVal = CO2_MIN) => `The minimum contribution is ${c} ${fmt(minVal)}.`,
    max: (c, maxVal = CO2_MAX) => `The maximum contribution is ${c} ${fmt(maxVal)}.`,
  },
  es: {
    required: "Introduce el importe con el que quieres contribuir.",
    invalid: "Introduce un importe válido, p. ej. 25 o 12,50.",
    decimals: "Usa como máximo 2 decimales.",
    min: (c, minVal = CO2_MIN) => `La contribución mínima es de ${c} ${fmt(minVal)}.`,
    max: (c, maxVal = CO2_MAX) => `La contribución máxima es de ${c} ${fmt(maxVal)}.`,
  },
  fr: {
    required: "Saisissez le montant que vous souhaitez verser.",
    invalid: "Saisissez un montant valide, p. ex. 25 ou 12,50.",
    decimals: "Utilisez 2 décimales au maximum.",
    min: (c, minVal = CO2_MIN) => `La contribution minimale est de ${c} ${fmt(minVal)}.`,
    max: (c, maxVal = CO2_MAX) => `La contribution maximale est de ${c} ${fmt(maxVal)}.`,
  },
};

export const co2Messages = (lang: SiteLanguage = getSiteLang()) => MESSAGES[lang] ?? MESSAGES.en;

/**
 * Parse what the customer typed. Accepts "25", "12.5", "12,50" (comma decimal for
 * ES/FR customers); rejects empty, non-numeric, more than 2 decimals and anything
 * outside [min, max]. `currency` is only used in the messages.
 */
export function parseCo2Amount(
  raw: string,
  currency = "EUR",
  min = CO2_MIN,
  max = CO2_MAX,
  m: Messages = co2Messages(),
): Co2Parse {
  const text = (raw ?? "").trim();
  if (!text) return { ok: false, error: m.required };
  // digits with an optional single "." or "," decimal separator (no thousands separators)
  if (!/^\d+([.,]\d*)?$/.test(text)) return { ok: false, error: m.invalid };
  // "1,000" / "1.000" is ambiguous (thousands vs decimals) — don't guess, ask for a plain amount.
  if (/^\d{1,3}[.,]\d{3}$/.test(text)) return { ok: false, error: m.invalid };
  const normalised = text.replace(",", ".");
  const decimals = normalised.split(".")[1] ?? "";
  if (decimals.length > 2) return { ok: false, error: m.decimals };
  const amount = Number(normalised);
  if (!Number.isFinite(amount)) return { ok: false, error: m.invalid };
  if (amount < min) return { ok: false, error: m.min(currency, min) };
  if (amount > max) return { ok: false, error: m.max(currency, max) };
  return { ok: true, amount: Math.round(amount * 100) / 100 };
}
