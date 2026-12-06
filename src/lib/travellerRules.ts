// Pure rules + messages for the Travellers step of the "Build Your Trip" wizard.
// Kept free of React so they are unit-testable. The room rule mirrors the
// backend's `_validate_selection` (mot_service.py) so the UI never lets a
// customer reach a quote the server would reject.
import { getSiteLang, type SiteLanguage } from "@/lib/i18n";

export type Rooms = { single: number; double: number; twin: number };

export type TravellerFields = {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  passport_number?: string;
  // Form fields 01/12 — one we_travel.mot_booking_passengers column each.
  date_of_birth?: string; // YYYY-MM-DD
  nationality?: string;
  address_street?: string;
  address_number?: string;
  address_floor?: string;
  postal_code?: string;
  city?: string;
  province?: string;
  country?: string;
};

/** Field key -> message. Keys: "date", "pax", "rooms", "t<i>.<field>". */
export type FieldErrors = Record<string, string>;

export const EMPTY_TRAVELLER: TravellerFields = { first_name: "", last_name: "" };

// Backend caps (PassengerDetail / MOTCheckoutRequest).
export const MAX_NAME = 100;
export const MAX_PHONE = 60;
export const MAX_PASSPORT = 20;
const MIN_PASSPORT = 4;

/**
 * Database column sizes of the booking / payment forms (client feedback 02/12
 * §1.6 "forms must comply with the database"): we_travel.bookings,
 * booking_participants, mot_booking_passengers and the public booking API
 * (PublicBookingCreate / PublicParticipant). Inputs use them as maxLength so a
 * value can never be longer than its column.
 */
export const FIELD_MAX = {
  contactName: 120, // bookings.contact_first_name / contact_last_name
  email: 254, // RFC 5321 (columns are VARCHAR(255))
  phone: 60,
  passport: 40, // booking passportNumber / passengers.passport_number
  vat: 60,
  nationality: 120,
  language: 60,
  billingName: 200,
  street: 200,
  streetNumber: 30,
  floor: 60,
  postalCode: 20,
  city: 120,
  province: 120,
  country: 120,
  notes: 4000,
} as const;

/** Column size of each structured-address part (AddressFields keys). */
export const ADDRESS_MAX = {
  addressStreet: FIELD_MAX.street,
  addressNumber: FIELD_MAX.streetNumber,
  addressFloor: FIELD_MAX.floor,
  postalCode: FIELD_MAX.postalCode,
  city: FIELD_MAX.city,
  province: FIELD_MAX.province,
  country: FIELD_MAX.country,
} as const;

/** Same address parts with the MOT passenger (snake_case) keys. */
export const PASSENGER_ADDRESS_MAX = {
  address_street: FIELD_MAX.street,
  address_number: FIELD_MAX.streetNumber,
  address_floor: FIELD_MAX.floor,
  postal_code: FIELD_MAX.postalCode,
  city: FIELD_MAX.city,
  province: FIELD_MAX.province,
  country: FIELD_MAX.country,
} as const;

/** Cuts a typed value to its column size (the input's maxLength, for setters). */
export const clampTo = (value: string, max: number) => (value.length > max ? value.slice(0, max) : value);

/**
 * Emails are unique ignoring case and surrounding blanks in the database
 * (lower(btrim(email)) indexes, 02/12), so two spellings of the same address
 * are the same address here too.
 */
export const sameEmail = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/** Beds provided by a room selection: single = 1, double/twin = 2. */
export const bedsFor = (r: Rooms) => r.single + 2 * (r.double + r.twin);

/**
 * Rooms fit the group when they sleep everyone. One spare bed is fine (an odd
 * group in doubles); more than that, or too few beds, is not.
 */
export const roomsMatchTravellers = (r: Rooms, pax: number) => {
  const beds = bedsFor(r);
  return beds >= pax && beds - pax <= 1;
};

/** Sensible starting point: pairs in doubles, an odd traveller in a single. */
export const defaultRooms = (pax: number): Rooms => ({
  single: pax % 2,
  double: Math.floor(pax / 2),
  twin: 0,
});

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isValidPassport = (v: string) => {
  const t = v.trim();
  return t.length >= MIN_PASSPORT && t.length <= MAX_PASSPORT && /^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(t);
};

type Messages = {
  date: string;
  pax: (min: number, max: number) => string;
  roomsNone: (pax: number) => string;
  roomsShort: (beds: number, pax: number) => string;
  roomsExcess: (beds: number, pax: number) => string;
  firstRequired: string;
  lastRequired: string;
  emailRequired: string;
  emailInvalid: string;
  passportRequired: string;
  passportInvalid: string;
  addressRequired: string;
  postalRequired: string;
  cityRequired: string;
  countryRequired: string;
  dobInvalid: string;
  tooLong: (max: number) => string;
  summary: (n: number) => string;
  submit: string;
};

const MESSAGES: Record<SiteLanguage, Messages> = {
  en: {
    date: "Please select a start date.",
    pax: (min, max) => `Number of travellers must be between ${min} and ${max}.`,
    roomsNone: (pax) => `Choose rooms for your ${pax} traveller${pax === 1 ? "" : "s"}.`,
    roomsShort: (beds, pax) =>
      `Your rooms sleep ${beds}, but there ${pax === 1 ? "is 1 traveller" : `are ${pax} travellers`}. Add rooms so everyone has a bed.`,
    roomsExcess: (beds, pax) =>
      `Your rooms sleep ${beds}, but there ${pax === 1 ? "is only 1 traveller" : `are only ${pax} travellers`}. Remove rooms so the beds match the group.`,
    firstRequired: "Enter the first name.",
    lastRequired: "Enter the last name.",
    emailRequired: "Enter the lead traveller's email address.",
    emailInvalid: "Enter a valid email address, e.g. name@example.com.",
    passportRequired: "Enter the passport / ID number — it is required for every traveller.",
    passportInvalid: "Enter a valid passport / ID number (4–20 letters or digits).",
    addressRequired: "Enter the lead traveller's street and number (needed for the invoice).",
    postalRequired: "Enter the postal code.",
    cityRequired: "Enter the city.",
    countryRequired: "Choose the country.",
    dobInvalid: "Enter a valid date of birth in the past.",
    tooLong: (max) => `Maximum ${max} characters.`,
    summary: (n) => `Please fix ${n} field${n === 1 ? "" : "s"} below to continue.`,
    submit: "Please complete the traveller details on the Travellers step",
  },
  es: {
    date: "Selecciona una fecha de inicio.",
    pax: (min, max) => `El número de viajeros debe estar entre ${min} y ${max}.`,
    roomsNone: (pax) => `Elige habitaciones para ${pax === 1 ? "tu viajero" : `tus ${pax} viajeros`}.`,
    roomsShort: (beds, pax) =>
      `Tus habitaciones alojan a ${beds}, pero ${pax === 1 ? "hay 1 viajero" : `hay ${pax} viajeros`}. Añade habitaciones para que todos tengan cama.`,
    roomsExcess: (beds, pax) =>
      `Tus habitaciones alojan a ${beds}, pero ${pax === 1 ? "solo hay 1 viajero" : `solo hay ${pax} viajeros`}. Quita habitaciones para que las camas coincidan con el grupo.`,
    firstRequired: "Introduce el nombre.",
    lastRequired: "Introduce los apellidos.",
    emailRequired: "Introduce el correo electrónico del viajero principal.",
    emailInvalid: "Introduce un correo electrónico válido, p. ej. nombre@ejemplo.com.",
    passportRequired: "Introduce el número de pasaporte / DNI — es obligatorio para cada viajero.",
    passportInvalid: "Introduce un número de pasaporte / DNI válido (4–20 letras o dígitos).",
    addressRequired: "Introduce la calle y el número del viajero principal (necesarios para la factura).",
    postalRequired: "Introduce el código postal.",
    cityRequired: "Introduce la ciudad.",
    countryRequired: "Elige el país.",
    dobInvalid: "Introduce una fecha de nacimiento válida en el pasado.",
    tooLong: (max) => `Máximo ${max} caracteres.`,
    summary: (n) => `Corrige ${n} campo${n === 1 ? "" : "s"} para continuar.`,
    submit: "Completa los datos de los viajeros en el paso Viajeros",
  },
  fr: {
    date: "Veuillez sélectionner une date de départ.",
    pax: (min, max) => `Le nombre de voyageurs doit être compris entre ${min} et ${max}.`,
    roomsNone: (pax) => `Choisissez les chambres pour ${pax === 1 ? "votre voyageur" : `vos ${pax} voyageurs`}.`,
    roomsShort: (beds, pax) =>
      `Vos chambres accueillent ${beds} personne${beds === 1 ? "" : "s"}, mais ${pax === 1 ? "il y a 1 voyageur" : `il y a ${pax} voyageurs`}. Ajoutez des chambres pour que chacun ait un lit.`,
    roomsExcess: (beds, pax) =>
      `Vos chambres accueillent ${beds} personne${beds === 1 ? "" : "s"}, mais ${pax === 1 ? "il n'y a que 1 voyageur" : `il n'y a que ${pax} voyageurs`}. Retirez des chambres pour que les lits correspondent au groupe.`,
    firstRequired: "Saisissez le prénom.",
    lastRequired: "Saisissez le nom.",
    emailRequired: "Saisissez l'adresse e-mail du voyageur principal.",
    emailInvalid: "Saisissez une adresse e-mail valide, p. ex. nom@exemple.com.",
    passportRequired: "Saisissez le numéro de passeport / pièce d'identité — obligatoire pour chaque voyageur.",
    passportInvalid: "Saisissez un numéro de passeport / pièce d'identité valide (4 à 20 lettres ou chiffres).",
    addressRequired: "Saisissez la rue et le numéro du voyageur principal (nécessaires pour la facture).",
    postalRequired: "Saisissez le code postal.",
    cityRequired: "Saisissez la ville.",
    countryRequired: "Choisissez le pays.",
    dobInvalid: "Saisissez une date de naissance valide dans le passé.",
    tooLong: (max) => `${max} caractères maximum.`,
    summary: (n) => `Veuillez corriger ${n} champ${n === 1 ? "" : "s"} ci-dessous pour continuer.`,
    submit: "Veuillez compléter les informations des voyageurs à l'étape Voyageurs",
  },
};

export const travellerMessages = (lang: SiteLanguage = getSiteLang()) => MESSAGES[lang] ?? MESSAGES.en;

/** Step 1 (dates + group + rooms) — errors keyed "date" | "pax" | "rooms". */
export function validateGroupStep(
  input: { startDate: string; numPax: number; minPax: number; maxPax: number; rooms: Rooms },
  m: Messages = travellerMessages(),
): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.startDate) errors.date = m.date;
  if (!Number.isInteger(input.numPax) || input.numPax < input.minPax || input.numPax > input.maxPax) {
    errors.pax = m.pax(input.minPax, input.maxPax);
  }
  const beds = bedsFor(input.rooms);
  if (!roomsMatchTravellers(input.rooms, input.numPax)) {
    errors.rooms =
      beds === 0 ? m.roomsNone(input.numPax) : beds < input.numPax ? m.roomsShort(beds, input.numPax) : m.roomsExcess(beds, input.numPax);
  }
  return errors;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar date (YYYY-MM-DD) before today. */
export const isValidBirthDate = (v: string, today: string = new Date().toISOString().slice(0, 10)) => {
  if (!ISO_DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v && v < today && v >= "1900-01-01";
};

/**
 * Travellers step. Traveller 1 is the lead traveller / buyer, so their email is
 * required; other travellers' emails are optional but must be valid if given.
 * Every traveller needs a first name, last name and passport / ID number.
 * Form fields 01/12: the lead traveller's address (street, postal code, city,
 * country) is required — it is the invoice address; a date of birth, when
 * given, must be a real past date.
 */
export function validateTravellers(list: TravellerFields[], m: Messages = travellerMessages()): FieldErrors {
  const errors: FieldErrors = {};
  list.forEach((t, i) => {
    const key = (f: string) => `t${i}.${f}`;
    const first = (t.first_name ?? "").trim();
    const last = (t.last_name ?? "").trim();
    const email = (t.email ?? "").trim();
    const phone = (t.phone ?? "").trim();
    const passport = (t.passport_number ?? "").trim();

    if (!first) errors[key("first_name")] = m.firstRequired;
    else if (first.length > MAX_NAME) errors[key("first_name")] = m.tooLong(MAX_NAME);
    if (!last) errors[key("last_name")] = m.lastRequired;
    else if (last.length > MAX_NAME) errors[key("last_name")] = m.tooLong(MAX_NAME);

    if (!email) {
      if (i === 0) errors[key("email")] = m.emailRequired;
    } else if (!isValidEmail(email)) {
      errors[key("email")] = m.emailInvalid;
    } else if (email.length > FIELD_MAX.email) {
      errors[key("email")] = m.tooLong(FIELD_MAX.email);
    }

    if (phone.length > MAX_PHONE) errors[key("phone")] = m.tooLong(MAX_PHONE);

    if (!passport) errors[key("passport_number")] = m.passportRequired;
    else if (!isValidPassport(passport)) errors[key("passport_number")] = m.passportInvalid;

    if (i === 0) {
      if (!(t.address_street ?? "").trim()) errors[key("address_street")] = m.addressRequired;
      if (!(t.postal_code ?? "").trim()) errors[key("postal_code")] = m.postalRequired;
      if (!(t.city ?? "").trim()) errors[key("city")] = m.cityRequired;
      if (!(t.country ?? "").trim()) errors[key("country")] = m.countryRequired;
    }
    const dob = (t.date_of_birth ?? "").trim();
    if (dob && !isValidBirthDate(dob)) errors[key("date_of_birth")] = m.dobInvalid;
    // 02/12: never longer than the mot_booking_passengers column.
    (Object.keys(PASSENGER_ADDRESS_MAX) as (keyof typeof PASSENGER_ADDRESS_MAX)[]).forEach((f) => {
      const max = PASSENGER_ADDRESS_MAX[f];
      if (!errors[key(f)] && (t[f] ?? "").trim().length > max) errors[key(f)] = m.tooLong(max);
    });
    if ((t.nationality ?? "").trim().length > FIELD_MAX.nationality)
      errors[key("nationality")] = m.tooLong(FIELD_MAX.nationality);
  });
  return errors;
}

/** First error message in field order — used for submit-time safety nets. */
export const firstError = (errors: FieldErrors): string | undefined => Object.values(errors)[0];
