import { useState, useEffect } from "react";
import { createFileRoute, notFound, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";
import { PageFrame } from "@/components/site/PageFrame";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchTrip, fetchBankTransferSettings, createBooking, confirmPaypalOrder, validatePublicDiscount, PublicParticipant, PublicAddon } from "@/lib/api";
import { getToken, getUser, sendOtp, verifyOtp } from "@/lib/auth";
import { getSiteLang } from "@/lib/i18n";
import { cleanRawMarkup } from "@/lib/sanitizeProgramText";

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string;

type BookSearch = { date?: string; tourId?: string };

export const Route = createFileRoute("/book/$slug")({
  validateSearch: (search: Record<string, unknown>): BookSearch => ({
    date: typeof search.date === "string" ? search.date : undefined,
    tourId: typeof search.tourId === "string" ? search.tourId : undefined,
  }),
  loader: async ({ params }) => {
    const trip = await fetchTrip(params.slug);
    if (!trip) throw notFound();
    const bankSettings = await fetchBankTransferSettings();
    return { trip, bankSettings };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Trip not found — Artchitectours" }, { name: "robots", content: "noindex" }] };
    }
    const { trip } = loaderData;
    return {
      meta: [
        { title: `Book ${trip.destination} — Artchitectours` },
        { name: "description", content: `Reserve your spot on the ${trip.destination} architectural trip.` },
      ],
    };
  },
  component: BookingPage,
  notFoundComponent: () => (
    <PageFrame><div className="p-10 uppercase tracking-[0.22em] font-mono">Trip not found</div></PageFrame>
  ),
});

const FIELD_CLS =
  "border border-[var(--ink)] bg-[var(--paper)] px-3.5 py-3.5 text-sm md:text-base uppercase font-mono tracking-[0.05em] text-[var(--ink)] focus:outline-none focus:bg-[oklch(0.96_0.004_90)]";
const KICKER = "text-xs md:text-sm tracking-[0.14em] uppercase font-mono font-bold text-[var(--ink)]";

type FormLang = "EN" | "FR" | "ES" | "IT" | "NL" | "DE" | "PT";
type Currency = "EUR" | "USD" | "GBP";

const LANGUAGES: { code: FormLang; label: string; flag: string }[] = [
  { code: "EN", label: "English", flag: "🇬🇧" },
  { code: "FR", label: "Français", flag: "🇫🇷" },
  { code: "ES", label: "Español", flag: "🇪🇸" },
  { code: "IT", label: "Italiano", flag: "🇮🇹" },
  { code: "NL", label: "Nederlands", flag: "🇳🇱" },
  { code: "DE", label: "Deutsch", flag: "🇩🇪" },
  { code: "PT", label: "Português", flag: "🇵🇹" },
];

const CURRENCIES: { code: Currency; symbol: string; flag: string; rate: number }[] = [
  { code: "EUR", symbol: "€", flag: "🇪🇺", rate: 1.0 },
  { code: "USD", symbol: "$", flag: "🇺🇸", rate: 1.08 },
  { code: "GBP", symbol: "£", flag: "🇬🇧", rate: 0.85 },
];

const FORM_I18N: Record<FormLang, Record<string, string>> = {
  EN: {
    package: "01 / Select Package",
    participantInfo: "02 / Participant Information",
    addons: "03 / Select Add-ons",
    payment: "04 / Payment Method",
    selectPackage: "Select Package",
    travelers: "Travelers",
    totalPricePerPerson: "Total price per person [in double base]",
    deposit: "Deposit per person",
    availableUntil: "Available until Oct 1, 2026",
    totalPriceIncluded: "Total price per person with everything included above in a double room",
    readMore: "Read more",
    readLess: "Read less",
    paymentOptions: "Payment Options",
    payAmountDue: "Pay amount due",
    payFullAmount: "Pay full amount",
    buyerInfo: "Buyer information (Participant 1)",
    participantInformation: "Participant Information",
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    confirmEmail: "Confirm Email",
    vatPassport: "VAT / Passport Number",
    address: "Address",
    phoneNumber: "Phone number",
    dateOfBirth: "Date of birth",
    notesToOrganizer: "Notes to Organizer",
    yourAnswer: "Your Answer",
    selectDate: "Select a date",
    selectAddons: "Select Add-ons",
    paymentMethod: "Payment Method",
    yourBooking: "Your Booking",
    discountCode: "Discount code",
    apply: "Apply",
    tripTotal: "Trip Total",
    dueAtBooking: "Due at Booking",
    continue: "Continue",
    confirmBooking: "Confirm Booking",
    sendVerification: "Send Verification Code",
    verifyCode: "Verify Code",
    emailVerified: "Email Verified",
    depositDueAtBooking: "Deposit due at booking",
    firstPaymentDue: "1st payment due",
    finalPaymentDue: "Final payment due",
    autoChargeNotice: "We will automatically charge your payment method on the dates above.",
    back: "Back",
  },
  FR: {
    package: "01 / Choisir une Formule",
    participantInfo: "02 / Informations du Participant",
    addons: "03 / Sélectionner des Options",
    payment: "04 / Moyen de Paiement",
    selectPackage: "Choisir une formule",
    travelers: "Voyageurs",
    totalPricePerPerson: "Prix total par personne [base double]",
    deposit: "Acompte par personne",
    availableUntil: "Disponible jusqu'au 1 oct. 2026",
    totalPriceIncluded: "Prix total par personne tout compris en chambre double",
    readMore: "En savoir plus",
    readLess: "En savoir moins",
    paymentOptions: "Options de paiement",
    payAmountDue: "Payer l'acompte dû",
    payFullAmount: "Payer la totalité",
    buyerInfo: "Informations de l'acheteur (Participant 1)",
    participantInformation: "Informations du participant",
    firstName: "Prénom",
    lastName: "Nom",
    email: "E-mail",
    confirmEmail: "Confirmer l'e-mail",
    vatPassport: "N° TVA / Passeport",
    address: "Adresse",
    phoneNumber: "Numéro de téléphone",
    dateOfBirth: "Date de naissance",
    notesToOrganizer: "Notes pour l'organisateur",
    yourAnswer: "Votre réponse",
    selectDate: "Sélectionnez une date",
    selectAddons: "Sélectionner des options",
    paymentMethod: "Moyen de paiement",
    yourBooking: "Votre réservation",
    discountCode: "Code de réduction",
    apply: "Appliquer",
    tripTotal: "Total du voyage",
    dueAtBooking: "Dû à la réservation",
    continue: "Continuer",
    confirmBooking: "Confirmer la réservation",
    sendVerification: "Envoyer le code",
    verifyCode: "Vérifier le code",
    emailVerified: "E-mail vérifié",
    depositDueAtBooking: "Acompte dû à la réservation",
    firstPaymentDue: "1er versement dû le",
    finalPaymentDue: "Versement final dû le",
    autoChargeNotice: "Nous débiterons automatiquement votre moyen de paiement aux dates ci-dessus.",
    back: "Retour",
  },
  ES: {
    package: "01 / Seleccionar Paquete",
    participantInfo: "02 / Información del Participante",
    addons: "03 / Seleccionar Extras",
    payment: "04 / Método de Pago",
    selectPackage: "Seleccionar Paquete",
    travelers: "Viajeros",
    totalPricePerPerson: "Precio total por persona [en base doble]",
    deposit: "Depósito por persona",
    availableUntil: "Disponible hasta 1 oct. 2026",
    totalPriceIncluded: "Precio total por persona con todo incluido en habitación doble",
    readMore: "Leer más",
    readLess: "Leer menos",
    paymentOptions: "Opciones de Pago",
    payAmountDue: "Pagar monto debido",
    payFullAmount: "Pagar monto total",
    buyerInfo: "Información del comprador (Participante 1)",
    participantInformation: "Información del participante",
    firstName: "Nombre",
    lastName: "Apellidos",
    email: "Correo electrónico",
    confirmEmail: "Confirmar correo electrónico",
    vatPassport: "Número de IVA / Pasaporte",
    address: "Dirección",
    phoneNumber: "Teléfono",
    dateOfBirth: "Fecha de nacimiento",
    notesToOrganizer: "Notas para el organizador",
    yourAnswer: "Su respuesta",
    selectDate: "Seleccione una fecha",
    selectAddons: "Seleccionar extras",
    paymentMethod: "Método de Pago",
    yourBooking: "Su Reserva",
    discountCode: "Código de descuento",
    apply: "Aplicar",
    tripTotal: "Total del Viaje",
    dueAtBooking: "Debido al reservar",
    continue: "Continuar",
    confirmBooking: "Confirmar Reserva",
    sendVerification: "Enviar código",
    verifyCode: "Verificar código",
    emailVerified: "Correo verificado",
    depositDueAtBooking: "Depósito debido al reservar",
    firstPaymentDue: "1er pago debido el",
    finalPaymentDue: "Pago final debido el",
    autoChargeNotice: "Cobraremos automáticamente a su método de pago en las fechas indicadas.",
    back: "Atrás",
  },
  IT: {
    package: "01 / Seleziona Pacchetto",
    participantInfo: "02 / Informazioni Partecipante",
    addons: "03 / Seleziona Extra",
    payment: "04 / Metodo di Pagamento",
    selectPackage: "Seleziona Pacchetto",
    travelers: "Viaggiatori",
    totalPricePerPerson: "Prezzo totale a persona [in camera doppia]",
    deposit: "Deposito a persona",
    availableUntil: "Disponibile fino al 1 ott 2026",
    totalPriceIncluded: "Prezzo totale a persona tutto incluso in camera doppia",
    readMore: "Leggi di più",
    readLess: "Leggi di meno",
    paymentOptions: "Opzioni di Pagamento",
    payAmountDue: "Paga importo dovuto",
    payFullAmount: "Paga importo totale",
    buyerInfo: "Informazioni acquirente (Partecipante 1)",
    participantInformation: "Informazioni partecipante",
    firstName: "Nome",
    lastName: "Cognome",
    email: "Email",
    confirmEmail: "Conferma Email",
    vatPassport: "Numero P.IVA / Passaporto",
    address: "Indirizzo",
    phoneNumber: "Numero di telefono",
    dateOfBirth: "Data di nascita",
    notesToOrganizer: "Note per l'organizzatore",
    yourAnswer: "La tua risposta",
    selectDate: "Seleziona una data",
    selectAddons: "Seleziona extra",
    paymentMethod: "Metodo di Pagamento",
    yourBooking: "La tua Prenotazione",
    discountCode: "Codice sconto",
    apply: "Applica",
    tripTotal: "Totale Viaggio",
    dueAtBooking: "Dovuto alla prenotazione",
    continue: "Continua",
    confirmBooking: "Conferma Prenotazione",
    sendVerification: "Invia codice",
    verifyCode: "Verifica codice",
    emailVerified: "Email verificata",
    depositDueAtBooking: "Deposito dovuto alla prenotazione",
    firstPaymentDue: "1° pagamento entro il",
    finalPaymentDue: "Pagamento finale entro il",
    autoChargeNotice: "Addebiteremo automaticamente il metodo di pagamento nelle date indicate.",
    back: "Indietro",
  },
  NL: {
    package: "01 / Selecteer Pakket",
    participantInfo: "02 / Informatie Deelnemer",
    addons: "03 / Selecteer Extra's",
    payment: "04 / Betaalmethode",
    selectPackage: "Selecteer Pakket",
    travelers: "Reizigers",
    totalPricePerPerson: "Totale prijs per persoon [2-persoonskamer]",
    deposit: "Aanbetaling per persoon",
    availableUntil: "Beschikbaar tot 1 okt 2026",
    totalPriceIncluded: "Totale prijs per persoon inclusief alles op een tweepersoonskamer",
    readMore: "Lees meer",
    readLess: "Lees minder",
    paymentOptions: "Betalingsopties",
    payAmountDue: "Betaal verschuldigd bedrag",
    payFullAmount: "Betaal volledige bedrag",
    buyerInfo: "Koper informatie (Deelnemer 1)",
    participantInformation: "Informatie deelnemer",
    firstName: "Voornaam",
    lastName: "Achternaam",
    email: "E-mailadres",
    confirmEmail: "Bevestig e-mailadres",
    vatPassport: "Btw- / Paspoortnummer",
    address: "Adres",
    phoneNumber: "Telefoonnummer",
    dateOfBirth: "Geboortedatum",
    notesToOrganizer: "Opmerkingen voor organisator",
    yourAnswer: "Uw antwoord",
    selectDate: "Selecteer een datum",
    selectAddons: "Selecteer extra's",
    paymentMethod: "Betaalmethode",
    yourBooking: "Uw Boeking",
    discountCode: "Kortingscode",
    apply: "Toepassen",
    tripTotal: "Totaal Reis",
    dueAtBooking: "Verschuldigd bij boeking",
    continue: "Doorgaan",
    confirmBooking: "Boeking Bevestigen",
    sendVerification: "Stuur code",
    verifyCode: "Verifieer code",
    emailVerified: "E-mail geverifieerd",
    depositDueAtBooking: "Aanbetaling bij boeking",
    firstPaymentDue: "1e betaling verschuldigd",
    finalPaymentDue: "Laatste betaling verschuldigd",
    autoChargeNotice: "We schrijven het bedrag automatisch af op bovenstaande datums.",
    back: "Terug",
  },
  DE: {
    package: "01 / Paket Auswählen",
    participantInfo: "02 / Teilnehmerinformationen",
    addons: "03 / Zusatzleistungen Wählen",
    payment: "04 / Zahlungsmethode",
    selectPackage: "Paket auswählen",
    travelers: "Reisende",
    totalPricePerPerson: "Gesamtpreis pro Person [im Doppelzimmer]",
    deposit: "Anzahlung pro Person",
    availableUntil: "Verfügbar bis 1. Okt. 2026",
    totalPriceIncluded: "Gesamtpreis pro Person inklusive aller Leistungen im Doppelzimmer",
    readMore: "Mehr lesen",
    readLess: "Weniger lesen",
    paymentOptions: "Zahlungsoptionen",
    payAmountDue: "Fälligen Betrag zahlen",
    payFullAmount: "Gesamtbetrag zahlen",
    buyerInfo: "Käuferinformationen (Teilnehmer 1)",
    participantInformation: "Teilnehmerinformationen",
    firstName: "Vorname",
    lastName: "Nachname",
    email: "E-Mail-Adresse",
    confirmEmail: "E-Mail bestätigen",
    vatPassport: "USt-IdNr. / Passnummer",
    address: "Adresse",
    phoneNumber: "Telefonnummer",
    dateOfBirth: "Geburtsdatum",
    notesToOrganizer: "Hinweise an den Veranstalter",
    yourAnswer: "Ihre Antwort",
    selectDate: "Datum auswählen",
    selectAddons: "Zusatzleistungen wählen",
    paymentMethod: "Zahlungsmethode",
    yourBooking: "Ihre Buchung",
    discountCode: "Gutscheincode",
    apply: "Einlösen",
    tripTotal: "Gesamtsumme",
    dueAtBooking: "Bei Buchung fällig",
    continue: "Weiter",
    confirmBooking: "Buchung bestätigen",
    sendVerification: "Code senden",
    verifyCode: "Code prüfen",
    emailVerified: "E-Mail bestätigt",
    depositDueAtBooking: "Anzahlung bei Buchung",
    firstPaymentDue: "1. Zahlung fällig am",
    finalPaymentDue: "Restzahlung fällig am",
    autoChargeNotice: "Wir belasten Ihre Zahlungsmethode automatisch an den oben genannten Daten.",
    back: "Zurück",
  },
  PT: {
    package: "01 / Selecionar Pacote",
    participantInfo: "02 / Informações do Participante",
    addons: "03 / Selecionar Extras",
    payment: "04 / Método de Pagamento",
    selectPackage: "Selecionar Pacote",
    travelers: "Viajantes",
    totalPricePerPerson: "Preço total por pessoa [em quarto duplo]",
    deposit: "Depósito por pessoa",
    availableUntil: "Disponível até 1 de out. de 2026",
    totalPriceIncluded: "Preço total por pessoa com tudo incluído em quarto duplo",
    readMore: "Ler mais",
    readLess: "Ler menos",
    paymentOptions: "Opções de Pagamento",
    payAmountDue: "Pagar valor devido",
    payFullAmount: "Pagar valor total",
    buyerInfo: "Informações do comprador (Participante 1)",
    participantInformation: "Informações do participante",
    firstName: "Nome",
    lastName: "Sobrenome",
    email: "E-mail",
    confirmEmail: "Confirmar E-mail",
    vatPassport: "Nº de NIF / Passaporte",
    address: "Endereço",
    phoneNumber: "Número de telefone",
    dateOfBirth: "Data de nascimento",
    notesToOrganizer: "Notas para o organizador",
    yourAnswer: "Sua resposta",
    selectDate: "Selecione uma data",
    selectAddons: "Selecionar extras",
    paymentMethod: "Método de Pagamento",
    yourBooking: "Sua Reserva",
    discountCode: "Código de desconto",
    apply: "Aplicar",
    tripTotal: "Total da Viagem",
    dueAtBooking: "Devido na Reserva",
    continue: "Continuar",
    confirmBooking: "Confirmar Reserva",
    sendVerification: "Enviar código",
    verifyCode: "Verificar código",
    emailVerified: "E-mail verificado",
    depositDueAtBooking: "Depósito devido na reserva",
    firstPaymentDue: "1º pagamento devido em",
    finalPaymentDue: "Pagamento final devido em",
    autoChargeNotice: "Cobraremos automaticamente o seu método de pagamento nas datas acima.",
    back: "Voltar",
  },
};

function formatDepartureDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, { day: "2-digit", month: "long", year: "numeric" });
}

function BookingPage() {
  return (
    <PayPalScriptProvider options={{ clientId: PAYPAL_CLIENT_ID, currency: "EUR", intent: "capture" }}>
      <BookingForm />
    </PayPalScriptProvider>
  );
}

function BookingForm() {
  const { trip, bankSettings } = Route.useLoaderData();
  const { date: selectedDate, tourId: selectedTourId } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // PayPalButtons isn't SSR-safe — it needs the browser's document/window to
  // inject the SDK script and mount its iframe. On an SSR'd route it can
  // otherwise get stuck as a static, non-interactive placeholder after
  // hydration (renders fine, but clicking it does nothing). Delay mounting
  // it until after the first client-side render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Form Language & Currency State
  const [formLang, setFormLang] = useState<FormLang>("ES");
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [showMoreInfo, setShowMoreInfo] = useState(false);
  const [currency, setCurrency] = useState<Currency>("EUR");

  const t = FORM_I18N[formLang] || FORM_I18N.EN;
  const currObj = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  // Wizard Step State
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [travelers, setTravelers] = useState(1);
  const [paymentAmountType, setPaymentAmountType] = useState<"deposit" | "full">("deposit");

  // Package Selection — real, DB-backed packages from the operator's Create Trip
  // wizard (trip.packages). No fake/preset package data.
  const packages = trip.packages ?? [];
  const [selectedPackageId, setSelectedPackageId] = useState<string | undefined>(packages[0]?.id);
  const selectedPackage = packages.find((p) => p.id === selectedPackageId) ?? packages[0];

  // Buyer Information
  const user = getUser();
  const [buyerFirstName, setBuyerFirstName] = useState(user?.first_name || "");
  const [buyerLastName, setBuyerLastName] = useState(user?.last_name || "");
  const [buyerEmail, setBuyerEmail] = useState(user?.email || "");
  const [buyerConfirmEmail, setBuyerConfirmEmail] = useState(user?.email || "");

  // Participants Information (1..travelers)
  const [participants, setParticipants] = useState<PublicParticipant[]>([
    { firstName: user?.first_name || "", lastName: user?.last_name || "", email: user?.email || "" },
  ]);

  // Add-ons & Discount Code State
  // Keyed by row index rather than name — two add-ons on the same trip can share
  // an identical name/description, and keying by name collapsed them into one
  // entry, so picking a quantity on one row visually applied it to every row
  // with the same name (though only one entry's price was ever counted).
  const [addonQuantities, setAddonQuantities] = useState<Record<number, number>>({});
  const [discountInput, setDiscountInput] = useState("");
  const [discountApplied, setDiscountApplied] = useState(0);
  const [discountMsg, setDiscountMsg] = useState<string | null>(null);
  const [appliedDiscountCode, setAppliedDiscountCode] = useState<string | null>(null);
  const [discountLoading, setDiscountLoading] = useState(false);

  // Payment Method State
  // "card" pays by credit/debit card without a PayPal account, via PayPal's card
  // funding source (PayPalButtons fundingSource={FUNDING.CARD}) — still processed
  // entirely through PayPal, not Stripe.
  type Method = "paypal" | "card" | "bank";
  const [paymentMethod, setPaymentMethod] = useState<Method>("card");

  // Sync travelers count with participants array
  useEffect(() => {
    setParticipants((prev) => {
      const next = [...prev];
      while (next.length < travelers) {
        next.push({ firstName: "", lastName: "", email: "" });
      }
      return next.slice(0, travelers);
    });
  }, [travelers]);

  // Keep Participant 1 synced with Buyer info
  useEffect(() => {
    setParticipants((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      copy[0] = { ...copy[0], firstName: buyerFirstName, lastName: buyerLastName, email: buyerEmail };
      return copy;
    });
  }, [buyerFirstName, buyerLastName, buyerEmail]);

  // Price calculations — prefer the selected package's real price; only fall back
  // to the trip's headline price string when no packages are configured for this trip.
  const basePriceMatch = trip.price?.match(/[\d,.]+/);
  const basePriceEUR = selectedPackage
    ? selectedPackage.price
    : (basePriceMatch ? parseFloat(basePriceMatch[0].replace(/,/g, "")) : 0) || 0;

  // Real, DB-backed add-ons from the operator's Create Trip wizard — no preset/fake
  // fallback. An empty list means this trip genuinely has no add-ons configured.
  const availableAddonsList = (trip.addonsDetailed ?? []).map((a) => ({
    name: a.name,
    title: a.name,
    price: a.price,
    sub: a.description || "",
    limit: a.limit,
  }));

  const selectedAddons: PublicAddon[] = availableAddonsList
    .map((item, i) => ({ name: item.name, price: item.price, quantity: addonQuantities[i] || 0 }))
    .filter((a) => a.quantity > 0);

  const addonsTotalEUR = selectedAddons.reduce((sum, a) => sum + (a.price || 0) * a.quantity, 0);
  const rawTotalEUR = basePriceEUR * travelers + addonsTotalEUR;
  const tripTotalEUR = Math.max(0, rawTotalEUR - discountApplied);

  // Dynamic deposit calculation — uses paymentPlan.depositAmount if configured by admin, or depositAmount
  const depositPerPerson = selectedPackage?.paymentPlan?.depositAmount != null && selectedPackage.paymentPlan.depositAmount > 0
    ? selectedPackage.paymentPlan.depositAmount
    : (selectedPackage?.depositAmount && selectedPackage.depositAmount > 0
        ? selectedPackage.depositAmount
        : Math.min(300, Math.max(100, Math.round(basePriceEUR * 0.25))));

  const depositAmountEUR = Math.min(depositPerPerson * travelers, tripTotalEUR);
  const hasDepositPlan = depositAmountEUR > 0;
  const remainingAfterDepositEUR = Math.max(0, tripTotalEUR - depositAmountEUR);
  const firstInstallmentEUR = Math.round(remainingAfterDepositEUR / 2);
  const finalInstallmentEUR = Math.max(0, remainingAfterDepositEUR - firstInstallmentEUR);

  const effectivePaymentAmountType = paymentAmountType;
  const amountDueEUR = effectivePaymentAmountType === "deposit" ? depositAmountEUR : tripTotalEUR;
  const effectivePayNowEUR = amountDueEUR;

  const fmt = (eurAmount: number) => {
    const val = eurAmount * currObj.rate;
    return `${currObj.symbol}${val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  };

  const now = Date.now();
  const departure = trip.departures?.find(
    (d) =>
      new Date(d.date).getTime() >= now &&
      ((selectedTourId && d.tourId === selectedTourId) || (selectedDate && d.date === selectedDate))
  ) || trip.departures?.[0];

  const handleApplyDiscount = async () => {
    const code = discountInput.trim().toUpperCase();
    if (!code) return;
    setDiscountLoading(true);
    try {
      const result = await validatePublicDiscount(code, trip.slug);
      if (result.valid && result.type && result.value != null) {
        const amount = result.type === "percent" ? Math.round(rawTotalEUR * (result.value / 100)) : result.value;
        setDiscountApplied(amount);
        setAppliedDiscountCode(code);
        setDiscountMsg(result.type === "percent" ? `${result.value}% discount applied!` : `€${result.value} discount applied!`);
      } else {
        setDiscountApplied(0);
        setAppliedDiscountCode(null);
        setDiscountMsg(result.message || "Invalid discount code.");
      }
    } catch {
      setDiscountApplied(0);
      setAppliedDiscountCode(null);
      setDiscountMsg("Could not validate discount code.");
    } finally {
      setDiscountLoading(false);
    }
  };



  function handleAddonQtyChange(index: number, quantity: number) {
    setAddonQuantities((prev) => ({ ...prev, [index]: quantity }));
  }

  function updateParticipant(index: number, field: keyof PublicParticipant, value: string) {
    setParticipants((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (step === 2) {
      if (buyerEmail !== buyerConfirmEmail) {
        setError("Buyer email and confirm email do not match.");
        return;
      }
    }

    if (step < 4) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (paymentMethod === "paypal" || paymentMethod === "card") {
      // PayPal/card payment is driven entirely by the PayPalButtons widget
      // rendered below (its createOrder/onApprove callbacks do the booking +
      // capture) — ignore any other submit trigger (e.g. pressing Enter) here.
      return;
    }

    setSubmitting(true);
    try {
      await createBooking(buildBookingPayload("bank"));
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function buildBookingPayload(method: Method) {
    return {
      tripSlug: trip.slug,
      name: `${buyerFirstName} ${buyerLastName}`,
      email: buyerEmail,
      phone: participants[0]?.phone || "",
      travelers,
      // Backend only distinguishes "bank" vs "paypal" — the "card" funding
      // source is a frontend PayPalButtons rendering choice, still captured
      // through the same PayPal order/capture flow.
      paymentMethod: (method === "bank" ? "bank" : "paypal") as "bank" | "paypal",
      tourId: departure?.tourId,
      departureDate: departure?.date ?? selectedDate,
      authToken: getToken() ?? undefined,
      participants,
      addons: selectedAddons.filter((a) => a.quantity > 0),
      paymentAmountType: effectivePaymentAmountType,
      packageId: selectedPackage?.id,
      discountCode: appliedDiscountCode ?? undefined,
      // Which site the customer booked from — recorded on the booking and shown
      // in the admin Payments page ("Spanish Booked Trip").
      language: getSiteLang(),
    };
  }

  const activeLangObj = LANGUAGES.find((l) => l.code === formLang) || LANGUAGES[0];

  return (
    <PageFrame
      showBackButton={false}
      marquee="coral"
      marqueeMessage={`BOOK ${trip.destination.toUpperCase()} · ${trip.dates.toUpperCase()} · SECURE YOUR SPOT · LIMITED GROUP SIZE`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] border-b border-[var(--ink)] font-mono">
        {/* LEFT COLUMN: WIZARD STEPS */}
        <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-[var(--ink)]">
          {submitted ? (
            <div className="flex flex-col gap-4 items-start">
              <span className="inline-block bg-[var(--coral)] text-[var(--paper)] border border-[var(--ink)] px-3 py-1 text-[10px] tracking-[0.22em] uppercase">
                Request received
              </span>
              <h2 className="text-2xl md:text-3xl font-bold uppercase leading-[0.95]">
                Thanks — you're almost booked.
              </h2>
              <p className="text-sm leading-relaxed max-w-md">
                We've received your details for {trip.destination}. Our team will confirm availability
                against the {departure ? formatDepartureDate(departure.date) : trip.dates.toLowerCase()} departure and follow up by email.
              </p>
              <div className="flex flex-wrap items-center gap-4 mt-2">
                <Link
                  to="/trips/$slug"
                  params={{ slug: trip.slug }}
                  className="bg-[var(--ink)] text-[var(--paper)] px-6 py-3 uppercase tracking-[0.05em] text-sm font-bold hover:bg-neutral-800 transition-colors"
                >
                  Back to {trip.destination}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-8">
              
              {/* TOP HEADER: LANGUAGE DROPDOWN */}
              <div className="flex items-center justify-between border-b border-[var(--ink)] pb-4">
                <div className={KICKER}>
                  {step === 1 ? t.package : step === 2 ? t.participantInfo : step === 3 ? t.addons : t.payment}
                </div>

                {/* ISOLATED FORM LANGUAGE SELECTOR */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setLangDropdownOpen((o) => !o)}
                    className="flex items-center gap-1.5 border border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-[oklch(0.96_0.004_90)] cursor-pointer"
                  >
                    <span>🌐 {activeLangObj.code}</span>
                    <span className="text-[9px]">▲</span>
                  </button>
                  {langDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 w-40 bg-[var(--paper)] border border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)] z-50 py-1">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => {
                            setFormLang(l.code);
                            setLangDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[var(--coral)] hover:text-white uppercase font-bold ${
                            formLang === l.code ? "bg-[var(--coral)] text-white" : ""
                          }`}
                        >
                          <span>{l.label}</span>
                          <span>{l.flag}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* STEP 1: PACKAGE */}
              {step === 1 && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid gap-6">
                    {packages.length > 0 && (
                      <div className="grid gap-3">
                        <div className={KICKER}>{t.package}</div>
                        {packages.map((pkg) => {
                          const active = pkg.id === selectedPackage?.id;
                          return (
                            <label
                              key={pkg.id}
                              className={
                                "flex items-start gap-3 p-4 border border-[var(--ink)] cursor-pointer transition-colors " +
                                (active ? "bg-[oklch(0.96_0.004_90)]" : "bg-[var(--paper)] hover:bg-[oklch(0.97_0.008_235)]")
                              }
                            >
                              <input
                                type="radio"
                                name="packageId"
                                checked={active}
                                onChange={() => setSelectedPackageId(pkg.id)}
                                className="accent-[var(--coral)] w-4 h-4 mt-0.5"
                              />
                              <div className="flex-1">
                                <div className="flex justify-between gap-3">
                                  <span className="uppercase tracking-[0.05em] font-bold text-sm">{pkg.name}</span>
                                  <span className="font-bold text-sm whitespace-nowrap">{fmt(pkg.price)}</span>
                                </div>
                                {pkg.description && (
                                  <div className="text-[var(--ink)]/80 text-sm mt-1 leading-relaxed">{pkg.description}</div>
                                )}
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    <div className="border border-[var(--ink)] p-4 sm:p-6 bg-[oklch(0.98_0.002_90)]">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-[var(--ink)] pb-4">
                        <label className="flex items-center gap-3">
                          <span className={KICKER}>{t.travelers}</span>
                          <select
                            value={travelers}
                            onChange={(e) => setTravelers(Number(e.target.value))}
                            className="border border-[var(--ink)] bg-[var(--paper)] px-3 py-2 text-sm font-mono font-bold min-w-[4.5rem] text-center focus:outline-none focus:bg-[oklch(0.96_0.004_90)] cursor-pointer shadow-sm"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="text-right">
                          <div className={KICKER}>{t.totalPricePerPerson}</div>
                          <div className="text-xl font-bold uppercase">{fmt(basePriceEUR)}</div>
                          {hasDepositPlan && (
                            <div className="text-sm font-semibold text-[var(--ink)]/80">{t.deposit}: {fmt(depositPerPerson)}</div>
                          )}
                        </div>
                      </div>

                      <div className="text-sm text-[var(--ink)]/85 space-y-1 mb-6 font-medium">
                        <div>{t.availableUntil}</div>
                        <div>{t.totalPriceIncluded}</div>
                        {((trip.bookingConditions?.length ?? 0) > 0 || (trip.cancellation?.length ?? 0) > 0) && (
                          <button
                            type="button"
                            onClick={() => setShowMoreInfo((v) => !v)}
                            aria-expanded={showMoreInfo}
                            className="text-[var(--coral)] font-bold uppercase tracking-wider hover:underline cursor-pointer"
                          >
                            {showMoreInfo ? t.readLess ?? "Read less" : t.readMore}
                          </button>
                        )}
                        {showMoreInfo && (
                          <div className="pt-3 space-y-4 normal-case font-normal text-[var(--ink)]">
                            {(trip.bookingConditions?.length ?? 0) > 0 && (
                              <div>
                                <div className="text-xs uppercase tracking-wider font-extrabold mb-1.5">Booking conditions</div>
                                <ul className="space-y-1">
                                  {trip.bookingConditions!.map((item, i) => (
                                    <li key={i} className="text-sm leading-relaxed">{cleanRawMarkup(item)}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {(trip.cancellation?.length ?? 0) > 0 && (
                              <div>
                                <div className="text-xs uppercase tracking-wider font-extrabold mb-1.5">Cancellation</div>
                                <ul className="space-y-1">
                                  {trip.cancellation!.map((item, i) => (
                                    <li key={i} className="text-sm leading-relaxed">{cleanRawMarkup(item)}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className={KICKER + " mb-3"}>{t.paymentOptions}</div>
                      <div className="grid gap-3">
                        <label
                          className={`flex items-center gap-3 p-3.5 border border-[var(--ink)] cursor-pointer transition-colors ${
                            effectivePaymentAmountType === "full" ? "bg-[oklch(0.96_0.004_90)] border-2 border-[var(--coral)]" : "bg-[var(--paper)] hover:bg-[oklch(0.97_0.008_235)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentAmountType"
                            checked={effectivePaymentAmountType === "full"}
                            onChange={() => setPaymentAmountType("full")}
                            className="accent-[var(--coral)] w-4 h-4"
                          />
                          <div className="flex-1 text-sm md:text-base uppercase tracking-[0.05em] font-bold">
                            {t.payFullAmount} — {fmt(tripTotalEUR)}
                          </div>
                        </label>

                        <label
                          className={`flex items-start gap-3 p-3.5 border border-[var(--ink)] cursor-pointer transition-colors ${
                            effectivePaymentAmountType === "deposit" ? "bg-[oklch(0.96_0.004_90)] border-2 border-[var(--coral)]" : "bg-[var(--paper)] hover:bg-[oklch(0.97_0.008_235)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentAmountType"
                            checked={effectivePaymentAmountType === "deposit"}
                            onChange={() => setPaymentAmountType("deposit")}
                            className="accent-[var(--coral)] w-4 h-4 mt-1"
                          />
                          <div className="flex-1 text-xs uppercase tracking-[0.05em]">
                            <div className="font-bold text-sm md:text-base">{t.payAmountDue} — {fmt(depositAmountEUR)}</div>
                            <div className="mt-2 space-y-1.5 text-xs md:text-sm text-[var(--ink)]/90 font-medium border-t border-[var(--ink)]/15 pt-2">
                              {selectedPackage?.paymentPlan?.schedule?.length ? (
                                selectedPackage.paymentPlan.schedule.map((item, idx) => {
                                  const isDeposit = idx === 0 || item.name.toLowerCase().includes("deposit");
                                  const itemAmount = (item.amount || 0) * travelers;
                                  return (
                                    <div key={idx} className={`flex justify-between items-center ${isDeposit ? "font-bold" : ""}`}>
                                      <span>• {fmt(itemAmount)}</span>
                                      <span className={isDeposit ? "text-[var(--coral)]" : "opacity-80"}>
                                        {item.name} {item.dueDate ? `(${item.dueDate})` : ""}
                                      </span>
                                    </div>
                                  );
                                })
                              ) : (
                                <>
                                  <div className="flex justify-between items-center font-bold">
                                    <span>• {fmt(depositAmountEUR)}</span>
                                    <span className="text-[var(--coral)]">Deposit due at booking</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span>• {fmt(firstInstallmentEUR)}</span>
                                    <span className="opacity-80">1st payment due 60 days before trip</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span>• {fmt(finalInstallmentEUR)}</span>
                                    <span className="opacity-80">Final payment due 30 days before trip</span>
                                  </div>
                                </>
                              )}
                              <div className="italic text-[10px] text-[var(--muted-foreground)] pt-1">{t.autoChargeNotice}</div>
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: PARTICIPANTS */}
              {step === 2 && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid gap-6">
                    {/* BUYER INFORMATION */}
                    <div className="border border-[var(--ink)] p-4 bg-[oklch(0.98_0.002_90)] space-y-4">
                      <div className={KICKER}>{t.buyerInfo}</div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.firstName} <span className="text-[var(--coral)]">*</span></span>
                          <input
                            required
                            type="text"
                            value={buyerFirstName}
                            onChange={(e) => setBuyerFirstName(e.target.value)}
                            className={FIELD_CLS}
                          />
                        </label>
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.lastName} <span className="text-[var(--coral)]">*</span></span>
                          <input
                            required
                            type="text"
                            value={buyerLastName}
                            onChange={(e) => setBuyerLastName(e.target.value)}
                            className={FIELD_CLS}
                          />
                        </label>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.email} <span className="text-[var(--coral)]">*</span></span>
                          <input
                            required
                            type="email"
                            value={buyerEmail}
                            onChange={(e) => setBuyerEmail(e.target.value)}
                            className={FIELD_CLS}
                          />
                        </label>
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.confirmEmail} <span className="text-[var(--coral)]">*</span></span>
                          <input
                            required
                            type="email"
                            value={buyerConfirmEmail}
                            onChange={(e) => setBuyerConfirmEmail(e.target.value)}
                            className={FIELD_CLS}
                          />
                        </label>
                      </div>
                    </div>

                    {/* EACH PARTICIPANT FORM */}
                    {participants.map((p, idx) => (
                      <div key={idx} className="border border-[var(--ink)] bg-[var(--paper)]">
                        <div className="bg-[var(--ink)] text-[var(--paper)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-between">
                          <span>Participant {idx + 1} {idx === 0 ? "(Lead)" : ""}</span>
                          <span>▲</span>
                        </div>
                        <div className="grid gap-4 p-4 sm:p-6">
                          <div className="grid gap-4 sm:grid-cols-2">
                            <label className="grid gap-2">
                              <span className={KICKER}>{t.firstName} <span className="text-[var(--coral)]">*</span></span>
                              <input required type="text" value={p.firstName} onChange={(e) => updateParticipant(idx, "firstName", e.target.value)} className={FIELD_CLS} />
                            </label>
                            <label className="grid gap-2">
                              <span className={KICKER}>{t.lastName} <span className="text-[var(--coral)]">*</span></span>
                              <input required type="text" value={p.lastName} onChange={(e) => updateParticipant(idx, "lastName", e.target.value)} className={FIELD_CLS} />
                            </label>

                            <div className="grid gap-2 sm:col-span-2">
                              <span className={KICKER}>{t.email} <span className="text-[var(--coral)]">*</span></span>
                              <input
                                required
                                type="email"
                                value={p.email || ""}
                                onChange={(e) => updateParticipant(idx, "email", e.target.value)}
                                className={FIELD_CLS}
                              />
                            </div>

                            <div className="grid gap-2">
                              <span className={KICKER}>VAT Number (Optional)</span>
                              <input type="text" placeholder={t.yourAnswer} value={p.vatNumber || ""} onChange={(e) => updateParticipant(idx, "vatNumber", e.target.value)} className={FIELD_CLS} />
                            </div>

                            <label className="grid gap-2">
                              <span className={KICKER}>Passport or DNI <span className="text-[var(--coral)]">*</span></span>
                              <input required type="text" placeholder={t.yourAnswer} value={p.passportNumber || ""} onChange={(e) => updateParticipant(idx, "passportNumber", e.target.value)} className={FIELD_CLS} />
                            </label>

                            <label className="grid gap-2 sm:col-span-2">
                              <span className={KICKER}>{t.address} <span className="text-[var(--coral)]">*</span></span>
                              <input required type="text" placeholder={t.yourAnswer} value={p.address || ""} onChange={(e) => updateParticipant(idx, "address", e.target.value)} className={FIELD_CLS} />
                            </label>

                            <label className="grid gap-2">
                              <span className={KICKER}>{t.phoneNumber} <span className="text-[var(--coral)]">*</span></span>
                              <input required type="tel" placeholder={t.yourAnswer} value={p.phone || ""} onChange={(e) => updateParticipant(idx, "phone", e.target.value)} className={FIELD_CLS} />
                            </label>

                            <div className="grid gap-2 sm:col-span-2">
                              <span className={KICKER}>{t.dateOfBirth} <span className="text-[var(--coral)]">*</span></span>
                              <div className="grid grid-cols-3 gap-2">
                                <select
                                  required
                                  value={(p.dob || "").split("-")[2] || ""}
                                  onChange={(e) => {
                                    const parts = (p.dob || "").split("-");
                                    updateParticipant(idx, "dob", `${parts[0] || "1990"}-${parts[1] || "01"}-${e.target.value.padStart(2, "0")}`);
                                  }}
                                  className={FIELD_CLS + " text-center cursor-pointer"}
                                >
                                  <option value="">DAY</option>
                                  {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                </select>

                                <select
                                  required
                                  value={(p.dob || "").split("-")[1] || ""}
                                  onChange={(e) => {
                                    const parts = (p.dob || "").split("-");
                                    updateParticipant(idx, "dob", `${parts[0] || "1990"}-${e.target.value.padStart(2, "0")}-${parts[2] || "01"}`);
                                  }}
                                  className={FIELD_CLS + " text-center cursor-pointer"}
                                >
                                  <option value="">MONTH</option>
                                  {[
                                    { num: "01", name: "JAN" }, { num: "02", name: "FEB" }, { num: "03", name: "MAR" },
                                    { num: "04", name: "APR" }, { num: "05", name: "MAY" }, { num: "06", name: "JUN" },
                                    { num: "07", name: "JUL" }, { num: "08", name: "AUG" }, { num: "09", name: "SEP" },
                                    { num: "10", name: "OCT" }, { num: "11", name: "NOV" }, { num: "12", name: "DEC" }
                                  ].map((m) => (
                                    <option key={m.num} value={m.num}>{m.name}</option>
                                  ))}
                                </select>

                                <select
                                  required
                                  value={(p.dob || "").split("-")[0] || ""}
                                  onChange={(e) => {
                                    const parts = (p.dob || "").split("-");
                                    updateParticipant(idx, "dob", `${e.target.value}-${parts[1] || "01"}-${parts[2] || "01"}`);
                                  }}
                                  className={FIELD_CLS + " text-center cursor-pointer"}
                                >
                                  <option value="">YEAR</option>
                                  {Array.from({ length: 80 }, (_, i) => String(2010 - i)).map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <label className="grid gap-2 sm:col-span-2">
                              <span className={KICKER}>{t.notesToOrganizer}</span>
                              <input type="text" placeholder={t.yourAnswer} value={p.notes || ""} onChange={(e) => updateParticipant(idx, "notes", e.target.value)} className={FIELD_CLS} />
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* REQUISITOS Y TAREAS POST-PAGO */}
                    {Array.isArray((trip as any).postBookingTasks) && (trip as any).postBookingTasks.length > 0 && (
                      <div className="border border-[var(--ink)] bg-[var(--paper)] p-4 sm:p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-[var(--ink)] pb-2.5">
                          <span className={KICKER}>Requisitos y Tareas (A completar tras la reserva)</span>
                          <span className="text-xs uppercase font-mono tracking-wider text-[var(--coral)] font-bold">Incluido por defecto</span>
                        </div>
                        <div className="grid gap-4 md:grid-cols-3">
                          {((trip as any).postBookingTasks as any[]).map((task, tIdx) => (
                            <div key={task.id || tIdx} className="border border-[var(--ink)]/30 p-3 bg-[oklch(0.98_0.002_90)] space-y-2">
                              <div className="font-bold text-xs uppercase tracking-wider text-[var(--ink)]">
                                {task.title}
                              </div>
                              <p className="text-[11px] text-[var(--ink)]/70 font-sans leading-tight">
                                {task.subtitle || "Información recopilada después del pago"}
                              </p>
                              <div className="text-[10px] uppercase font-mono font-bold text-[var(--ink)]/80 pt-1 border-t border-[var(--ink)]/10">
                                ⏱ {task.dueText || "Justo después del pago"}
                              </div>
                              <ul className="text-[11px] text-[var(--ink)]/80 list-disc list-inside space-y-0.5 pt-1 font-sans">
                                {(task.questions || []).map((q: any, qIdx: number) => (
                                  <li key={q.id || qIdx} className="truncate" title={q.label}>
                                    {q.label}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: ADD-ONS */}
              {step === 3 && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid gap-4">
                    {availableAddonsList.length === 0 && (
                      <div className="border border-[var(--ink)] p-4 bg-[oklch(0.98_0.002_90)] text-xs md:text-sm uppercase tracking-[0.05em] text-[var(--ink)]/70">
                        No add-ons available for this trip.
                      </div>
                    )}
                    {availableAddonsList.map((item, i) => {
                      const currentQ = addonQuantities[i] || 0;
                      const maxQ = Math.max(item.limit != null ? item.limit * travelers : travelers, 5);
                      const cleanSub = item.sub
                        ? item.sub.replace(new RegExp(`€\\s*${item.price}`, "gi"), "").replace(/^\s*[-–—]\s*/, "").trim()
                        : "";
                      return (
                        <div key={i} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border border-[var(--ink)] p-4 bg-[oklch(0.98_0.002_90)]">
                          <div className="space-y-1 flex-1">
                            <div className="font-bold text-sm md:text-base uppercase tracking-[0.04em]">
                              {item.name || item.title} — {fmt(item.price)}
                            </div>
                            {cleanSub && (
                              <div className="text-xs text-[var(--ink)]/70 leading-relaxed font-normal">{cleanSub}</div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs uppercase font-mono font-bold">Qty:</span>
                            <select
                              value={currentQ}
                              onChange={(e) =>
                                setAddonQuantities((prev) => ({
                                  ...prev,
                                  [i]: Number(e.target.value),
                                }))
                              }
                              className="border border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-xs font-mono font-bold cursor-pointer"
                            >
                              {Array.from({ length: maxQ + 1 }, (_, q) => q).map((num) => (
                                <option key={num} value={num}>
                                  {num}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 4: PAYMENT */}
              {step === 4 && (
                <div className="animate-in fade-in duration-300">
                  <div className="grid gap-4 border border-[var(--ink)] p-4 bg-[oklch(0.98_0.002_90)]">
                    <div className={KICKER}>{t.paymentMethod}</div>
                    {amountDueEUR <= 0 ? (
                      // Pricing isn't set up for this trip yet (no packages configured, and
                      // no fallback price string) — opening PayPal here would create a
                      // booking with nothing to charge, so the popup would just open and
                      // immediately close with no useful error. Block it with a clear
                      // message instead.
                      <div className="p-4 border border-[var(--coral)] bg-[var(--paper)] text-sm text-[var(--coral)] font-bold">
                        Pricing for this trip hasn't been set up yet, so online payment isn't
                        available. Please contact us directly to complete this booking.
                      </div>
                    ) : (
                    <>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={`p-3 text-xs md:text-sm font-bold uppercase tracking-wider border border-[var(--ink)] cursor-pointer transition-colors ${
                          paymentMethod === "card" ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] hover:bg-neutral-100"
                        }`}
                      >
                        Credit / Debit Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("paypal")}
                        className={`p-3 text-xs md:text-sm font-bold uppercase tracking-wider border border-[var(--ink)] cursor-pointer transition-colors ${
                          paymentMethod === "paypal" ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] hover:bg-neutral-100"
                        }`}
                      >
                        PayPal
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("bank")}
                        className={`p-3 text-xs md:text-sm font-bold uppercase tracking-wider border border-[var(--ink)] cursor-pointer transition-colors ${
                          paymentMethod === "bank" ? "bg-[var(--ink)] text-white" : "bg-[var(--paper)] hover:bg-neutral-100"
                        }`}
                      >
                        Bank Transfer
                      </button>
                    </div>

                    {(paymentMethod === "paypal" || paymentMethod === "card") && (
                      <div className="pt-3 space-y-3">
                        <p className="text-xs md:text-sm text-[var(--ink)]/85">
                          {paymentMethod === "card"
                            ? "Pay securely by card — no PayPal account required. Processed by PayPal."
                            : "You'll be redirected to PayPal to complete your payment securely."}
                        </p>
                        {mounted ? (
                          <PayPalButtons
                            fundingSource={paymentMethod === "card" ? FUNDING.CARD : FUNDING.PAYPAL}
                            style={{ layout: "horizontal", height: 45 }}
                            disabled={submitting}
                            forceReRender={[amountDueEUR, travelers, selectedPackage?.id, appliedDiscountCode, paymentMethod]}
                            createOrder={async () => {
                              setError(null);
                              setSubmitting(true);
                              try {
                                const booking = await createBooking(buildBookingPayload(paymentMethod));
                                if (!booking.paypalOrderId) {
                                  throw new Error("Payment service unavailable. Please try bank transfer.");
                                }
                                return booking.paypalOrderId;
                              } catch (err) {
                                setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
                                setSubmitting(false);
                                throw err;
                              }
                            }}
                            onApprove={async (data, actions) => {
                              try {
                                await confirmPaypalOrder(data.orderID);
                                setSubmitted(true);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              } catch (err) {
                                const message = err instanceof Error ? err.message : "Payment confirmation failed.";
                                if (message.startsWith("INSTRUMENT_DECLINED")) {
                                  // PayPal declined this specific funding source — send the buyer
                                  // back into the PayPal flow to pick a different card/balance,
                                  // per PayPal's own guidance, instead of dead-ending on an error.
                                  setError(message.replace(/^INSTRUMENT_DECLINED:\s*/, ""));
                                  actions.restart();
                                  return;
                                }
                                setError(message);
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            onCancel={() => setSubmitting(false)}
                            onError={() => {
                              // createOrder already set the specific reason (e.g. PayPal unreachable);
                              // PayPal then calls onError too — don't overwrite it with the generic text.
                              setError((prev) => prev ?? "Payment failed. Please try again.");
                              setSubmitting(false);
                            }}
                          />
                        ) : (
                          <div className="h-[45px] flex items-center justify-center border border-[var(--ink)]/20 text-xs text-[var(--ink)]/50">
                            Loading payment options…
                          </div>
                        )}
                      </div>
                    )}

                    {paymentMethod === "bank" && (
                      <div className="pt-3 p-4 bg-[var(--paper)] border border-[var(--ink)] space-y-2 text-xs md:text-sm font-mono">
                        <div className="font-bold uppercase text-[var(--coral)] border-b border-[var(--ink)]/20 pb-2">
                          Bank Account Details for Wire Transfer
                        </div>
                        <div><span className="font-bold">Account Holder:</span> {bankSettings?.bankAccountHolder || bankSettings?.account_holder || "Artchitectours SL"}</div>
                        <div><span className="font-bold">IBAN:</span> {bankSettings?.bankIban || bankSettings?.iban || "ES89 2100 0000 0000 0000 0000"}</div>
                        <div><span className="font-bold">BIC / SWIFT:</span> {bankSettings?.bankSwift || bankSettings?.swift_bic || "ESBBESMMXXX"}</div>
                        <div><span className="font-bold">Bank Name:</span> {bankSettings?.bankName || bankSettings?.bank_name || "CaixaBank"}</div>
                        <p className="text-[var(--ink)]/85 text-xs md:text-sm leading-relaxed pt-2 border-t border-gray-200 font-medium">
                          We'll email wire instructions and a booking reference after you submit. Your spot is held for 48 hours pending transfer confirmation.
                        </p>
                      </div>
                    )}
                    </>
                    )}
                  </div>
                </div>
              )}

              {/* DISCOUNT CODE BOX (LEFT COLUMN) */}
              <div className="border border-[var(--ink)] bg-[oklch(0.98_0.002_90)] p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className={KICKER}>
                    🎟️ {t.discountCode}
                  </span>
                  {appliedDiscountCode && (
                    <span className="text-[10px] bg-emerald-700 text-white px-2.5 py-0.5 font-bold uppercase tracking-wide">
                      ✓ {appliedDiscountCode} (-{fmt(discountApplied)})
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="ENTER DISCOUNT OR PROMO CODE"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyDiscount();
                      }
                    }}
                    className={FIELD_CLS + " flex-1 py-2 text-xs md:text-sm uppercase font-mono font-bold"}
                  />
                  <button
                    type="button"
                    onClick={handleApplyDiscount}
                    disabled={discountLoading || !discountInput.trim()}
                    className="border border-[var(--ink)] bg-[var(--coral)] text-white px-5 py-2 text-xs md:text-sm font-bold uppercase hover:bg-[var(--ink)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {discountLoading ? "…" : t.apply}
                  </button>
                </div>

                {discountMsg && (
                  <div
                    className={`text-xs font-bold uppercase tracking-wide p-2.5 border ${
                      discountApplied > 0
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-red-50 text-red-700 border-red-300"
                    }`}
                  >
                    {discountMsg}
                  </div>
                )}
              </div>

              {error && (
                <div className="text-xs text-red-600 border border-red-600 px-3 py-2 uppercase font-bold">{error}</div>
              )}

              <div className="flex gap-4 items-center">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    if (step > 1) {
                      setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
                    } else {
                      if (typeof window !== "undefined" && window.history.state?.idx > 0) {
                        router.history.back();
                      } else {
                        navigate({ to: "/trips/$slug", params: { slug: trip.slug } });
                      }
                    }
                  }}
                  className="border border-[var(--ink)] px-6 py-3 uppercase tracking-[0.05em] text-sm font-bold hover:bg-[oklch(0.97_0.008_235)] transition-colors cursor-pointer"
                >
                  {t.back}
                </button>
                {!(step === 4 && (paymentMethod === "paypal" || paymentMethod === "card")) && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bg-[var(--ink)] text-[var(--paper)] px-8 py-3.5 text-sm uppercase font-bold tracking-[0.15em] border border-[var(--ink)] hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    {submitting ? "Sending..." : step < 4 ? t.continue : t.confirmBooking} {!submitting && <span aria-hidden>→</span>}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: NON-SCROLLING STICKY SUMMARY CARD */}
        <div className="sticky top-6 h-fit border border-[var(--ink)] bg-[var(--paper)]">
          {/* TRIP HERO IMAGE WITH TITLE OVERLAY */}
          <div className="relative aspect-[16/9] overflow-hidden border-b border-[var(--ink)]">
            <img src={trip.image} alt={trip.destination} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <h2 className="absolute bottom-3 left-4 right-4 text-xl md:text-2xl font-extrabold uppercase text-white drop-shadow-md leading-tight">
              {trip.destination}
            </h2>
          </div>

          <div className="p-5 flex flex-col gap-3.5 bg-[oklch(0.98_0.002_90)]">
            <Link
              to="/trips/$slug"
              params={{ slug: trip.slug }}
              className="text-xs md:text-sm tracking-[0.14em] uppercase hover:underline w-fit font-bold"
            >
              ← Back to trip
            </Link>

            <div className="flex items-center justify-between border-b border-[var(--ink)] pb-2.5">
              <div className={KICKER}>{t.yourBooking}</div>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="border border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1 text-xs font-bold uppercase cursor-pointer"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                ))}
              </select>
            </div>

            {departure && (
              <div className="inline-flex items-center gap-2 w-fit bg-[var(--paleblue)] border border-[var(--ink)] px-2.5 py-1">
                <span className={KICKER}>Departure</span>
                <span className="text-xs font-bold uppercase">{formatDepartureDate(departure.date)}</span>
              </div>
            )}

            <div className="flex justify-between items-end border-b border-[var(--ink)] pb-2.5">
              <div className={KICKER}>Travelers x {travelers}</div>
              <div className="text-sm md:text-base font-bold uppercase">{fmt(basePriceEUR * travelers)}</div>
            </div>

            {selectedAddons.length > 0 && (
              <div className="flex flex-col gap-1.5 border-b border-[var(--ink)] pb-2.5">
                <div className={KICKER}>Add-ons</div>
                {selectedAddons.map((a, i) => (
                  <div key={i} className="flex justify-between items-start text-xs font-medium">
                    <span>{a.name} (x{a.quantity})</span>
                    <span className="font-bold">{fmt((a.price ?? 0) * a.quantity)}</span>
                  </div>
                ))}
              </div>
            )}

            {discountApplied > 0 && (
              <div className="flex justify-between items-center text-emerald-700 font-bold text-xs border-b border-[var(--ink)]/20 pb-2">
                <span>Discount ({appliedDiscountCode}):</span>
                <span>-{fmt(discountApplied)}</span>
              </div>
            )}

            <div className="flex justify-between items-end border-b border-[var(--ink)] pb-2.5">
              <div className={KICKER}>{t.tripTotal}</div>
              <div className="text-xl md:text-2xl font-bold uppercase">{fmt(tripTotalEUR)}</div>
            </div>

            <div className="flex justify-between items-end bg-[var(--ink)] text-[var(--paper)] p-3.5 mt-1">
              <div className="text-xs tracking-[0.14em] uppercase flex items-center gap-2 font-bold">
                {t.dueAtBooking}
                <span className="w-3.5 h-3.5 rounded-full border border-[var(--paper)] inline-flex items-center justify-center text-[9px]">i</span>
              </div>
              <div className="text-xl md:text-2xl font-extrabold uppercase">
                {fmt(amountDueEUR)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
