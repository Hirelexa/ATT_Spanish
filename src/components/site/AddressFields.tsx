import { useMemo } from "react";
import { COUNTRIES } from "@/lib/country-data";

/**
 * Form fields 01/12 — the structured address every booking / payment form
 * collects (street, number, floor/door, postal code, city, province/state,
 * country). Each part is saved in its own database column, so the address is
 * never one free-text line again.
 */
export type AddressValue = {
  addressStreet?: string;
  addressNumber?: string;
  addressFloor?: string;
  postalCode?: string;
  city?: string;
  province?: string;
  country?: string;
};

export type AddressKey = keyof AddressValue;

type Lang = "en" | "es" | "fr" | "it" | "nl" | "de" | "pt";

export const ADDRESS_LABELS: Record<Lang, Record<AddressKey | "chooseCountry", string>> = {
  en: {
    addressStreet: "Street",
    addressNumber: "Number",
    addressFloor: "Floor / door",
    postalCode: "Postal code",
    city: "City",
    province: "Province / state",
    country: "Country",
    chooseCountry: "Choose a country",
  },
  es: {
    addressStreet: "Calle",
    addressNumber: "Número",
    addressFloor: "Piso / puerta",
    postalCode: "Código postal",
    city: "Ciudad",
    province: "Provincia / estado",
    country: "País",
    chooseCountry: "Elige un país",
  },
  fr: {
    addressStreet: "Rue",
    addressNumber: "Numéro",
    addressFloor: "Étage / porte",
    postalCode: "Code postal",
    city: "Ville",
    province: "Province / région",
    country: "Pays",
    chooseCountry: "Choisissez un pays",
  },
  it: {
    addressStreet: "Via",
    addressNumber: "Numero civico",
    addressFloor: "Piano / interno",
    postalCode: "CAP",
    city: "Città",
    province: "Provincia / stato",
    country: "Paese",
    chooseCountry: "Scegli un paese",
  },
  nl: {
    addressStreet: "Straat",
    addressNumber: "Huisnummer",
    addressFloor: "Verdieping / deur",
    postalCode: "Postcode",
    city: "Plaats",
    province: "Provincie / staat",
    country: "Land",
    chooseCountry: "Kies een land",
  },
  de: {
    addressStreet: "Straße",
    addressNumber: "Hausnummer",
    addressFloor: "Etage / Tür",
    postalCode: "Postleitzahl",
    city: "Stadt",
    province: "Bundesland / Provinz",
    country: "Land",
    chooseCountry: "Land wählen",
  },
  pt: {
    addressStreet: "Rua",
    addressNumber: "Número",
    addressFloor: "Andar / porta",
    postalCode: "Código postal",
    city: "Cidade",
    province: "Província / estado",
    country: "País",
    chooseCountry: "Escolha um país",
  },
};

export function toAddressLang(code: string | undefined | null): Lang {
  const c = String(code || "en").slice(0, 2).toLowerCase();
  return (["en", "es", "fr", "it", "nl", "de", "pt"] as Lang[]).includes(c as Lang) ? (c as Lang) : "en";
}

/** Native country select: names in the visitor's language, value = English
 * name (the format the database and the CRM already use). */
export function CountryField({
  value,
  onChange,
  lang,
  required,
  className,
  placeholder,
  id,
  name,
}: {
  value: string;
  onChange: (value: string) => void;
  lang: string;
  required?: boolean;
  className?: string;
  placeholder?: string;
  id?: string;
  name?: string;
}) {
  const locale = toAddressLang(lang);
  const options = useMemo(() => {
    let dn: Intl.DisplayNames | null = null;
    try {
      dn = locale === "en" ? null : new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      dn = null;
    }
    return COUNTRIES.map((c) => {
      let label = c.name;
      if (dn) {
        try {
          const n = dn.of(c.code);
          if (n && n !== c.code) label = n;
        } catch {
          /* keep English */
        }
      }
      return { value: c.name, label };
    }).sort((a, b) => a.label.localeCompare(b.label, locale));
  }, [locale]);
  const known = !value || options.some((o) => o.value === value);
  return (
    <select
      id={id}
      name={name}
      required={required}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      // A select is as wide as its longest option (long country names) — keep
      // it inside its grid cell.
      className={`${className || ""} w-full min-w-0`}
    >
      <option value="">{placeholder || ADDRESS_LABELS[locale].chooseCountry}</option>
      {!known && <option value={value}>{value}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Street + number / floor, postal code + city, province + country.
 * `required` marks street, number, postal code, city and country as required
 * (floor/door and province are always optional).
 */
export function AddressFields({
  value,
  onChange,
  lang,
  required = false,
  fieldClassName,
  labelClassName,
  idPrefix,
}: {
  value: AddressValue;
  onChange: (key: AddressKey, value: string) => void;
  lang: string;
  required?: boolean;
  fieldClassName: string;
  labelClassName: string;
  idPrefix: string;
}) {
  const L = ADDRESS_LABELS[toAddressLang(lang)];
  const star = required ? <span className="text-[var(--coral)]"> *</span> : null;
  const text = (key: AddressKey, req: boolean, autoComplete: string, span = "") => (
    <label className={`grid gap-2 min-w-0 ${span}`}>
      <span className={labelClassName}>
        {L[key]}
        {req ? star : null}
      </span>
      <input
        id={`${idPrefix}-${key}`}
        type="text"
        required={required && req}
        autoComplete={autoComplete}
        value={value[key] || ""}
        onChange={(e) => onChange(key, e.target.value)}
        className={`${fieldClassName} w-full min-w-0`}
      />
    </label>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-6">
      {text("addressStreet", true, "address-line1", "sm:col-span-4")}
      {text("addressNumber", true, "address-line2", "sm:col-span-2")}
      {text("addressFloor", false, "address-line3", "sm:col-span-2")}
      {text("postalCode", true, "postal-code", "sm:col-span-2")}
      {text("city", true, "address-level2", "sm:col-span-2")}
      {text("province", false, "address-level1", "sm:col-span-3")}
      <label className="grid gap-2 min-w-0 sm:col-span-3">
        <span className={labelClassName}>
          {L.country}
          {star}
        </span>
        <CountryField
          id={`${idPrefix}-country`}
          value={value.country || ""}
          onChange={(v) => onChange("country", v)}
          lang={lang}
          required={required}
          className={fieldClassName}
        />
      </label>
    </div>
  );
}
