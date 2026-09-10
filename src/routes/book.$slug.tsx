import { useState, useEffect } from "react";
import { createFileRoute, notFound, Link, useNavigate } from "@tanstack/react-router";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { PageFrame } from "@/components/site/PageFrame";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchTrip, fetchBankTransferSettings, createBooking, confirmBookingPayment, validatePublicDiscount, PublicParticipant, PublicAddon } from "@/lib/api";
import { getToken, getUser, sendOtp, verifyOtp } from "@/lib/auth";
import { cleanRawMarkup } from "@/lib/sanitizeProgramText";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string);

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
    <Elements stripe={stripePromise}>
      <BookingForm />
    </Elements>
  );
}

function BookingForm() {
  const { trip, bankSettings } = Route.useLoaderData();
  const { date: selectedDate, tourId: selectedTourId } = Route.useSearch();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Language & Currency State
  const [formLang, setFormLang] = useState<FormLang>("EN");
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
  type Method = "card" | "bank";
  const [paymentMethod, setPaymentMethod] = useState<Method>("card");
  const [cardHolderName, setCardHolderName] = useState("");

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
    price: a.price,
    sub: a.description || "Optional trip add-on service",
    limit: a.limit,
  }));

  const selectedAddons: PublicAddon[] = availableAddonsList
    .map((item, i) => ({ name: item.name, price: item.price, quantity: addonQuantities[i] || 0 }))
    .filter((a) => a.quantity > 0);

  const addonsTotalEUR = selectedAddons.reduce((sum, a) => sum + (a.price || 0) * a.quantity, 0);
  const rawTotalEUR = basePriceEUR * travelers + addonsTotalEUR;
  const tripTotalEUR = Math.max(0, rawTotalEUR - discountApplied);

  // Deposit/installments come only from the selected package's real config — never
  // invented. hasDepositPlan is false (pay-in-full only) when the package defines none.
  const hasDepositPlan = !!(selectedPackage?.depositAmount && selectedPackage.depositAmount > 0);
  const depositAmountEUR = hasDepositPlan ? Math.min(selectedPackage!.depositAmount! * travelers, tripTotalEUR) : 0;
  const installmentCount = hasDepositPlan ? (selectedPackage?.installmentCount || 0) : 0;
  const remainingAfterDepositEUR = Math.max(0, tripTotalEUR - depositAmountEUR);
  const perInstallmentEUR = installmentCount > 0 ? remainingAfterDepositEUR / installmentCount : 0;
  const firstInstallmentEUR = Math.round(remainingAfterDepositEUR / 2);
  const finalInstallmentEUR = Math.max(0, remainingAfterDepositEUR - firstInstallmentEUR);
  const effectivePaymentAmountType = hasDepositPlan ? paymentAmountType : "full";
  const amountDueEUR = effectivePaymentAmountType === "deposit" ? Math.min(depositAmountEUR, tripTotalEUR) : tripTotalEUR;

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

    setSubmitting(true);
    try {
      const booking = await createBooking({
        tripSlug: trip.slug,
        name: `${buyerFirstName} ${buyerLastName}`,
        email: buyerEmail,
        phone: participants[0]?.phone || "",
        travelers,
        paymentMethod: paymentMethod === "card" ? "card" : "bank",
        tourId: departure?.tourId,
        departureDate: departure?.date ?? selectedDate,
        authToken: getToken() ?? undefined,
        participants,
        addons: selectedAddons.filter((a) => a.quantity > 0),
        paymentAmountType: effectivePaymentAmountType,
        packageId: selectedPackage?.id,
        discountCode: appliedDiscountCode ?? undefined,
      });

      if (paymentMethod === "card") {
        if (!booking.clientSecret || !stripe || !elements) {
          throw new Error("Card payment service unavailable. Please try bank transfer.");
        }
        const cardElement = elements.getElement(CardElement);
        if (!cardElement) throw new Error("Card details are missing.");
        const nameOnCard = cardHolderName.trim() || `${buyerFirstName} ${buyerLastName}`;
        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(booking.clientSecret, {
          payment_method: { card: cardElement, billing_details: { name: nameOnCard, email: buyerEmail } },
        });
        if (stripeError) throw new Error(stripeError.message);
        if (paymentIntent?.status !== "succeeded") throw new Error("Payment could not be completed.");
        await confirmBookingPayment(paymentIntent.id);
      }

      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const activeLangObj = LANGUAGES.find((l) => l.code === formLang) || LANGUAGES[0];

  return (
    <PageFrame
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
                            <div className="text-sm font-semibold text-[var(--ink)]/80">{t.deposit}: {fmt(selectedPackage!.depositAmount!)}</div>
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
                        {hasDepositPlan && (
                          <label className="flex items-start gap-3 p-3 border border-[var(--ink)] cursor-pointer hover:bg-[oklch(0.96_0.004_90)] transition-colors">
                            <input
                              type="radio"
                              name="paymentAmountType"
                              checked={paymentAmountType === "deposit"}
                              onChange={() => setPaymentAmountType("deposit")}
                              className="accent-[var(--coral)] w-4 h-4 mt-0.5"
                            />
                            <div className="flex-1 text-xs uppercase tracking-[0.05em]">
                              <div className="font-bold text-sm md:text-base">{t.payAmountDue} — {fmt(depositAmountEUR)}</div>
                              <div className="mt-2 space-y-1.5 text-xs md:text-sm text-[var(--ink)]/90 font-medium border-t border-[var(--ink)]/15 pt-2">
                                {selectedPackage?.paymentPlan?.schedule?.length ? (
                                  selectedPackage.paymentPlan.schedule.map((item, idx) => {
                                    const isDeposit = idx === 0 || item.name.toLowerCase().includes("deposit") || item.name.toLowerCase().includes("depósito");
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
                                      <span className="text-[var(--coral)]">{t.depositDueAtBooking}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>• {fmt(firstInstallmentEUR)}</span>
                                      <span className="opacity-80">{t.firstPaymentDue || "1er pago debido 60 días antes del viaje"}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>• {fmt(finalInstallmentEUR)}</span>
                                      <span className="opacity-80">{t.finalPaymentDue || "Pago final debido 30 días antes del viaje"}</span>
                                    </div>
                                  </>
                                )}
                                <div className="italic text-[10px] text-[var(--muted-foreground)] pt-1">{t.autoChargeNotice}</div>
                              </div>
                            </div>
                          </label>
                        )}

                        <label className="flex items-center gap-3 p-3 border border-[var(--ink)] cursor-pointer hover:bg-[oklch(0.96_0.004_90)] transition-colors">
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
                    <div className="border border-[var(--ink)] p-4 sm:p-6 bg-[oklch(0.98_0.002_90)]">
                      <div className="text-sm md:text-base font-extrabold uppercase font-mono tracking-wider text-[var(--ink)] mb-4 pb-2 border-b border-[var(--ink)]">
                        {t.buyerInfo}
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.firstName} <span className="text-[var(--coral)]">*</span></span>
                          <input required type="text" value={buyerFirstName} onChange={(e) => setBuyerFirstName(e.target.value)} className={FIELD_CLS} />
                        </label>
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.lastName} <span className="text-[var(--coral)]">*</span></span>
                          <input required type="text" value={buyerLastName} onChange={(e) => setBuyerLastName(e.target.value)} className={FIELD_CLS} />
                        </label>
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.email} <span className="text-[var(--coral)]">*</span></span>
                          <input required type="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} className={FIELD_CLS} />
                        </label>
                        <label className="grid gap-2">
                          <span className={KICKER}>{t.confirmEmail} <span className="text-[var(--coral)]">*</span></span>
                          <input required type="email" value={buyerConfirmEmail} onChange={(e) => setBuyerConfirmEmail(e.target.value)} className={FIELD_CLS} />
                        </label>
                      </div>
                    </div>

                    {/* PARTICIPANTS */}
                    {participants.map((p, idx) => (
                      <div key={idx} className="border border-[var(--ink)] p-4 sm:p-6 bg-[oklch(0.98_0.002_90)]">
                        <div className="text-sm md:text-base font-extrabold uppercase font-mono tracking-wider text-[var(--ink)] mb-4 pb-2 border-b border-[var(--ink)] flex justify-between items-center">
                          <span>{t.participantInformation} {travelers > 1 ? `#${idx + 1}` : ""}</span>
                          <span>▲</span>
                        </div>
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

                          <label className="grid gap-2 sm:col-span-2">
                            <span className={KICKER}>{t.vatPassport} <span className="text-[var(--coral)]">*</span></span>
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

                          <label className="grid gap-2">
                            <span className={KICKER}>{t.dateOfBirth} <span className="text-[var(--coral)]">*</span></span>
                            <input required type="date" value={p.dob || ""} onChange={(e) => updateParticipant(idx, "dob", e.target.value)} className={FIELD_CLS} />
                          </label>

                          <label className="grid gap-2 sm:col-span-2">
                            <span className={KICKER}>{t.notesToOrganizer}</span>
                            <input type="text" placeholder={t.yourAnswer} value={p.notes || ""} onChange={(e) => updateParticipant(idx, "notes", e.target.value)} className={FIELD_CLS} />
                          </label>
                        </div>
                      </div>
                    ))}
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
                      const maxQ = item.limit != null ? item.limit * travelers : travelers;
                      return (
                        <div key={i} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border border-[var(--ink)] p-4 bg-[oklch(0.98_0.002_90)]">
                          <div className="flex-1">
                            <div className="uppercase tracking-[0.05em] font-bold text-sm md:text-base">{item.name} — {fmt(item.price)}</div>
                            <div className="text-[var(--ink)]/85 text-xs md:text-sm mt-1 leading-relaxed font-medium">{item.sub}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Select value={String(currentQ)} onValueChange={(v) => handleAddonQtyChange(i, Number(v))}>
                              <SelectTrigger className="border border-[var(--ink)] bg-[var(--paper)] rounded-none px-3 py-2 h-auto text-sm font-mono font-bold min-w-[4.5rem] justify-center gap-2 focus:outline-none focus:bg-[oklch(0.96_0.004_90)] cursor-pointer shadow-sm">
                                <SelectValue />
                              </SelectTrigger>
                              {/* Cap the popup to ~10 rows tall so a large limit (e.g. 20) scrolls
                                  instead of dumping every option on screen at once. */}
                              <SelectContent className="max-h-[19rem] rounded-none border-[var(--ink)]">
                                {[...Array(maxQ + 1).keys()].map((n) => (
                                  <SelectItem key={n} value={String(n)} className="font-mono">
                                    {n}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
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
                  <div className="grid gap-4">
                    <div className="grid gap-3">
                      {[
                        { id: "card", label: "Credit / Debit Card" },
                        { id: "bank", label: "Bank Transfer" },
                      ].map((m) => {
                        const active = paymentMethod === m.id;
                        return (
                          <div key={m.id} className="border border-[var(--ink)]">
                            <button
                              type="button"
                              onClick={() => setPaymentMethod(m.id as Method)}
                              className={
                                "w-full flex items-center justify-between px-4 py-3.5 text-left transition-colors font-bold uppercase text-xs md:text-sm tracking-wider cursor-pointer " +
                                (active ? "bg-[var(--ink)] text-[var(--paper)]" : "bg-[var(--paper)] text-[var(--ink)] hover:bg-[oklch(0.97_0.008_235)]")
                              }
                            >
                              <span>{m.label}</span>
                              <span className={"h-3.5 w-3.5 rounded-full border " + (active ? "bg-[var(--paper)] border-[var(--paper)]" : "border-[var(--ink)]")} />
                            </button>

                            {active && m.id === "card" && (
                              <div className="p-4 border-t border-[var(--ink)] bg-[var(--paper)] grid gap-4">
                                <label className="grid gap-2">
                                  <span className={KICKER}>Name on card <span className="text-[var(--coral)]">*</span></span>
                                  <input
                                    type="text"
                                    placeholder="First and last name on card"
                                    value={cardHolderName}
                                    onChange={(e) => setCardHolderName(e.target.value)}
                                    className={FIELD_CLS}
                                  />
                                </label>
                                <label className="grid gap-2">
                                  <span className={KICKER}>Card details <span className="text-[var(--coral)]">*</span></span>
                                  <div className={FIELD_CLS + " normal-case"}>
                                    <CardElement options={{ style: { base: { fontSize: "15px" } } }} />
                                  </div>
                                </label>
                              </div>
                            )}

                            {active && m.id === "bank" && (
                              <div className="p-4 border-t border-[var(--ink)] bg-[var(--paper)] grid gap-3 text-xs md:text-sm">
                                <div className="grid gap-1">
                                  <span className={KICKER}>Account holder name</span>
                                  <div className="font-bold border border-[var(--ink)] p-2.5 bg-[oklch(0.98_0.002_90)] uppercase text-xs md:text-sm">
                                    {bankSettings?.bankAccountHolder || "—"}
                                  </div>
                                </div>
                                <div className="grid gap-1">
                                  <span className={KICKER}>IBAN / Account number</span>
                                  <div className="font-bold border border-[var(--ink)] p-2.5 bg-[oklch(0.98_0.002_90)] uppercase text-xs md:text-sm">
                                    {bankSettings?.bankIban || "—"}
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div className="grid gap-1">
                                    <span className={KICKER}>SWIFT / BIC</span>
                                    <div className="font-bold border border-[var(--ink)] p-2.5 bg-[oklch(0.98_0.002_90)] uppercase text-xs md:text-sm">
                                      {bankSettings?.bankSwift || "—"}
                                    </div>
                                  </div>
                                  <div className="grid gap-1">
                                    <span className={KICKER}>Bank name</span>
                                    <div className="font-bold border border-[var(--ink)] p-2.5 bg-[oklch(0.98_0.002_90)] uppercase text-xs md:text-sm">
                                      {bankSettings?.bankName || "—"}
                                    </div>
                                  </div>
                                </div>
                                <p className="text-[var(--ink)]/85 text-xs md:text-sm leading-relaxed pt-2 border-t border-gray-200 font-medium">
                                  We'll email wire instructions and a booking reference after you submit. Your spot is held for 48 hours pending transfer confirmation.
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-xs text-red-600 border border-red-600 px-3 py-2 uppercase font-bold">{error}</div>
              )}

              <div className="flex gap-4 items-center">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => { setError(null); setStep((s) => (s - 1) as 1 | 2 | 3 | 4); }}
                    className="border border-[var(--ink)] px-6 py-3 uppercase tracking-[0.05em] text-sm font-bold hover:bg-[oklch(0.97_0.008_235)] transition-colors"
                  >
                    {t.back}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[var(--ink)] text-[var(--paper)] px-8 py-3.5 text-sm uppercase font-bold tracking-[0.15em] border border-[var(--ink)] hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  {submitting ? "Sending..." : step < 4 ? t.continue : t.confirmBooking} {!submitting && <span aria-hidden>→</span>}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT COLUMN: STICKY BOOKING SUMMARY CARD */}
        <div className="sticky top-0 h-fit max-h-screen overflow-y-auto">
          {/* TRIP HERO IMAGE WITH TITLE OVERLAY */}
          <div className="relative aspect-[4/3] overflow-hidden border-b border-[var(--ink)]">
            <img src={trip.image} alt={trip.destination} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <h2 className="absolute bottom-4 left-4 right-4 text-2xl md:text-3xl font-extrabold uppercase text-white drop-shadow-md leading-tight">
              {trip.destination}
            </h2>
          </div>

          <div className="p-6 md:p-10 flex flex-col gap-4 bg-[oklch(0.98_0.002_90)]">
            <Link
              to="/trips/$slug"
              params={{ slug: trip.slug }}
              className="text-xs md:text-sm tracking-[0.14em] uppercase hover:underline w-fit font-bold"
            >
              ← Back to trip
            </Link>

            <div className="flex items-center justify-between border-b border-[var(--ink)] pb-3">
              <div className={KICKER}>{t.yourBooking}</div>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="border border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1.5 text-xs md:text-sm font-bold uppercase cursor-pointer"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                ))}
              </select>
            </div>

            {/* DISCOUNT CODE */}
            <div className="flex gap-2 border-b border-[var(--ink)] pb-4">
              <input
                type="text"
                placeholder={t.discountCode}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className={FIELD_CLS + " flex-1 py-2 text-xs md:text-sm"}
              />
              <button
                type="button"
                onClick={handleApplyDiscount}
                disabled={discountLoading || !discountInput.trim()}
                className="border border-[var(--ink)] bg-[var(--paper)] px-4 py-2 text-xs md:text-sm font-bold uppercase hover:bg-[var(--coral)] hover:text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {discountLoading ? "…" : t.apply}
              </button>
            </div>
            {discountMsg && <div className="text-xs md:text-sm text-emerald-700 font-bold">{discountMsg}</div>}

            {departure && (
              <div className="inline-flex items-center gap-2 w-fit bg-[var(--paleblue)] border border-[var(--ink)] px-3 py-1.5">
                <span className={KICKER}>Departure</span>
                <span className="text-xs md:text-sm font-bold uppercase">{formatDepartureDate(departure.date)}</span>
              </div>
            )}

            <div className="flex justify-between items-end border-b border-[var(--ink)] pb-3 mt-2">
              <div className={KICKER}>Travelers x {travelers}</div>
              <div className="text-sm md:text-base font-bold uppercase">{fmt(basePriceEUR * travelers)}</div>
            </div>

            {selectedAddons.length > 0 && (
              <div className="flex flex-col gap-2 border-b border-[var(--ink)] pb-3">
                <div className={KICKER}>Add-ons</div>
                {selectedAddons.map((a, i) => (
                  <div key={i} className="flex justify-between items-start text-xs md:text-sm font-medium">
                    <span>{a.name} (x{a.quantity})</span>
                    <span className="font-bold">{fmt((a.price ?? 0) * a.quantity)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between items-end border-b border-[var(--ink)] pb-3">
              <div className={KICKER}>{t.tripTotal}</div>
              <div className="text-xl md:text-2xl font-bold uppercase">{fmt(tripTotalEUR)}</div>
            </div>

            <div className="flex justify-between items-end bg-[var(--ink)] text-[var(--paper)] p-4 mt-2">
              <div className="text-xs md:text-sm tracking-[0.14em] uppercase flex items-center gap-2 font-bold">
                {t.dueAtBooking}
                <span className="w-4 h-4 rounded-full border border-[var(--paper)] inline-flex items-center justify-center text-[10px]">i</span>
              </div>
              <div className="text-2xl md:text-3xl font-extrabold uppercase">
                {fmt(amountDueEUR)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageFrame>
  );
}
