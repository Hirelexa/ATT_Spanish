import { useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import img from "@/assets/trip-mexico.jpg";
import brasilia from "@/assets/trip-brasilia.jpg";
import marrakech from "@/assets/trip-marrakech.jpg";
import tokyo from "@/assets/trip-tokyo.jpg";
import porto from "@/assets/trip-porto.jpg";
import copenhagen from "@/assets/trip-copenhagen.jpg";
import unicefImg from "@/assets/csr-unicef.jpg";
import unicefSeal from "@/assets/csr-unicef-seal.jpg";
import unicefHandshake from "@/assets/csr-unicef-handshake.jpg";
import unicefSigning from "@/assets/csr-unicef-signing.jpg";
import co2Img from "@/assets/csr-co2.jpg";
import co2Badge from "@/assets/csr-co2-badge.jpg";
import partnerCoffee from "@/assets/csr-partner-coffee.jpg";
import partnerGorilla from "@/assets/csr-partner-gorilla.jpg";
import partnerMacaws from "@/assets/csr-partner-macaws.jpg";
import partnerWind from "@/assets/csr-partner-wind.jpg";
import partnerAmazon from "@/assets/csr-partner-amazon.jpg";
import partnerLake from "@/assets/csr-partner-lake.jpg";
import { PageFrame } from "@/components/site/PageFrame";
import { HeroLayout } from "@/components/site/HeroLayout";
import { CTAButton } from "@/components/site/CTAButton";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { fetchSiteStats, fetchCmsPage, getCmsSection, getCmsSectionItems } from "@/lib/api";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const [siteStats, cmsPage] = await Promise.all([fetchSiteStats(), fetchCmsPage("about", "es")]);
    return { siteStats, cmsPage };
  },
  head: () => ({
    meta: [
      { title: "Sobre Nosotros — Artchitectours" },
      { name: "description", content: "Agencia de viajes especializada comisariada por arquitectos. Nuestra misión, opiniones y RSC." },
      { property: "og:title", content: "Sobre Nosotros — Artchitectours" },
      { property: "og:description", content: "Agencia de viajes especializada comisariada por arquitectos." },
    ],
  }),
  component: AboutPage,
});

const DEFAULT_MISSION_PARAGRAPHS = [
  "Artchitectours es la agencia de viajes, tours y eventos de referencia mundial relacionada con la arquitectura y el urbanismo en todo el mundo. Comenzamos en 2005 realizando visitas guiadas con arquitectos en Barcelona, y desde entonces nuestra vocación ha sido expandirnos, cubriendo nuevos países y ciudades en todo el mundo.",
  "Nuestro equipo, formado por arquitectos colaboradores locales de todo el mundo, trabaja para difundir la arquitectura, el urbanismo y el diseño a través de su pasión y conocimiento. Nuestra sede principal está en Barcelona, donde nuestro equipo de arquitectos diseña y prepara su viaje o evento a medida.",
  "Trabajamos con estudios de arquitectura, colegios y universidades, y agencias de turismo y eventos de todo el mundo, construyendo viajes temáticos en torno a la arquitectura, el arte y el diseño.",
  "Cada itinerario está diseñado y revisado por un arquitecto en activo, no por un operador turístico genérico: desde la primera visita al sitio hasta el programa final publicado, el objetivo es siempre el mismo: acercarse a los edificios, a las personas que los crearon y a las ciudades que crecieron a su alrededor.",
  "Hoy en día, eso significa una red permanente de colaboradores locales en Europa, América y más allá, para que cada viaje que realizamos abra las puertas que un recorrido puramente comercial nunca podría abriros.",
];
const DEFAULT_LOGO_MARQUEE = [
  "COAC · Cataluña", "CTAV · Valencia", "ETSAB Barcelona", "UPC", "UIC Barcelona",
  "Universidad Mackenzie", "American Institute of Architects", "Fundación Mies van der Rohe",
  "Boscolo Travel Inside", "American Express",
];
const DEFAULT_NETWORK_LINKS = [
  { l: "Inglés", href: "https://www.artchitectours.com/" },
  { l: "España", href: "https://artchitectours.es" },
  { l: "Francia", href: "https://artchitectours.fr" },
  { l: "Cataluña", href: "https://artchitectours.cat" },
  { l: "Brasil", href: "https://artchitectours.com.br" },
];
const DEFAULT_CSR_PRINCIPLES = [
  { t: "Viaje sostenible", body: "Priorizamos opciones de viaje ecológicas y apoyamos a empresas locales para minimizar nuestra huella de carbono." },
  { t: "Conexión comunitaria", body: "Nuestros tours están diseñados para respetar las culturas locales y fomentar un compromiso genuino con las comunidades." },
  { t: "Educación y concienciación", body: "Creamos conciencia sobre la conservación arquitectónica y el diseño sostenible a través de nuestros programas de viaje." },
  { t: "Alianzas locales", body: "Una parte de nuestros beneficios se destina a organizaciones locales dedicadas a la conservación, educación y desarrollo comunitario." },
  { t: "Desarrollo de empleados", body: "Invertimos en la formación de nuestro propio equipo para que la práctica socialmente responsable esté presente en cada viaje que diseñamos." },
];

function AboutPage() {
  const { siteStats, cmsPage } = Route.useLoaderData();
  const [activeCsr, setActiveCsr] = useState<"unicef" | "co2" | null>("unicef");

  const heroCms = getCmsSection(cmsPage, "hero");
  const heroEyebrow = heroCms?.subtitle || "Sobre nosotros / Desde 2005";
  const heroTitleText = heroCms?.title || "Comisariado por\nArquitectos";
  const heroIntro = heroCms?.body || "Viajes, experiencias y lugares. Todo en un solo servicio.";
  const heroImage = heroCms?.imageUrl || img;

  const missionCms = getCmsSection(cmsPage, "mission");
  const missionHeading = missionCms?.title || "Su socio en viajes y eventos en todo el mundo";
  const missionParagraphs = missionCms?.body ? missionCms.body.split("\n\n") : DEFAULT_MISSION_PARAGRAPHS;

  const logoMarqueeCms = getCmsSection(cmsPage, "logo_marquee");
  const logoMarqueeCaption = logoMarqueeCms?.subtitle || "Con la confianza de escuelas de arquitectura, estudios e instituciones de todo el mundo";
  const logoMarqueeItems = logoMarqueeCms?.title ? logoMarqueeCms.title.split(" · ") : DEFAULT_LOGO_MARQUEE;

  const networkCms = getCmsSection(cmsPage, "network");
  const networkHeading = networkCms?.title || "Arquitectos locales en cada destino";
  const networkTiles = networkCms?.items?.length
    ? networkCms.items.map((i) => ({ img: i.imageUrl || "", c: i.title || "" }))
    : [
        { img: brasilia, c: "Brasil" },
        { img: marrakech, c: "Marruecos" },
        { img: tokyo, c: "Japón" },
        { img: porto, c: "Portugal" },
      ];

  const networkLinksCms = getCmsSection(cmsPage, "network_links");
  const networkLinksCaption =
    networkLinksCms?.subtitle || "También gestionamos sitios dedicados en idiomas locales — cada enlace abre un sitio web independiente de Artchitectours";
  const networkLinks = networkLinksCms?.items?.length
    ? networkLinksCms.items.map((i) => ({ l: i.title || "", href: i.linkUrl || "#" }))
    : DEFAULT_NETWORK_LINKS;

  const csrIntroCms = getCmsSection(cmsPage, "csr_intro");
  const csrHeading = csrIntroCms?.title || "Responsabilidad Social Corporativa";
  const csrIntro =
    csrIntroCms?.body ||
    "En Artchitectours reconocemos el profundo impacto que los viajes y la arquitectura tienen en las comunidades locales y en el medio ambiente. Nuestro compromiso con la RSC refleja nuestra dedicación a las prácticas éticas y sostenibles.";

  const csrUnicefCms = getCmsSection(cmsPage, "csr_unicef");
  const csrUnicefHeading = csrUnicefCms?.title || "UNICEF · Pymes Amigas";
  const csrUnicefTag = csrUnicefCms?.subtitle || "Socio desde 2021";
  const csrUnicefParagraphs = csrUnicefCms?.body
    ? csrUnicefCms.body.split("\n\n")
    : [
        "Desde 2021, Artchitectours forma parte del programa Pymes Amigas de UNICEF, una iniciativa dirigida a pequeñas y medianas empresas, asociaciones profesionales y otros colectivos del sector privado comprometidos con la infancia y el desarrollo sostenible. Realizamos una donación anual a la iniciativa 'Multiplica por la Infancia' de UNICEF España, que suma pequeñas aportaciones para multiplicar su impacto.",
        "Las entidades Multiplica apoyan el programa Escuelas para África, creado en 2004 junto con la Fundación Nelson Mandela y la Fundación Peter Krämer para construir escuelas amigas de los niños: entornos seguros que garantizan educación, agua potable, sanidad, nutrición e higiene.",
      ];

  const csrUnicefImagesCms = getCmsSection(cmsPage, "csr_unicef_images");
  const csrUnicefImages = csrUnicefImagesCms?.items?.length
    ? csrUnicefImagesCms.items.map((i) => i.imageUrl || "").filter(Boolean)
    : [unicefImg, unicefSeal, unicefHandshake, unicefSigning];

  const csrUnicefStatsCms = getCmsSection(cmsPage, "csr_unicef_stats");
  const csrUnicefStats = csrUnicefStatsCms?.items?.length
    ? csrUnicefStatsCms.items.map((i) => ({ n: i.title || "", l: i.body || "" }))
    : [
        { n: "28.5M", l: "Niños beneficiados desde 2005" },
        { n: "13", l: "Países africanos, con atención especial a niños con discapacidad" },
      ];

  const csrCo2Cms = getCmsSection(cmsPage, "csr_co2");
  const csrCo2Heading = csrCo2Cms?.title || "Huella de CO₂";
  const csrCo2Tag = csrCo2Cms?.subtitle || "Compensación de carbono";
  const csrCo2Paragraph =
    csrCo2Cms?.body ||
    "Nuestro compromiso con el medio ambiente es una prioridad que guía todas nuestras acciones. A través de nuestra alianza con Sustainable Travel International (STI) —organización que desde 2002 conecta a viajeros y empresas con proyectos verificados de compensación de carbono—, compensamos el 100% de las emisiones de CO₂ generadas por nuestros viajes, invirtiendo en proyectos internacionales auditados que protegen ecosistemas vulnerables y promueven las energías renovables.";

  const csrCo2ImagesCms = getCmsSection(cmsPage, "csr_co2_images");
  const csrCo2Images = csrCo2ImagesCms?.items?.length
    ? csrCo2ImagesCms.items.map((i) => i.imageUrl || "").filter(Boolean)
    : [co2Img, co2Badge, copenhagen, partnerAmazon, partnerWind, partnerMacaws, partnerCoffee, partnerGorilla, partnerLake];

  const csrCo2TableCms = getCmsSection(cmsPage, "csr_co2_table");
  const csrCo2TableRows = csrCo2TableCms?.items?.length
    ? csrCo2TableCms.items.map((i) => ({ trip: i.title || "", days: i.subtitle || "", offset: i.body || "" }))
    : [
        { trip: "Finlandia · Alvar Aalto", days: "8", offset: "15.625 t" },
        { trip: "Barcelona · Arquitectura del Legado", days: "7", offset: "26.25 t" },
        { trip: "Japón", days: "15", offset: "588 t" },
      ];

  const csrPrinciplesCms = getCmsSection(cmsPage, "csr_principles");
  const csrPrinciples = csrPrinciplesCms?.items?.length
    ? csrPrinciplesCms.items.map((i) => ({ t: i.title || "", body: i.body || "" }))
    : DEFAULT_CSR_PRINCIPLES;

  return (
    <PageFrame>

      <section id="company" id-alias="agency" className="scroll-mt-14 grid grid-cols-1 lg:grid-cols-2 border-b border-[var(--ink)]">
        <span id="agency" className="sr-only" />
        <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-[var(--ink)] flex flex-col justify-between gap-10">
          <div>
            <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">1/ Company / Agency</div>
            <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">{missionHeading}</h2>
          </div>
          <div className="border-t border-[var(--ink)] pt-4">
            <div className="text-4xl md:text-5xl font-bold leading-none">2005</div>
            <div className="mt-2 text-xs md:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--ink)]/80">Founded in Barcelona, still headquartered there today</div>
          </div>
        </div>
        <div className="p-6 md:p-10 text-sm md:text-base uppercase tracking-[0.05em] leading-relaxed flex flex-col gap-4 font-medium">
          {missionParagraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </section>

      {/* SECCIÓN DE CLIENTES (#client) */}
      <ClientSection cmsPage={cmsPage} />

      

      <section className="border-b border-[var(--ink)] py-6">
        <div className="px-6 md:px-10 text-xs font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-4">
          {logoMarqueeCaption}
        </div>
        <div className="marquee-viewport relative overflow-hidden">
          <div className="marquee-track items-center pl-4">
            {[...logoMarqueeItems, ...logoMarqueeItems].map((c, i) => (
              <span key={i} className="inline-flex items-center gap-6 text-lg md:text-2xl font-bold uppercase tracking-[0.02em] text-[var(--ink)]">
                {c}
                <span aria-hidden className="text-[var(--coral)]">·</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 border-b border-[var(--ink)] text-center">
        {[
          { n: siteStats.countriesVisited, l: "Countries visited" },
          { n: siteStats.clientsPerYear, l: "Clients per year" },
          { n: "2005", l: "Founded in Barcelona" },
        ].map((s, i) => (
          <div key={s.l} className={"p-6 md:p-10 " + (i < 2 ? "border-r border-[var(--ink)]" : "")}>
            <div className="text-4xl md:text-6xl font-bold tabular-nums leading-none">{s.n}</div>
            <div className="mt-3 text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80">{s.l}</div>
          </div>
        ))}
      </section>


      <ReviewsSection />

      {/* 4/ BOOKING CONDITIONS SECTION (#conditions) */}
      <BookingConditionsSection cmsPage={cmsPage} />

      <section id="csr" className="scroll-mt-14 p-6 md:p-10 flex flex-col gap-6">
        <div className="text-[11px] tracking-[0.22em] uppercase">5/ CSR</div>
        <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95] max-w-4xl">
          {csrHeading}
        </h2>
        {csrIntroCms?.subtitle && (
          <div className="text-[11px] tracking-[0.22em] uppercase text-[var(--muted-foreground)]">{csrIntroCms.subtitle}</div>
        )}
        <p className="text-sm uppercase tracking-[0.05em] leading-relaxed max-w-3xl">
          {csrIntro}
        </p>

        <div className="flex flex-col">
          {/* Tabs Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 border border-[var(--ink)]">
            <button
              onClick={() => setActiveCsr(activeCsr === "unicef" ? null : "unicef")}
              className={`p-6 md:p-8 text-left transition-colors flex items-center justify-between border-b md:border-b-0 md:border-r border-[var(--ink)] hover:bg-[var(--paleblue)] ${
                activeCsr === "unicef" ? "bg-[var(--paleblue)]" : ""
              }`}
            >
              <span>
                <span className="block text-xl md:text-3xl font-bold uppercase tracking-[0.05em]">{csrUnicefHeading}</span>
                <span className="block mt-1.5 text-xs md:text-sm tracking-[0.22em] uppercase text-[var(--muted-foreground)]">{csrUnicefTag}</span>
              </span>
              <span
                className={`text-4xl font-light leading-none shrink-0 transition-transform duration-300 ease-out ${
                  activeCsr === "unicef" ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>
            <button
              onClick={() => setActiveCsr(activeCsr === "co2" ? null : "co2")}
              className={`p-6 md:p-8 text-left transition-colors flex items-center justify-between hover:bg-[var(--paleblue)] ${
                activeCsr === "co2" ? "bg-[var(--paleblue)]" : ""
              }`}
            >
              <span>
                <span className="block text-xl md:text-3xl font-bold uppercase tracking-[0.05em]">{csrCo2Heading}</span>
                <span className="block mt-1.5 text-xs md:text-sm tracking-[0.22em] uppercase text-[var(--muted-foreground)]">{csrCo2Tag}</span>
              </span>
              <span
                className={`text-4xl font-light leading-none shrink-0 transition-transform duration-300 ease-out ${
                  activeCsr === "co2" ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>
          </div>

          {/* Full-width expanding content area */}
          <div
            className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${
              activeCsr ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden border-x border-b border-[var(--ink)] border-t-0">
              <div className="p-6 md:p-10 relative">
                {activeCsr === "unicef" && (
                  <div className="animate-in fade-in zoom-in-95 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                      {/* Left: Image */}
                      <div className="lg:col-span-2 xl:col-span-2 relative w-full h-64 lg:h-auto min-h-[300px] overflow-hidden border border-[var(--ink)] group">
                        <img
                          src={csrUnicefImages[0]}
                          alt="UNICEF field program with children"
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute bottom-4 right-4 w-24 h-24 bg-[var(--paper)] border border-[var(--ink)] p-2">
                          <img
                            src={csrUnicefImages[1]}
                            alt="Formamos parte de Pymes Amigas — UNICEF, 2025"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>
                      {/* Right: Content */}
                      <div className="lg:col-span-2 xl:col-span-3 flex flex-col gap-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm normal-case tracking-normal leading-relaxed">
                          {csrUnicefParagraphs.map((p, i) => <p key={i}>{p}</p>)}
                        </div>

                        <div className="grid grid-cols-2 divide-x divide-[var(--ink)] border border-[var(--ink)]">
                          {csrUnicefStats.map((stat, i) => (
                            <div key={i} className="p-4 md:p-6">
                              <div className="text-3xl md:text-5xl font-bold leading-none">{stat.n}</div>
                              <div className="mt-2 text-[10px] md:text-xs tracking-[0.15em] uppercase text-[var(--muted-foreground)]">{stat.l}</div>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-[var(--ink)] pt-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="group aspect-[4/3] overflow-hidden border border-[var(--ink)]">
                              <img
                                src={csrUnicefImages[2]}
                                alt="Artchitectours and UNICEF Spain sealing the Pymes Amigas partnership"
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <div className="group aspect-[4/3] overflow-hidden border border-[var(--ink)]">
                              <img
                                src={csrUnicefImages[3]}
                                alt="Signing the UNICEF Pymes Amigas agreement"
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                          </div>
                          <p className="mt-3 text-[11px] italic text-[var(--muted-foreground)]">
                            El CEO de Artchitectours, Sr. Jordi Puig, con la Miembro del Patronato del Comité Español de UNICEF, Sra. Anna Folch.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeCsr === "co2" && (
                  <div className="animate-in fade-in zoom-in-95 duration-500">
                    <div className="grid grid-cols-1 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                      {/* Left: Image */}
                      <div className="lg:col-span-2 xl:col-span-2 relative w-full h-64 lg:h-auto min-h-[300px] overflow-hidden border border-[var(--ink)] group">
                        <img
                          src={csrCo2Images[0]}
                          alt="Área de conservación forestal"
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute bottom-4 right-4 w-24 h-24 bg-[var(--paper)] border border-[var(--ink)] p-2">
                          <img
                            src={csrCo2Images[1]}
                            alt="CO2 — comprometidos con el medio ambiente"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>
                      {/* Right: Content */}
                      <div className="lg:col-span-2 xl:col-span-3 flex flex-col gap-6">
                        <div className="text-sm normal-case tracking-normal leading-relaxed flex flex-col gap-4">
                          <p>{csrCo2Paragraph}</p>
                          <div className="border border-[var(--ink)] overflow-x-auto">
                            <table className="w-full text-xs sm:text-sm min-w-[420px]">
                              <thead>
                                <tr className="bg-[var(--ink)] text-[var(--paper)] uppercase text-[10px] tracking-[0.1em]">
                                  <th className="text-left font-bold px-3 py-2">Viaje</th>
                                  <th className="text-left font-bold px-3 py-2">Días</th>
                                  <th className="text-right font-bold px-3 py-2">CO₂ Compensado</th>
                                </tr>
                              </thead>
                              <tbody>
                                {csrCo2TableRows.map((row) => (
                                  <tr
                                    key={row.trip}
                                    className="border-t border-[var(--ink)] hover:bg-[var(--paleblue)] transition-colors"
                                  >
                                    <td className="px-3 py-2">{row.trip}</td>
                                    <td className="px-3 py-2">{row.days}</td>
                                    <td className="px-3 py-2 text-right font-bold text-[var(--coral)]">{row.offset}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <p>
                            Más allá de la compensación, elegimos hoteles, restaurantes y proveedores de transporte con prácticas responsables, favorecemos los itinerarios a pie y la documentación sin papel, e incluimos visitas a edificios con certificación <strong>LEED</strong> o <strong>BREEAM</strong> — explorando de primera mano la arquitectura verde y la regeneración urbana en ciudades como Copenhague, Viena y Medellín.
                          </p>
                        </div>

                        <div className="border-t border-[var(--ink)] pt-4">
                          <div className="text-[10px] tracking-[0.22em] uppercase text-[var(--muted-foreground)] mb-3">
                            Proyectos que apoyamos
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                            {[
                              { src: csrCo2Images[2], alt: "Arquitectura verde en Copenhague", label: "Copenhague" },
                              { src: csrCo2Images[3], alt: "Conservación comunitaria en el Amazonas", label: "Amazonas" },
                              { src: csrCo2Images[4], alt: "Energía eólica renovable", label: "Parque eólico" },
                              { src: csrCo2Images[5], alt: "Conservación del hábitat del guacamayo", label: "Guacamayos" },
                              { src: csrCo2Images[6], alt: "Cultivo sostenible de café", label: "Café" },
                              { src: csrCo2Images[7], alt: "Conservación del hábitat del gorila", label: "Gorilas" },
                              { src: csrCo2Images[8], alt: "Conservación de humedales", label: "Humedales" },
                            ].map((p) => (
                              <div
                                key={p.alt}
                                className="group relative aspect-square overflow-hidden border border-[var(--ink)]"
                              >
                                <img
                                  src={p.src}
                                  alt={p.alt}
                                  loading="lazy"
                                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                                />
                                <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out bg-[var(--ink)]/90 text-[var(--paper)] text-[9px] sm:text-[10px] tracking-[0.12em] uppercase font-bold text-center py-1.5">
                                  {p.label}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-6 w-full pt-4">
          {csrPrinciples.map((c) => (
            <div key={c.t} className="border-t border-[var(--ink)] pt-4">
              <div className="text-sm font-bold uppercase tracking-[0.05em]">{c.t}</div>
              <p className="mt-2 text-sm normal-case tracking-normal leading-relaxed text-[var(--muted-foreground)]">{c.body}</p>
            </div>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}

const CLIENT_LIST: { name: string; category: "Instituciones y Colegios" | "Universidades y Escuelas" | "Estudios de Arquitectura y Diseño" | "Redes Corporativas y de Viajes"; location: string }[] = [
  // Colegios e Instituciones
  { name: "American Institute of Architecture (AIA)", category: "Instituciones y Colegios", location: "EE.UU." },
  { name: "Col·legi d’Arquitectes de Catalunya (COAC)", category: "Instituciones y Colegios", location: "España" },
  { name: "Col·legi d’arquitectes i aparelladors de Girona", category: "Instituciones y Colegios", location: "España" },
  { name: "Colegio Oficial de Arquitectos de las Islas Baleares (COAIB)", category: "Instituciones y Colegios", location: "España" },
  { name: "Colegio Territorial de Arquitectos de Valencia (CTAV)", category: "Instituciones y Colegios", location: "España" },
  { name: "Colegio Oficial de Arquitectos de Zaragoza", category: "Instituciones y Colegios", location: "España" },
  { name: "Colegio Oficial de Arquitectos de Castilla La Mancha", category: "Instituciones y Colegios", location: "España" },
  { name: "Colegio de Arquitectos de Jaén", category: "Instituciones y Colegios", location: "España" },
  { name: "ASBEA (Brasil)", category: "Instituciones y Colegios", location: "Brasil" },
  { name: "Fundación Mies Van Der Rohe", category: "Instituciones y Colegios", location: "España" },
  { name: "Centro de Educación Tecnológica de Luxemburgo (CTEL)", category: "Instituciones y Colegios", location: "Luxemburgo" },
  { name: "Ministère de l’Éducation nationale et Formation professionnelle (MEF)", category: "Instituciones y Colegios", location: "Francia" },
  { name: "Mutualidad General de Funcionarios Civiles del Estado (MUFACE)", category: "Instituciones y Colegios", location: "España" },

  // Universidades y Escuelas
  { name: "Escola Tècnica Superior d'Arquitectura de Barcelona (ETSAB)", category: "Universidades y Escuelas", location: "España" },
  { name: "Universitat Politècnica de Catalunya (UPC)", category: "Universidades y Escuelas", location: "España" },
  { name: "Universitat Internacional de Catalunya (UIC)", category: "Universidades y Escuelas", location: "España" },
  { name: "ELISAVA (Escuela Superior de Diseño e Ingeniería)", category: "Universidades y Escuelas", location: "España" },
  { name: "Escuela de Arquitectura de la UCAM (Murcia)", category: "Universidades y Escuelas", location: "España" },
  { name: "Universidad Europea de Madrid", category: "Universidades y Escuelas", location: "España" },
  { name: "DEDAB Delegació d'Estudiants de l'ETSAB", category: "Universidades y Escuelas", location: "España" },
  { name: "IED Instituto Europeo de Diseño – Barcelona", category: "Universidades y Escuelas", location: "España" },
  { name: "Technische Universität Carolo-Wilhelmina", category: "Universidades y Escuelas", location: "Alemania" },
  { name: "Université de Technologie de Compiègne", category: "Universidades y Escuelas", location: "Francia" },
  { name: "Universidad Mackenzie (Sao Paulo)", category: "Universidades y Escuelas", location: "Brasil" },
  { name: "Universidad Internacional de Arquitectura de México D.F.", category: "Universidades y Escuelas", location: "México" },
  { name: "Museo de Arte Moderno e Instituto de Chicago", category: "Universidades y Escuelas", location: "EE.UU." },

  // Estudios de Arquitectura y Diseño
  { name: "Rogers Stirk Harbour + Partners", category: "Estudios de Arquitectura y Diseño", location: "Reino Unido" },
  { name: "Mosche Tzur Architects Urbanists", category: "Estudios de Arquitectura y Diseño", location: "Israel" },
  { name: "ACK arkitekter mnal npa", category: "Estudios de Arquitectura y Diseño", location: "Noruega" },
  { name: "AEBI & Vincent Architecten sia AG", category: "Estudios de Arquitectura y Diseño", location: "Suiza" },
  { name: "Arqs. Jason & Zeiguer", category: "Estudios de Arquitectura y Diseño", location: "Sudamérica" },
  { name: "Aspan Viak", category: "Estudios de Arquitectura y Diseño", location: "Noruega" },
  { name: "BAC Barcelona", category: "Estudios de Arquitectura y Diseño", location: "España" },
  { name: "Brunamonti Construzioni", category: "Estudios de Arquitectura y Diseño", location: "Italia" },
  { name: "Grupo DHV", category: "Estudios de Arquitectura y Diseño", location: "Países Bajos" },
  { name: "Håheim Prosjekt as", category: "Estudios de Arquitectura y Diseño", location: "Finlandia" },
  { name: "Team M architekten", category: "Estudios de Arquitectura y Diseño", location: "Alemania" },
  { name: "Technal", category: "Estudios de Arquitectura y Diseño", location: "Internacional" },
  { name: "Absolute Constructions S.A.", category: "Estudios de Arquitectura y Diseño", location: "Europa" },
  { name: "Revista Habitat Futura", category: "Estudios de Arquitectura y Diseño", location: "España" },

  // Redes Corporativas y de Viajes
  { name: "American Express", category: "Redes Corporativas y de Viajes", location: "Global" },
  { name: "Omnitel (HP)", category: "Redes Corporativas y de Viajes", location: "Global" },
  { name: "Lastminute.com", category: "Redes Corporativas y de Viajes", location: "Global" },
  { name: "Metrovacesa", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Boscolo Travel Inside", category: "Redes Corporativas y de Viajes", location: "Italia" },
  { name: "Grimm Touristik Wetzlar GTW", category: "Redes Corporativas y de Viajes", location: "Alemania" },
  { name: "Intercruises", category: "Redes Corporativas y de Viajes", location: "Global" },
  { name: "Ábacco International", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Acting & Vita", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Archmedium", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "DIBA – Turisme Industrial", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Emotion Store", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "ICONO Serveis Culturals", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "OH-Barcelona", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "OKsions", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Original Destination Promotors & Consulting", category: "Redes Corporativas y de Viajes", location: "Europa" },
  { name: "Hospital Plató", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Rock", category: "Redes Corporativas y de Viajes", location: "Europa" },
  { name: "She – Spanish Heritage", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Transeurope", category: "Redes Corporativas y de Viajes", location: "Europa" },
  { name: "Triangulo Marketing Group", category: "Redes Corporativas y de Viajes", location: "España" },
  { name: "Trips Olympia – Madrid", category: "Redes Corporativas y de Viajes", location: "España" },
];

const SPANISH_CATEGORY_LABELS: Record<string, string> = {
  "Institutions & Colleges": "Instituciones y Colegios",
  "Universities & Schools": "Universidades y Escuelas",
  "Architecture & Design Firms": "Estudios de Arquitectura y Diseño",
  "Corporate & Travel Networks": "Redes Corporativas y de Viajes",
  "Instituciones y Colegios": "Instituciones y Colegios",
  "Universidades y Escuelas": "Universidades y Escuelas",
  "Estudios de Arquitectura y Diseño": "Estudios de Arquitectura y Diseño",
  "Redes Corporativas y de Viajes": "Redes Corporativas y de Viajes",
};

function getSpanishCategoryLabel(catKey: string): string {
  return SPANISH_CATEGORY_LABELS[catKey] || catKey;
}

function translateLocationSpanish(loc: string): string {
  const map: Record<string, string> = {
    "USA": "EE.UU.",
    "Spain": "España",
    "UK": "Reino Unido",
    "France": "Francia",
    "Germany": "Alemania",
    "Norway": "Noruega",
    "Switzerland": "Suiza",
    "Italy": "Italia",
    "Netherlands": "Países Bajos",
    "Finland": "Finlandia",
    "Luxembourg": "Luxemburgo",
    "Mexico": "México",
    "Brazil": "Brasil",
    "South America": "Sudamérica",
    "Global": "Global",
    "Europe": "Europa",
    "UK / Global": "Reino Unido / Global",
    "Barcelona": "Barcelona",
    "Israel": "Israel",
    "International": "Internacional",
  };
  return map[loc] || loc;
}

function ClientSection({ cmsPage }: { cmsPage?: any }) {
  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = [
    { id: "All", label: "Todos los Clientes" },
    { id: "Instituciones y Colegios", label: "Instituciones y Colegios" },
    { id: "Universidades y Escuelas", label: "Universidades y Escuelas" },
    { id: "Estudios de Arquitectura y Diseño", label: "Estudios de Arquitectura y Diseño" },
    { id: "Redes Corporativas y de Viajes", label: "Redes Corporativas y de Viajes" },
  ];

  const clientsIntroCms = getCmsSection(cmsPage, "clients_intro");
  const eyebrow = "2/ Clients";
  const title = "Con la confianza de Colegios, Universidades y Firmas Internacionales";
  const preamble = "Nuestros principales clientes son estudios de arquitectura, colegios de arquitectos y universidades de arquitectura, así como agencias de turismo y eventos, todos buscando viajes temáticos de arquitectura, no solo un viaje turístico. Nuestros servicios especializados en programas de arquitectura, arte y diseño están perfectamente adaptados a las necesidades específicas de nuestros clientes, proporcionando un alto valor añadido para cada programa organizado.";

  const featuredCmsSec = getCmsSection(cmsPage, "clients_featured");
  const featuredTitle = "Colaboradores Institucionales Destacados";
  const featuredPartners = [
    { name: "American Institute of Architecture (AIA)", tag: "Asociación Profesional", loc: "EE.UU." },
    { name: "Col·legi d’Arquitectes de Catalunya (COAC)", tag: "Colegio de Arquitectos", loc: "España" },
    { name: "Fundación Mies Van Der Rohe", tag: "Fundación Cultural", loc: "Barcelona" },
    { name: "ETSAB — Escuela de Arquitectura", tag: "Facultad Universitaria", loc: "Barcelona" },
    { name: "Rogers Stirk Harbour + Partners", tag: "Estudio de Arquitectura", loc: "Reino Unido / Global" },
    { name: "American Express", tag: "Corporativo Global", loc: "Global" },
  ];

  const clientList = CLIENT_LIST;

  const ctaEyebrow = "Programas Arquitectónicos e Incentivos a Medida";
  const ctaQuote = '"¡Permítanos trabajar en su actividad o incentivo y superaremos sus expectativas!"';

  const filteredClients = clientList.filter((client) => {
    const rawCat = client.category || "";
    const labelCat = getSpanishCategoryLabel(rawCat);

    const matchesCat =
      selectedCat === "All" ||
      rawCat === selectedCat ||
      labelCat === selectedCat ||
      (selectedCat as string) === "Instituciones y Colegios" && ((rawCat as string) === "Institutions & Colleges" || (rawCat as string) === "Instituciones y Colegios") ||
      (selectedCat as string) === "Universidades y Escuelas" && ((rawCat as string) === "Universities & Schools" || (rawCat as string) === "Universidades y Escuelas") ||
      (selectedCat as string) === "Estudios de Arquitectura y Diseño" && ((rawCat as string) === "Architecture & Design Firms" || (rawCat as string) === "Estudios de Arquitectura y Diseño") ||
      (selectedCat as string) === "Redes Corporativas y de Viajes" && ((rawCat as string) === "Corporate & Travel Networks" || (rawCat as string) === "Redes Corporativas y de Viajes");

    const query = searchQuery.toLowerCase();
    const matchesSearch =
      client.name.toLowerCase().includes(query) ||
      client.location.toLowerCase().includes(query) ||
      labelCat.toLowerCase().includes(query) ||
      rawCat.toLowerCase().includes(query);

    return matchesCat && matchesSearch;
  });

  return (
    <section id="clients" id-alias="client" className="scroll-mt-14 border-b border-[var(--ink)] p-6 md:p-12 flex flex-col gap-10 bg-[var(--paper)]">
      <span id="client" className="sr-only" />
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[var(--ink)] pb-8">
        <div>
          <div className="text-xs md:text-sm font-bold tracking-[0.18em] uppercase text-[var(--coral)] mb-2">
            {eyebrow}
          </div>
          <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95] tracking-tight">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 border border-[var(--ink)] text-xs font-bold uppercase tracking-[0.14em] bg-[var(--paleblue)] text-[var(--ink)]">
            60+ Socios Globales
          </span>
          <span className="px-3 py-1.5 border border-[var(--ink)] text-xs font-bold uppercase tracking-[0.14em] bg-[var(--ink)] text-[var(--paper)]">
            Desde 2005
          </span>
        </div>
      </div>

      <div className="text-sm md:text-base uppercase tracking-[0.05em] leading-relaxed max-w-4xl font-medium text-[var(--ink)]/90">
        {preamble}
      </div>

      <div className="border border-[var(--ink)] bg-[oklch(0.98_0.002_90)] p-6 md:p-8">
        <div className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--coral)] mb-4">
          {featuredTitle}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {featuredPartners.map((fp, i) => (
            <div
              key={i}
              className="p-4 border border-[var(--ink)] bg-[var(--paper)] flex flex-col justify-between gap-3 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[var(--coral)] font-bold">
                  {fp.tag}
                </span>
                <span className="text-[10px] font-bold tracking-[0.14em] uppercase px-2 py-0.5 border border-[var(--ink)]/40 text-[var(--ink)]/70">
                  {fp.loc}
                </span>
              </div>
              <div className="font-bold text-sm uppercase tracking-[0.02em] text-[var(--ink)]">
                {fp.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center border-t border-b border-[var(--ink)] py-5">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-all border ${
                selectedCat === cat.id
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)] shadow-sm"
                  : "bg-transparent text-[var(--ink)] border-[var(--ink)]/40 hover:border-[var(--ink)] hover:bg-[var(--paleblue)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-80">
          <input
            type="text"
            placeholder="Buscar clientes o ubicaciones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 text-xs uppercase font-bold tracking-[0.1em] border border-[var(--ink)] bg-transparent text-[var(--ink)] focus:outline-none focus:bg-[var(--paleblue)] placeholder:text-[var(--ink)]/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredClients.map((client, idx) => (
          <div
            key={idx}
            className="group p-5 border border-[var(--ink)]/30 hover:border-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--paleblue)] transition-all flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[var(--coral)]" />
              <span className="text-[10px] font-mono font-bold tracking-[0.14em] uppercase px-2 py-0.5 border border-[var(--ink)]/30 text-[var(--ink)]/80">
                {translateLocationSpanish(client.location)}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-sm uppercase tracking-[0.02em] leading-snug group-hover:text-[var(--coral)] transition-colors">
                {client.name}
              </h3>
              <div className="mt-2 text-[10px] font-mono uppercase text-[var(--ink)]/60 tracking-wider">
                {getSpanishCategoryLabel(client.category)}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border border-[var(--ink)] p-8 bg-[var(--ink)] text-[var(--paper)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--coral)] mb-2">
            {ctaEyebrow}
          </div>
          <p className="text-lg md:text-xl font-bold uppercase tracking-[0.03em] max-w-2xl">
            {ctaQuote}
          </p>
        </div>
        <CTAButton to="/contact" variant="coral">Solicitar Propuesta para Clientes →</CTAButton>
      </div>
    </section>
  );
}

function BookingConditionsSection({ cmsPage }: { cmsPage?: any }) {
  const [activeTab, setActiveTab] = useState<"travel" | "getaways" | "legal">("travel");

  const bookingIntroCms = getCmsSection(cmsPage, "booking_intro");
  const eyebrow = bookingIntroCms?.subtitle || "04 / Términos y Políticas";
  const title = bookingIntroCms?.title || "Condiciones de Reserva";
  const preambleParagraphs = bookingIntroCms?.body
    ? bookingIntroCms.body.split("\n\n").filter(Boolean)
    : [
        "Nuestros tours, eventos y programas de viaje están orientados principalmente a la actualización de competencias profesionales de arquitectos, ingenieros, empresas u organizaciones, así como a viajes de estudios universitarios.",
        "Arquitectura Lúdica S.L. actúa como organizador del viaje completo, visita guiada o evento (licencia de agencia de viajes GC-002939), reservándose el derecho de subcontratar a agencias de viajes, operadores turísticos y proveedores todos los servicios necesarios (vuelos, hoteles, autobuses, restaurantes, etc.).",
        "Las visitas incluyen un programa profesional completo diseñado específicamente para arquitectos, lo que permite deducir el gasto de viaje. Las visitas y viajes se realizan con un número mínimo estipulado de participantes.",
      ];

  const travelRulesCms = getCmsSectionItems(cmsPage, "booking_travel_rules");
  const travelRules = travelRulesCms.length > 0
    ? travelRulesCms.map((it) => ({ title: it.title || "", body: it.body || "" }))
    : [
        { title: "1) Aprobación de Oferta por Escrito:", body: "El cliente aprueba por escrito, mediante formulario de inscripción o correo electrónico, la oferta emitida por Arquitectura Lúdica S.L. comunicada a través de la página web o PDF. La aprobación de la oferta es vinculante para el cliente." },
        { title: "2) Pago del Circuito:", body: "El cliente deberá abonar el precio de la totalidad del circuito reservado a Arquitectura Lúdica S.L. una vez confirmada la disponibilidad. Tras recibir dicho pago, el pedido es vinculante para el Touroperador." },
        { title: "3) Mínimo de Participantes:", body: "Si no se alcanza el número mínimo de participantes requerido para el viaje en la fecha especificada para cada viaje, este será cancelado y se reembolsará el importe de la reserva realizada a Arquitectura Lúdica S.L." },
        { title: "4) Cancelación por Impago:", body: "Si el cliente no realiza los pagos de la oferta emitida por el Touroperador tras su aprobación, el touroperador tiene derecho a cancelar el acuerdo. En tal caso, Arquitectura Lúdica S.L. tiene derecho a cobrar gastos de cancelación." },
        { title: "6) Ajustes de Horario:", body: "El touroperador se reserva el derecho de modificar los horarios según la disponibilidad del servicio y las condiciones meteorológicas." },
        { title: "7) Precios por Tamaño de Grupo:", body: "Los precios indicados son por persona para un grupo de un tamaño mínimo especificado." },
        { title: "8) Exclusión de IVA:", body: "Todos los precios cotizados no incluyen IVA." },
        { title: "9) Revisiones de Subcontratistas:", body: "Arquitectura Lúdica S.L. se reserva el derecho de modificar los precios según variaciones imprevistas de precios de subcontratistas." },
        { title: "10) Fuerza Mayor:", body: "Derechos de modificación de fechas sin responsabilidad por circunstancias de fuerza mayor (ej. huelgas de personal de aerolíneas)." },
        { title: "11) Revisiones de Precios y Fechas:", body: "Los precios de viajes combinados se pueden revisar hasta 20 días antes de la salida por variaciones en tipos de cambio, transportes, tasas o carburantes." },
      ];

  const travelPenaltiesSec = getCmsSection(cmsPage, "booking_travel_penalties");
  const travelPenaltiesItems = getCmsSectionItems(cmsPage, "booking_travel_penalties");
  const travelPenaltiesTitle = travelPenaltiesSec?.subtitle || "5) Política de Cancelación y Escala de Penalizaciones (Servicios de Viaje)";
  const travelPenaltiesFootnote = travelPenaltiesSec?.body || "*Una vez emitidos los billetes aéreos, generarán el 100% de gastos, salvo que la tarifa permita cambios o reembolsos totales o parciales según las condiciones del proveedor.";
  const travelPenalties = travelPenaltiesItems.length > 0
    ? travelPenaltiesItems.map((it) => ({ period: it.title || "", fee: it.body || "" }))
    : [
        { period: "Más de 90 días", fee: "15% del precio" },
        { period: "De 65 a 90 días", fee: "25% del precio" },
        { period: "De 32 a 64 días", fee: "75% del precio" },
        { period: "De 15 a 31 días", fee: "85% del precio" },
        { period: "De 7 a 14 días", fee: "95% del precio" },
        { period: "Menos de 7 días", fee: "100% del precio" },
      ];

  const toursRulesCms = getCmsSectionItems(cmsPage, "booking_tours_rules");
  const toursRules = toursRulesCms.length > 0
    ? toursRulesCms.map((it) => ({ title: it.title || "", body: it.body || "" }))
    : [
        { title: "1) Aprobación de Oferta por Escrito:", body: "El cliente debe aprobar por escrito (por e-mail o contrato) la oferta emitida por Artchitectours. La aprobación de la oferta es vinculante para el cliente." },
        { title: "2) Depósito del 50%:", body: "El cliente debe abonar el 50% del precio del circuito contratado por escrito como depósito antes del tour, una vez que el tour confirme disponibilidad." },
        { title: "3) Segundo Pago y Recargos:", body: "El segundo pago de los servicios contratados debe realizarse a más tardar 10 días antes de la fecha del tour. Los tours en domingos y festivos tienen un recargo del 20%." },
        { title: "4) Derechos por Impago:", body: "Si el cliente no completa los pagos, Artchitectours se reserva el derecho de cancelar el acuerdo y aplicar los correspondientes gastos de cancelación." },
      ];

  const toursPenaltiesSec = getCmsSection(cmsPage, "booking_tours_penalties");
  const toursPenaltiesItems = getCmsSectionItems(cmsPage, "booking_tours_penalties");
  const toursPenaltiesTitle = toursPenaltiesSec?.subtitle || "5) Política de Cancelación y Escala de Penalizaciones (Tours Guiados y Escapadas)";
  const toursPenaltiesNotice = toursPenaltiesSec?.body || "Jurisdicción Legal: Cualquier disputa será resuelta exclusivamente ante los Tribunales de la ciudad de Barcelona en España.";
  const toursPenalties = toursPenaltiesItems.length > 0
    ? toursPenaltiesItems.map((it) => ({ period: it.title || "", fee: it.body || "" }))
    : [
        { period: "Más de 30 días", fee: "Sin gastos (0%)" },
        { period: "De 15 a 30 días", fee: "50% del precio" },
        { period: "De 8 a 14 días", fee: "75% del precio" },
        { period: "De 2 a 7 días", fee: "90% del precio" },
        { period: "Menos de 2 días", fee: "100% del precio" },
      ];

  const legalCardsCms = getCmsSectionItems(cmsPage, "booking_legal");
  const legalCards = legalCardsCms.length > 0
    ? legalCardsCms.map((it) => ({ title: it.title || "", body: it.body || "" }))
    : [
        { title: "Aviso sobre la Ley de Viajes Combinados", body: "Los itinerarios no constituyen un viaje combinado según la Ley de Viajes Combinados; por lo tanto, las condiciones generales de viajes combinados no son de aplicación, en particular el derecho de los participantes a cancelar un viaje de forma gratuita o contra gastos de gestión. Las cláusulas 5 se aplican a todas las cancelaciones." },
        { title: "Exclusiones y Documentación Personal", body: "Exclusiones: Visados, tasas de aeropuerto, tasas de entrada/salida, certificados de vacunación, gastos de aparcamiento, extras (cafés, vinos, licores, aguas minerales), regímenes alimenticios especiales, lavandería y planchado, servicios de hotel opcionales.\n\nResponsabilidad del Usuario: Todos los usuarios (incluidos los niños) deben mantener en regla su documentación personal, familiar, visados y sanitaria (pasaporte o DNI). La agencia declina cualquier responsabilidad por el incumplimiento de la documentación exigida." },
        { title: "Seguro de Viaje Recomendado", body: "Recomendamos encarecidamente a todos los clientes y participantes la contratación de un seguro de viaje integral que cubra gastos de cancelación, emergencias médicas e interrupciones de viaje antes de la salida." },
      ];

  return (
    <section id="conditions" className="scroll-mt-14 border-b border-[var(--ink)] p-6 md:p-10 flex flex-col gap-8 bg-[var(--paper)]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[var(--ink)] pb-6">
        <div>
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--coral)] mb-2">{eyebrow}</div>
          <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">{title}</h2>
        </div>
        <div className="px-3 py-1.5 border border-[var(--ink)] bg-[var(--paleblue)] text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink)]">
          Licencia de Agencia de Viajes Legal: GC-002939 · Arquitectura Lúdica S.L.
        </div>
      </div>

      <div className="p-6 border border-[var(--ink)] bg-[oklch(0.98_0.002_90)] flex flex-col gap-3 text-xs md:text-sm uppercase tracking-[0.05em] leading-relaxed font-medium">
        {preambleParagraphs.map((p, i) => (
          <p key={i} className={i === preambleParagraphs.length - 1 ? "text-[var(--coral)] font-bold" : ""}>
            {p}
          </p>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 border border-[var(--ink)]">
        <button
          onClick={() => setActiveTab("travel")}
          className={`p-4 text-left font-bold text-xs md:text-sm uppercase tracking-[0.1em] border-b md:border-b-0 md:border-r border-[var(--ink)] transition-colors ${
            activeTab === "travel" ? "bg-[var(--ink)] text-[var(--paper)]" : "hover:bg-[var(--paleblue)]"
          }`}
        >
          01. Servicios de Viaje (Programas Combinados)
        </button>
        <button
          onClick={() => setActiveTab("getaways")}
          className={`p-4 text-left font-bold text-xs md:text-sm uppercase tracking-[0.1em] border-b md:border-b-0 md:border-r border-[var(--ink)] transition-colors ${
            activeTab === "getaways" ? "bg-[var(--ink)] text-[var(--paper)]" : "hover:bg-[var(--paleblue)]"
          }`}
        >
          02. Visitas Guiadas y Escapadas
        </button>
        <button
          onClick={() => setActiveTab("legal")}
          className={`p-4 text-left font-bold text-xs md:text-sm uppercase tracking-[0.1em] transition-colors ${
            activeTab === "legal" ? "bg-[var(--ink)] text-[var(--paper)]" : "hover:bg-[var(--paleblue)]"
          }`}
        >
          03. Jurisdicción Legal y Exclusiones
        </button>
      </div>

      {activeTab === "travel" && (
        <div className="flex flex-col gap-6 text-xs md:text-sm uppercase tracking-[0.04em] leading-relaxed font-medium">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {travelRules.map((rule, idx) => (
              <div key={idx} className="p-4 border border-[var(--ink)]">
                <span className="font-bold text-[var(--coral)] mr-2">{rule.title}</span>
                {rule.body}
              </div>
            ))}
          </div>

                    {/* Redesigned Penalty Fee Section */}
          <div className="border border-[var(--ink)] bg-[var(--paper)] overflow-hidden">
            <div className="p-4 md:p-5 bg-[var(--ink)] text-[var(--paper)] flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold text-xs md:text-sm uppercase tracking-[0.14em]">
                {travelPenaltiesTitle}
              </div>
              <span className="px-2.5 py-1 bg-[var(--coral)] text-[var(--paper)] text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider">
                Escala de Deducciones
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ink)] bg-[var(--paper)]">
              {/* Left Column: Context & Airfare warning */}
              <div className="lg:col-span-5 p-5 md:p-6 flex flex-col justify-between gap-6 bg-[oklch(0.99_0.002_90)]">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[var(--paleblue)] border border-[var(--ink)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                    <span>📋</span>
                    <span>Notificación Escrita Obligatoria</span>
                  </div>
                  <p className="text-xs md:text-sm font-sans normal-case tracking-normal leading-relaxed text-[var(--ink)]/85">
                    El cliente tiene derecho a cancelar el pedido por escrito. El cliente deberá abonar una penalización por cancelación determinada por el tiempo anterior al inicio del programa.
                  </p>
                </div>

                <div className="p-4 border border-[var(--ink)] bg-[var(--paleblue)] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--coral)]">
                    <span>✈️</span>
                    <span>Condiciones de Billetes de Avión</span>
                  </div>
                  <p className="text-xs font-mono leading-relaxed text-[var(--ink)]/80">
                    {travelPenaltiesFootnote}
                  </p>
                </div>
              </div>

              {/* Right Column: Balanced Structured Scale Table */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div className="grid grid-cols-12 bg-[var(--paleblue)] border-b border-[var(--ink)] px-5 py-3 text-xs font-bold uppercase tracking-wider">
                  <span className="col-span-7 text-[var(--ink)]">Plazo Previo a la Salida</span>
                  <span className="col-span-5 text-right text-[var(--coral)]">Gastos de Cancelación (% del Precio)</span>
                </div>
                <div className="divide-y divide-[var(--ink)] flex-1">
                  {travelPenalties.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center px-5 py-3.5 text-xs md:text-sm hover:bg-[var(--paleblue)]/40 transition-colors"
                    >
                      <div className="col-span-7 font-bold uppercase tracking-wide flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-[var(--coral)] shrink-0" />
                        <span className="text-[var(--ink)]">{row.period}</span>
                      </div>
                      <div className="col-span-5 text-right font-mono font-extrabold text-sm md:text-base text-[var(--coral)]">
                        {row.fee}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "getaways" && (
        <div className="flex flex-col gap-6 text-xs md:text-sm uppercase tracking-[0.04em] leading-relaxed font-medium">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {toursRules.map((rule, idx) => (
              <div key={idx} className="p-4 border border-[var(--ink)]">
                <span className="font-bold text-[var(--coral)] mr-2">{rule.title}</span>
                {rule.body}
              </div>
            ))}
          </div>

                    {/* Redesigned Getaway Penalty Table */}
          <div className="border border-[var(--ink)] bg-[var(--paper)] overflow-hidden">
            <div className="p-4 md:p-5 bg-[var(--ink)] text-[var(--paper)] flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold text-xs md:text-sm uppercase tracking-[0.14em]">
                {toursPenaltiesTitle}
              </div>
              <span className="px-2.5 py-1 bg-[var(--coral)] text-[var(--paper)] text-[10px] md:text-xs font-mono font-bold uppercase tracking-wider">
                Escala de Deducciones
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--ink)] bg-[var(--paper)]">
              {/* Left Column: Excursion rules & notice */}
              <div className="lg:col-span-5 p-5 md:p-6 flex flex-col justify-between gap-6 bg-[oklch(0.99_0.002_90)]">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[var(--paleblue)] border border-[var(--ink)] text-[11px] font-bold uppercase tracking-wider text-[var(--ink)]">
                    <span>🏛️</span>
                    <span>Condiciones Visitas Guiadas</span>
                  </div>
                  <p className="text-xs md:text-sm font-sans normal-case tracking-normal leading-relaxed text-[var(--ink)]/85">
                    Para visitas guiadas y escapadas arquitectónicas, se aplican gastos de cancelación según el plazo de antelación recibido previo al inicio del programa.
                  </p>
                </div>

                <div className="p-4 border border-[var(--ink)] bg-[var(--paleblue)] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--coral)]">
                    <span>⚠️</span>
                    <span>Condiciones de Prestación</span>
                  </div>
                  <p className="text-xs font-mono leading-relaxed text-[var(--ink)]/80">
                    {toursPenaltiesNotice}
                  </p>
                </div>
              </div>

              {/* Right Column: Balanced Scale Table */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div className="grid grid-cols-12 bg-[var(--paleblue)] border-b border-[var(--ink)] px-5 py-3 text-xs font-bold uppercase tracking-wider">
                  <span className="col-span-7 text-[var(--ink)]">Plazo Previo a la Salida</span>
                  <span className="col-span-5 text-right text-[var(--coral)]">Gastos de Cancelación (% del Precio)</span>
                </div>
                <div className="divide-y divide-[var(--ink)] flex-1">
                  {toursPenalties.map((row, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center px-5 py-3.5 text-xs md:text-sm hover:bg-[var(--paleblue)]/40 transition-colors"
                    >
                      <div className="col-span-7 font-bold uppercase tracking-wide flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-[var(--coral)] shrink-0" />
                        <span className="text-[var(--ink)]">{row.period}</span>
                      </div>
                      <div className="col-span-5 text-right font-mono font-extrabold text-sm md:text-base text-[var(--coral)]">
                        {row.fee}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "legal" && (
        <div className="flex flex-col gap-6 text-xs md:text-sm uppercase tracking-[0.04em] leading-relaxed font-medium">
          {legalCards.map((card, idx) => (
            <div
              key={idx}
              className={`p-5 border border-[var(--ink)] ${
                idx === legalCards.length - 1 ? "bg-[var(--ink)] text-[var(--paper)]" : idx === 0 ? "bg-[var(--paleblue)]" : ""
              }`}
            >
              <h4 className={`font-bold text-sm uppercase mb-2 ${idx === 0 || idx === legalCards.length - 1 ? "text-[var(--coral)]" : ""}`}>
                {card.title}
              </h4>
              {card.body.split("\n\n").map((p, i) => (
                <p key={i} className={i > 0 ? "mt-3" : ""}>
                  {p}
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}