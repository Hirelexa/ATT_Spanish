import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Facebook, Instagram, Youtube, Mail, MapPin } from "lucide-react";
import brasilia from "@/assets/trip-brasilia.jpg";
import passportCover from "@/assets/contact-passport.jpg";
import newsletterCover from "@/assets/contact-newsletter.jpg";
import { PageFrame } from "@/components/site/PageFrame";
import { CTAButton } from "@/components/site/CTAButton";
import { createInquiry, subscribeNewsletter, fetchCmsPage, getCmsSection, fetchCmsForm, parseCmsOption, type CmsFormField } from "@/lib/api";

const fieldLabelClass = "text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]";
const fieldClass =
  "border border-[var(--ink)] bg-[var(--paper)] px-4 py-3.5 text-[15px] uppercase tracking-[0.05em] text-[var(--ink)] focus:outline-none focus:bg-[var(--paleblue)]";

const SOCIAL_ICONS: Record<string, typeof Facebook> = {
  facebook: Facebook,
  "reseñas en google": MapPin,
  "google reviews": MapPin,
  instagram: Instagram,
  youtube: Youtube,
  email: Mail,
};

const DEFAULT_CONTACT_INFO = [
  "Email · info@artchitectours.com",
  "Skype · Artchitectourstravel",
  "España · +34 935 196 690",
  "EE.UU. · +1 646 741 2375",
  "R.U. · +44 203 318 2153",
  "Francia · +33 184 886 993",
  "México · +52 554 161 4970",
  "Brasil · +55 113 958 8474",
  "Sede central · Barcelona · ES",
  "Lun–Vie · 9:30h–18:00h CET",
  "Respuesta en 24/48 horas, Lun–Vie.",
];
const DEFAULT_SOCIAL = [
  { label: "Facebook", href: "https://www.facebook.com/artchitectourstravel" },
  { label: "Reseñas en Google", href: "https://www.google.com/maps/search/?api=1&query=Artchitectours" },
  { label: "Instagram", href: "https://www.instagram.com/artchitectours/" },
  { label: "Youtube", href: "https://www.youtube.com/user/artchitectoursEsp" },
  { label: "Email", href: "mailto:info@artchitectours.com" },
];
const DEFAULT_WORLDWIDE_LINKS = [
  { label: "España", href: "https://artchitectours.es" },
  { label: "Francia", href: "https://artchitectours.fr" },
  { label: "Cataluña", href: "https://artchitectours.cat" },
  { label: "Brasil", href: "https://artchitectours.com.br" },
];

const SITE_FLAGS: [RegExp, string][] = [
  [/engl|global/i, "🌐"],
  [/spa|españa|espana/i, "🇪🇸"],
  [/fran/i, "🇫🇷"],
  [/catal/i, "🔶"],
  [/bra[sz]il/i, "🇧🇷"],
  [/ital/i, "🇮🇹"],
  [/portug/i, "🇵🇹"],
];
function siteFlag(label: string): string {
  for (const [re, flag] of SITE_FLAGS) if (re.test(label)) return flag;
  return "🌐";
}

const DEFAULT_PASSPORT_TRIPS: [string, string][] = [
  ["A partir de 2 viajes", "5% de dto."],
  ["A partir de 3–4 viajes", "10% de dto."],
  ["A partir de 5–6 viajes", "15% de dto."],
  ["A partir de 7–8 viajes", "20% de dto."],
];
const DEFAULT_PASSPORT_VISITS: [string, string][] = [
  ["A partir de 2 visitas", "10% de dto."],
  ["A partir de 3–4 visitas", "20% de dto."],
  ["A partir de 5–6 visitas", "25% de dto."],
  ["A partir de 7–8 visitas", "Tour gratuito"],
];

export const Route = createFileRoute("/contact")({
  loader: async () => {
    const [cmsPage, contactForm, newsletterForm, passportForm] = await Promise.all([
      fetchCmsPage("contact", "ESP"),
      fetchCmsForm("contact", "ESP"),
      fetchCmsForm("newsletter", "ESP"),
      fetchCmsForm("passport", "ESP"),
    ]);
    return { cmsPage, contactForm, newsletterForm, passportForm };
  },
  head: () => ({
    meta: [
      { title: "Contacto — Artchitectours" },
      { name: "description", content: "Ponte en contacto con Artchitectours. Boletín informativo, pasaporte, redes sociales." },
      { property: "og:title", content: "Contacto — Artchitectours" },
      { property: "og:description", content: "Ponte en contacto con Artchitectours." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { cmsPage, contactForm: initialContactForm, newsletterForm: initialNewsletterForm, passportForm: initialPassportForm } = Route.useLoaderData();
  const [contactForm, setContactForm] = useState(initialContactForm);
  const [newsletterForm, setNewsletterForm] = useState(initialNewsletterForm);
  const [passportForm, setPassportForm] = useState(initialPassportForm);
  const [contactFormLang, setContactFormLang] = useState("ESP");
  const [newsletterFormLang, setNewsletterFormLang] = useState("ESP");
  const [passportFormLang, setPassportFormLang] = useState("ESP");

  useEffect(() => {
    if (contactFormLang === "ESP") {
      setContactForm(initialContactForm);
      return;
    }
    fetchCmsForm("contact", contactFormLang).then((res) => {
      if (res) setContactForm(res);
    });
  }, [contactFormLang, initialContactForm]);

  useEffect(() => {
    if (newsletterFormLang === "ESP") {
      setNewsletterForm(initialNewsletterForm);
      return;
    }
    fetchCmsForm("newsletter", newsletterFormLang).then((res) => {
      if (res) setNewsletterForm(res);
    });
  }, [newsletterFormLang, initialNewsletterForm]);

  useEffect(() => {
    if (passportFormLang === "ESP") {
      setPassportForm(initialPassportForm);
      return;
    }
    fetchCmsForm("passport", passportFormLang).then((res) => {
      if (res) setPassportForm(res);
    });
  }, [passportFormLang, initialPassportForm]);

  const infoCms = getCmsSection(cmsPage, "info");
  const formHeading = infoCms?.title || "Cuéntanos sobre tu viaje";
  const formIntro = infoCms?.body || "¿Quieres recibir información sobre alguno de nuestros servicios o destinos? ¡Contáctanos!";
  const contactInfoLines = infoCms?.subtitle ? infoCms.subtitle.split("\n") : DEFAULT_CONTACT_INFO;

  const socialCms = getCmsSection(cmsPage, "social");
  const socialLinks = (socialCms?.items?.length ? socialCms.items.map((i) => ({ label: i.title || "", href: i.linkUrl || "#" })) : DEFAULT_SOCIAL).filter((s) => !/tripadvisor/i.test(s.label));

  const worldwideCms = getCmsSection(cmsPage, "worldwide");
  const worldwideCaption = worldwideCms?.subtitle || "También sobre el terreno en Brasil";
  const worldwideHeading = worldwideCms?.title || "Sitios locales, dondequiera que vamos";
  const worldwideImage = worldwideCms?.imageUrl || brasilia;
  const worldwideLinks = worldwideCms?.items?.length ? worldwideCms.items.map((i) => ({ label: i.title || "", href: i.linkUrl || "#" })) : DEFAULT_WORLDWIDE_LINKS;

  const passportCms = getCmsSection(cmsPage, "passport");
  const passportIntro =
    passportCms?.body ||
    "Artchitectours quiere premiar tu fidelidad: gracias por confiar en nosotros. Cada viaje o visita guiada reservada te otorga un visado en tu pasaporte digital (enviado en PDF); acumúlalos para obtener mejores descuentos en tus próximos viajes.";
  const passportImage = passportCms?.imageUrl || passportCover;
  const passportTripsCms = getCmsSection(cmsPage, "passport_trips");
  const passportTrips = passportTripsCms?.items?.length ? passportTripsCms.items.map((i) => [i.title || "", i.body || ""] as [string, string]) : DEFAULT_PASSPORT_TRIPS;
  const passportVisitsCms = getCmsSection(cmsPage, "passport_visits");
  const passportVisits = passportVisitsCms?.items?.length ? passportVisitsCms.items.map((i) => [i.title || "", i.body || ""] as [string, string]) : DEFAULT_PASSPORT_VISITS;

  const newsletterCms = getCmsSection(cmsPage, "newsletter");
  const newsletterHeading = newsletterCms?.title || "Suscripción al Boletín Informativo";

  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterSent, setNewsletterSent] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);

  const [passportSubmitting, setPassportSubmitting] = useState(false);
  const [passportSent, setPassportSent] = useState(false);
  const [passportError, setPassportError] = useState<string | null>(null);

  const KNOWN_INQUIRY_FIELDS = ["firstName", "lastName", "email", "phone", "destination", "groupSize", "inquiryType", "message", "language", "subscribeNewsletter"];

  function collectExtraFieldNotes(form: FormData, fields: CmsFormField[] | undefined, known: string[]): string[] {
    if (!fields) return [];
    const notes: string[] = [];
    for (const f of fields) {
      if (known.includes(f.name)) continue;
      const v = form.get(f.name);
      if (v) notes.push(`${f.label}: ${v}`);
    }
    return notes;
  }

  async function handleInquirySubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setInquiryError(null);
    setInquirySubmitting(true);
    const form = new FormData(formEl);
    const extraNotes = collectExtraFieldNotes(form, contactForm?.fields, KNOWN_INQUIRY_FIELDS);
    let message = String(form.get("message") ?? "");
    if (extraNotes.length) message = message ? `${message}\n\n${extraNotes.join("\n")}` : extraNotes.join("\n");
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
        language: String(form.get("language") ?? "Spanish"),
        subscribeNewsletter: form.get("subscribeNewsletter") === "on" || form.get("subscribeNewsletter") === "true",
      });
      setInquirySent(true);
      formEl.reset();
    } catch (err) {
      setInquiryError(err instanceof Error ? err.message : "Algo salió mal. Por favor inténtalo de nuevo.");
    } finally {
      setInquirySubmitting(false);
    }
  }

  async function handleNewsletterSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setNewsletterError(null);
    setNewsletterSubmitting(true);
    const form = new FormData(formEl);
    const extraNotes = collectExtraFieldNotes(form, newsletterForm?.fields, KNOWN_INQUIRY_FIELDS);
    let message = String(form.get("message") ?? "");
    if (extraNotes.length) message = message ? `${message}\n\n${extraNotes.join("\n")}` : extraNotes.join("\n");
    try {
      await subscribeNewsletter({
        email: String(form.get("email") ?? ""),
        firstName: String(form.get("firstName") ?? ""),
        lastName: String(form.get("lastName") ?? ""),
        phone: String(form.get("phone") ?? "") || undefined,
        destination: String(form.get("destination") ?? ""),
        groupSize: Number(form.get("groupSize") ?? "1"),
        inquiryType: String(form.get("inquiryType") ?? "Suscripción al Boletín"),
        message,
        subscribeNewsletter: form.get("subscribeNewsletter") === "true",
        language: String(form.get("language") ?? "Spanish"),
      });
      setNewsletterSent(true);
      formEl.reset();
    } catch (err) {
      setNewsletterError(err instanceof Error ? err.message : "Algo salió mal. Por favor inténtalo de nuevo.");
    } finally {
      setNewsletterSubmitting(false);
    }
  }

  async function handlePassportSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setPassportError(null);
    setPassportSubmitting(true);
    const form = new FormData(formEl);
    const extraNotes = collectExtraFieldNotes(form, passportForm?.fields, KNOWN_INQUIRY_FIELDS);
    let message = `Registro en el Programa Pasaporte Artchitectours\nPaís: ${form.get("country") || form.get("destination") || ""}\nInteresado en: ${form.get("interestedIn") || ""}`;
    if (extraNotes.length) message = `${message}\n\n${extraNotes.join("\n")}`;
    try {
      await createInquiry({
        firstName: String(form.get("firstName") ?? ""),
        lastName: String(form.get("lastName") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? ""),
        destination: String(form.get("country") ?? form.get("destination") ?? ""),
        inquiryType: "Registro de Pasaporte",
        message,
        language: String(form.get("language") ?? "Spanish"),
        subscribeNewsletter: form.get("subscribeNewsletter") === "true",
      });
      setPassportSent(true);
      formEl.reset();
    } catch (err) {
      setPassportError(err instanceof Error ? err.message : "Algo salió mal. Por favor inténtalo de nuevo.");
    } finally {
      setPassportSubmitting(false);
    }
  }

  function renderDynamicField(
    f: CmsFormField,
    disabled: boolean,
    onLanguageChange?: (code: string) => void,
    currentLang?: string
  ) {
    if (f.name === "interestedIn" || f.label.toLowerCase().includes("interesado")) {
      return (
        <label key={f.name} className="grid gap-2">
          <span className={fieldLabelClass}>{f.label}{f.required ? " *" : ""}</span>
          <input
            type="text"
            name={f.name}
            required={f.required}
            disabled={disabled}
            placeholder="ej. Tours, Viajes, Itinerarios a medida"
            className={fieldClass}
          />
        </label>
      );
    }
    if (f.fieldType === "checkbox") {
      return (
        <label key={f.name} className="flex items-center gap-2 text-xs tracking-[0.22em] uppercase pb-3">
          <input type="checkbox" name={f.name} disabled={disabled} className="h-5 w-5 accent-[var(--coral)]" />
          {f.label}
        </label>
      );
    }
    if (f.fieldType === "textarea") {
      return (
        <label key={f.name} className="grid gap-2">
          <span className={fieldLabelClass}>{f.label}{f.required ? " *" : ""}</span>
          <textarea name={f.name} required={f.required} disabled={disabled} rows={5} className={fieldClass} />
        </label>
      );
    }
    if (f.fieldType === "select") {
      const opts = (f.options || []).map(parseCmsOption);
      let selectValue = undefined;
      if (f.name === "language" && currentLang) {
        const matchOpt = opts.find((o) => {
          const oValLower = o.value.toLowerCase();
          if (currentLang === "ESP") return oValLower.includes("spa") || oValLower.includes("esp");
          if (currentLang === "FRA") return oValLower.includes("fre") || oValLower.includes("fra");
          if (currentLang === "PORT") return oValLower.includes("por");
          if (currentLang === "CAT") return oValLower.includes("cat");
          return oValLower.includes("eng") || oValLower.includes("english");
        });
        selectValue = matchOpt ? matchOpt.value : undefined;
      }
      return (
        <label key={f.name} className="grid gap-2">
          <span className={fieldLabelClass}>{f.label}{f.required ? " *" : ""}</span>
          <select
            name={f.name}
            required={f.required}
            disabled={disabled}
            value={selectValue}
            defaultValue={selectValue === undefined ? "" : undefined}
            onChange={(e) => {
              if (f.name === "language") {
                const val = e.target.value;
                const valLower = val.toLowerCase();
                let code = "ESP";
                if (valLower.includes("spa") || valLower.includes("esp")) {
                  code = "ESP";
                } else if (valLower.includes("fre") || valLower.includes("fra")) {
                  code = "FRA";
                } else if (valLower.includes("por")) {
                  code = "PORT";
                } else if (valLower.includes("cat")) {
                  code = "CAT";
                } else if (valLower.includes("eng") || valLower.includes("ingl")) {
                  code = "ENG";
                }
                onLanguageChange?.(code);
              }
            }}
            className={fieldClass}
          >
            <option value="" disabled>Selecciona una opción</option>
            {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      );
    }
    return (
      <label key={f.name} className="grid gap-2">
        <span className={fieldLabelClass}>{f.label}{f.required ? " *" : ""}</span>
        <input type={f.fieldType} name={f.name} required={f.required} disabled={disabled} className={fieldClass} />
      </label>
    );
  }

  return (
    <PageFrame>
      <section id="form" className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] border-b border-[var(--ink)]">
        <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-[var(--ink)]">
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">Ponte en contacto</div>
          <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">{formHeading}</h2>
          <p className="mt-4 text-sm md:text-base leading-relaxed max-w-sm text-[var(--ink)]/85 font-medium">
            {formIntro}
          </p>
          <div className="mt-8 grid gap-3 text-sm md:text-[15px] tracking-[0.15em] uppercase font-semibold">
            {contactInfoLines.map((line, i) => (
              <div key={i} className={i === contactInfoLines.length - 1 ? "normal-case tracking-normal text-[var(--ink)]/80 font-medium" : undefined}>{line}</div>
            ))}
          </div>
        </div>

        <form className="p-6 md:p-10 grid gap-4" onSubmit={handleInquirySubmit}>
          {contactForm?.fields?.length ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {contactForm.fields.filter((f) => !["textarea", "select", "checkbox"].includes(f.fieldType)).map((f) => renderDynamicField(f, inquirySubmitting, setContactFormLang, contactFormLang))}
              </div>
              {contactForm.fields.filter((f) => f.fieldType === "select").map((f) => renderDynamicField(f, inquirySubmitting, setContactFormLang, contactFormLang))}
              {contactForm.fields.filter((f) => f.fieldType === "textarea").map((f) => renderDynamicField(f, inquirySubmitting, setContactFormLang, contactFormLang))}
              {contactForm.fields.some((f) => f.fieldType === "checkbox") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  {contactForm.fields.filter((f) => f.fieldType === "checkbox").map((f) => renderDynamicField(f, inquirySubmitting, setContactFormLang, contactFormLang))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Nombre", type: "text", name: "firstName" },
                  { label: "Apellidos", type: "text", name: "lastName" },
                  { label: "Correo electrónico", type: "email", name: "email" },
                  { label: "Teléfono", type: "tel", name: "phone" },
                  { label: "Destino", type: "text", name: "destination" },
                  { label: "Número de personas", type: "number", name: "groupSize" },
                ].map((f) => (
                  <label key={f.name} className="grid gap-2">
                    <span className={fieldLabelClass}>{f.label}</span>
                    <input type={f.type} name={f.name} className={fieldClass}/>
                  </label>
                ))}
              </div>

              <label className="grid gap-2">
                <span className={fieldLabelClass}>Tipo de consulta</span>
                <select name="inquiryType" defaultValue="" className={fieldClass}>
                  <option value="" disabled>Selecciona una opción</option>
                  {["Tours", "Conferencias", "Viajes", "Eventos", "Presentaciones / Talleres", "Colaboración", "Otro"].map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2">
                <span className={fieldLabelClass}>Mensaje</span>
                <textarea rows={5} name="message" className={fieldClass}/>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <label className="grid gap-2">
                  <span className={fieldLabelClass}>Idioma</span>
                  <select name="language" defaultValue="Spanish" className={fieldClass}>
                    {["Spanish", "French", "English", "Portuguese"].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs md:text-sm font-bold tracking-[0.14em] uppercase pb-3">
                  <input type="checkbox" name="subscribeNewsletter" className="h-5 w-5 accent-[var(--coral)]" />
                  Suscribirme al boletín
                </label>
              </div>
            </>
          )}

          {inquiryError && (
            <div className="text-sm text-red-600 border border-red-600 px-3 py-2 font-bold uppercase">{inquiryError}</div>
          )}
          {inquirySent && (
            <div className="text-sm text-[var(--coral)] border border-[var(--coral)] px-3 py-2 uppercase tracking-[0.1em] font-bold">
              Gracias: hemos recibido tu consulta.
            </div>
          )}

          <CTAButton disabled={inquirySubmitting}>
            {inquirySubmitting ? "Enviando..." : "Enviar Consulta"}
          </CTAButton>
        </form>
      </section>

      <section id="social" className="border-b border-[var(--ink)]">
        <div className="px-6 md:px-10 pt-8 pb-2">
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">Síguenos</div>
          <h2 className="text-2xl md:text-4xl font-bold uppercase leading-[0.95]">Encuéntranos en todas partes</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-[var(--ink)] mt-6">
          {socialLinks.map((s) => {
            const Icon = SOCIAL_ICONS[s.label.toLowerCase()] || Mail;
            return (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-col items-center justify-center gap-3 p-6 md:p-8 border-[var(--ink)] border-r border-b sm:border-b-0 sm:last:border-r-0 hover:bg-[var(--ink)] transition-colors"
              >
                <Icon className="w-6 h-6 md:w-7 md:h-7 text-[var(--ink)] group-hover:text-[var(--paper)] transition-colors" strokeWidth={1.75} />
                <span className="text-xs tracking-[0.14em] uppercase font-bold text-[var(--ink)] group-hover:text-[var(--paper)] transition-colors">
                  {s.label}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section id="worldwide" className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] border-b border-[var(--ink)]">
        <div className="relative aspect-[4/3] lg:aspect-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-[var(--ink)] group">
          <img
            src={worldwideImage}
            alt="Artchitectours Brasil"
            loading="lazy"
            width={800}
            height={600}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
          <span className="absolute bottom-4 left-4 text-[var(--paper)] text-xs md:text-sm tracking-[0.14em] uppercase font-bold">
            {worldwideCaption}
          </span>
        </div>
        <div className="p-6 md:p-10">
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">Mundo</div>
          <h2 className="text-2xl md:text-4xl font-bold uppercase leading-[0.95] mb-2">{worldwideHeading}</h2>
          <p className="text-[11px] tracking-[0.12em] uppercase text-[var(--ink)]/50 mb-6">
            Sitios web dedicados y localizados de Artchitectours — cada uno se abre en una nueva pestaña
          </p>
          <div className="grid gap-0 divide-y divide-[var(--ink)] border-t border-[var(--ink)]">
            {worldwideLinks.map((r) => (
              <a
                key={r.label}
                href={r.href}
                target="_blank"
                rel="noreferrer"
                title={`Abre el sitio web de Artchitectours ${r.label}`}
                className="group flex items-center justify-between py-3.5 text-sm md:text-base uppercase tracking-[0.12em] font-bold hover:text-[var(--coral)] transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  <span aria-hidden className="text-lg leading-none">{siteFlag(r.label)}</span>
                  <span>{r.label}</span>
                </span>
                <span aria-hidden className="text-[var(--ink)]/40 group-hover:text-[var(--coral)] transition-transform duration-300 ease-out group-hover:translate-x-1">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="passport" className="border-b border-[var(--ink)]">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr]">
          <div className="relative aspect-video lg:aspect-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-[var(--ink)] group">
            <img
              src={passportImage}
              alt="Pasaporte Artchitectours — para viajes y tours de arquitectura"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
          <div className="p-6 md:p-10">
            <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">Programa de Fidelización</div>
            <h2 className="text-2xl md:text-4xl font-bold uppercase leading-[0.95] mb-4">Pasaporte Artchitectours</h2>
            <p className="text-sm md:text-base leading-relaxed max-w-xl text-[var(--ink)] font-medium">{passportIntro}</p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
              <div>
                <div className="text-xs md:text-sm tracking-[0.14em] uppercase font-bold border-b border-[var(--ink)] pb-2 mb-2">Viajes completos y tours</div>
                <ul>
                  {passportTrips.map(([tier, discount]) => (
                    <li key={tier} className="flex items-center justify-between py-2 border-b border-dashed border-[var(--ink)]/30 hover:bg-[var(--paleblue)] transition-colors px-1">
                      <span className="text-sm md:text-base font-medium">{tier}</span>
                      <span className="text-sm md:text-base font-bold text-[var(--coral)]">{discount}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs md:text-sm tracking-[0.14em] uppercase font-bold border-b border-[var(--ink)] pb-2 mb-2">Visitas guiadas (4h / 8h)</div>
                <ul>
                  {passportVisits.map(([tier, discount]) => (
                    <li key={tier} className="flex items-center justify-between py-2 border-b border-dashed border-[var(--ink)]/30 hover:bg-[var(--paleblue)] transition-colors px-1">
                      <span className="text-sm md:text-base font-medium">{tier}</span>
                      <span className="text-sm md:text-base font-bold text-[var(--coral)]">{discount}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-6 text-xs tracking-[0.05em] uppercase text-[var(--ink)]/80 max-w-xl font-medium">
              Tu pasaporte se actualiza y se te envía por correo electrónico después de cada viaje o visita reservada. No acumulable con otras promociones.
            </p>
          </div>
        </div>

        {/* Passport Registration Form */}
        <div className="border-t border-[var(--ink)] p-6 md:p-10 bg-[var(--paper)]">
          <h3 className="text-xl md:text-2xl font-bold uppercase leading-tight mb-6">
            ¡Regístrate ahora en el programa Pasaporte Artchitectours!
          </h3>

          {passportSent ? (
            <div className="p-6 border border-[var(--ink)] bg-[var(--paleblue)]/40 text-center max-w-2xl">
              <span className="text-3xl mb-2 block">🎉</span>
              <h4 className="text-lg font-bold uppercase tracking-wide">¡Registro Exitoso!</h4>
              <p className="mt-2 text-sm text-[var(--ink)]/80">
                Gracias por unirte al programa Pasaporte Artchitectours. Hemos recibido tu registro y te enviaremos tu pasaporte digital en breve.
              </p>
            </div>
          ) : (
            <form className="grid gap-6" onSubmit={handlePassportSubmit}>
              {passportError && (
                <div className="text-sm text-red-600 border border-red-600 px-3 py-2">{passportError}</div>
              )}
              {passportForm?.fields?.length ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {passportForm.fields.filter((f) => !["textarea", "select", "checkbox"].includes(f.fieldType)).map((f) => renderDynamicField(f, passportSubmitting, setPassportFormLang, passportFormLang))}
                  </div>
                  {passportForm.fields.filter((f) => f.fieldType === "select").map((f) => renderDynamicField(f, passportSubmitting, setPassportFormLang, passportFormLang))}
                  {passportForm.fields.filter((f) => f.fieldType === "textarea").map((f) => renderDynamicField(f, passportSubmitting, setPassportFormLang, passportFormLang))}
                  {passportForm.fields.some((f) => f.fieldType === "checkbox") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      {passportForm.fields.filter((f) => f.fieldType === "checkbox").map((f) => renderDynamicField(f, passportSubmitting, setPassportFormLang, passportFormLang))}
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>Nombre *</span>
                    <input required type="text" name="firstName" className={fieldClass} disabled={passportSubmitting} />
                  </label>
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>Apellidos *</span>
                    <input required type="text" name="lastName" className={fieldClass} disabled={passportSubmitting} />
                  </label>
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>Correo electrónico *</span>
                    <input required type="email" name="email" className={fieldClass} disabled={passportSubmitting} />
                  </label>
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>País *</span>
                    <input required type="text" name="country" className={fieldClass} disabled={passportSubmitting} />
                  </label>
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>Teléfono</span>
                    <input type="tel" name="phone" className={fieldClass} disabled={passportSubmitting} />
                  </label>
                  <label className="grid gap-2">
                    <span className={fieldLabelClass}>Me interesa: *</span>
                    <input
                      required
                      type="text"
                      name="interestedIn"
                      placeholder="ej. Tours, Viajes, Itinerarios a medida"
                      className={fieldClass}
                      disabled={passportSubmitting}
                    />
                  </label>
                </div>
              )}
              <div>
                <button
                  type="submit"
                  disabled={passportSubmitting}
                  className="border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--coral)] hover:text-[var(--paper)] px-8 py-3 text-xs md:text-sm font-bold uppercase tracking-[0.2em] transition-colors duration-300 cursor-pointer disabled:opacity-50"
                >
                  {passportSubmitting ? "Enviando..." : "Enviar"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section id="newsletter" className="border-b border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]">
        <div className="px-6 md:px-10 py-6 border-b border-[var(--ink)]">
          <span className="uppercase text-[10px] tracking-[0.22em] text-[var(--muted-foreground)] mb-1 block">
            Mantente Informado
          </span>
          <span className="uppercase font-bold text-lg md:text-xl tracking-[0.05em] block">
            • {newsletterHeading}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.2fr]">
          {/* Left Column: Promotion & How to Participate */}
          <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-[var(--ink)] flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[var(--coral)] block mb-2">
                  Promoción Especial
                </span>
                <h2 className="text-2xl md:text-3xl font-bold uppercase leading-tight">
                  ¡Mantente al día con las próximas salidas de viajes de arquitectura y promociones especiales!
                </h2>
              </div>

              <div className="p-5 border border-[var(--ink)] bg-[var(--paleblue)]/40">
                <span className="text-[10px] tracking-[0.22em] uppercase text-[var(--coral)] font-bold block mb-1">
                  Recompensa Exclusiva
                </span>
                <h3 className="text-xl md:text-2xl font-bold uppercase leading-tight">
                  ¡Consigue un descuento de $/€100 en tu próximo viaje de arquitectura!
                </h3>
              </div>

              <div>
                <h4 className="text-xs md:text-sm font-bold uppercase tracking-[0.2em] mb-3">
                  Cómo participar:
                </h4>
                <ul className="grid gap-2.5 text-sm">
                  {[
                    "Síguenos en Instagram y/o Facebook",
                    "Comenta en cualquiera de nuestras publicaciones",
                    "Etiqueta a tus amigos en Instagram y/o Facebook",
                    "Comparte nuestra publicación o historia con tus amigos",
                    "Suscríbete a través de nuestro formulario de registro",
                    "Viaja con nosotros, disfruta de tu descuento y ¡no olvides tu sonrisa 😊!",
                  ].map((step, idx) => (
                    <li key={idx} className="grid grid-cols-[auto_1fr] gap-3 items-start p-3 bg-[var(--paper)] border border-[var(--ink)]">
                      <span className="mt-1 h-2 w-2 bg-[var(--coral)] inline-block shrink-0" />
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--ink)] text-xs text-[var(--muted-foreground)] space-y-1.5">
              <div className="font-bold uppercase tracking-[0.15em] text-[10px] text-[var(--ink)] mb-2">
                Términos y Condiciones
              </div>
              <p>*Esta promoción no es acumulable con ninguna otra oferta de Artchitectours o sus afiliados.</p>
              <p>**Tu suscripción debe permanecer válida hasta el final de tu viaje.</p>
            </div>
          </div>

          {/* Right Column: Newsletter Registration Form */}
          <div className="p-6 md:p-10 bg-[var(--paper)]">
            <div className="text-[11px] tracking-[0.22em] uppercase mb-2 text-[var(--muted-foreground)]">Formulario de Registro</div>
            <h3 className="text-xl md:text-2xl font-bold uppercase leading-tight mb-6">
              Suscríbete a nuestro Boletín Informativo
            </h3>

            {newsletterSent ? (
              <div className="text-center p-8 border border-[var(--ink)] bg-[var(--paleblue)]/40">
                <span className="text-4xl mb-3 block">✉️</span>
                <h3 className="text-lg font-bold uppercase tracking-[0.1em]">¡Bienvenido a Bordo!</h3>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  ¡Suscripción realizada con éxito! Recibirás noticias y alertas de salidas especiales en breve.
                </p>
              </div>
            ) : (
              <form className="grid gap-4" onSubmit={handleNewsletterSubmit}>
                {newsletterError && (
                  <div className="text-sm text-red-600 border border-red-600 px-3 py-2">{newsletterError}</div>
                )}

                {newsletterForm?.fields?.length ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {newsletterForm.fields.filter((f) => !["textarea", "select", "checkbox"].includes(f.fieldType)).map((f) => renderDynamicField(f, newsletterSubmitting, setNewsletterFormLang, newsletterFormLang))}
                    </div>
                    {newsletterForm.fields.filter((f) => f.fieldType === "select").map((f) => renderDynamicField(f, newsletterSubmitting, setNewsletterFormLang, newsletterFormLang))}
                    {newsletterForm.fields.filter((f) => f.fieldType === "textarea").map((f) => renderDynamicField(f, newsletterSubmitting, setNewsletterFormLang, newsletterFormLang))}
                    {newsletterForm.fields.some((f) => f.fieldType === "checkbox") && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                        {newsletterForm.fields.filter((f) => f.fieldType === "checkbox").map((f) => renderDynamicField(f, newsletterSubmitting, setNewsletterFormLang, newsletterFormLang))}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="grid gap-2">
                        <span className={fieldLabelClass}>Nombre *</span>
                        <input required type="text" name="firstName" className={fieldClass} disabled={newsletterSubmitting} />
                      </label>
                      <label className="grid gap-2">
                        <span className={fieldLabelClass}>Apellidos *</span>
                        <input required type="text" name="lastName" className={fieldClass} disabled={newsletterSubmitting} />
                      </label>
                    </div>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Correo electrónico *</span>
                      <input required type="email" name="email" className={fieldClass} disabled={newsletterSubmitting} />
                    </label>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Teléfono</span>
                      <input type="tel" name="phone" className={fieldClass} disabled={newsletterSubmitting} />
                    </label>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Destino *</span>
                      <input required type="text" name="destination" placeholder="ej. Barcelona, Copenhague, Tokio" className={fieldClass} disabled={newsletterSubmitting} />
                    </label>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Número de personas *</span>
                      <input required type="number" name="groupSize" min={1} defaultValue={1} className={fieldClass} disabled={newsletterSubmitting} />
                    </label>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Tipo de consulta *</span>
                      <select required name="inquiryType" defaultValue="Suscripción al Boletín" className={fieldClass} disabled={newsletterSubmitting}>
                        <option value="Suscripción al Boletín">Suscripción al Boletín</option>
                        <option value="Paquete de Tour">Paquete de Tour</option>
                        <option value="Tour a Medida">Tour a Medida</option>
                        <option value="Taller de Arquitectura">Taller de Arquitectura</option>
                        <option value="Charla de Arquitectura">Charla de Arquitectura</option>
                        <option value="Otro">Otro</option>
                      </select>
                    </label>

                    <label className="grid gap-2">
                      <span className={fieldLabelClass}>Mensaje</span>
                      <textarea rows={4} name="message" className={fieldClass} disabled={newsletterSubmitting} />
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      <label className="grid gap-2">
                        <span className={fieldLabelClass}>Suscribirme al boletín *</span>
                        <select required name="subscribeNewsletter" defaultValue="true" className={fieldClass} disabled={newsletterSubmitting}>
                          <option value="true">Sí, suscribirme</option>
                          <option value="false">No</option>
                        </select>
                      </label>
                      <label className="grid gap-2">
                        <span className={fieldLabelClass}>Idioma preferido *</span>
                        <select required name="language" defaultValue="Spanish" className={fieldClass} disabled={newsletterSubmitting}>
                          <option value="Spanish">Español</option>
                          <option value="French">Francés</option>
                          <option value="English">Inglés</option>
                          <option value="Portuguese">Portugués</option>
                        </select>
                      </label>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={newsletterSubmitting}
                  className="mt-4 w-full btn-coral btn-coral-hover py-3.5 text-xs font-bold uppercase tracking-[0.22em] disabled:opacity-60 text-white bg-[var(--coral)] transition-colors hover:opacity-90 cursor-pointer"
                >
                  {newsletterSubmitting ? "Enviando..." : "Suscribirme"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}