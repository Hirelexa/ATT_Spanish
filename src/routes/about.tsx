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
import { fetchSiteStats, fetchCmsPage, getCmsSection } from "@/lib/api";

export const Route = createFileRoute("/about")({
  loader: async () => {
    const [siteStats, cmsPage] = await Promise.all([fetchSiteStats(), fetchCmsPage("about")]);
    return { siteStats, cmsPage };
  },
  head: () => ({
    meta: [
      { title: "Sobre Nosotros — Artchitectours" },
      {
        name: "description",
        content:
          "Agencia de viajes especializada comisariada por arquitectos. Nuestra misión, opiniones y RSC.",
      },
      { property: "og:title", content: "Sobre Nosotros — Artchitectours" },
      {
        property: "og:description",
        content: "Agencia de viajes especializada comisariada por arquitectos.",
      },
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
  "COAC · Cataluña",
  "CTAV · Valencia",
  "ETSAB Barcelona",
  "UPC",
  "UIC Barcelona",
  "Universidad Mackenzie",
  "American Institute of Architects",
  "Fundación Mies van der Rohe",
  "Boscolo Travel Inside",
  "American Express",
];
const DEFAULT_NETWORK_LINKS = [
  { l: "Inglés", href: "https://www.artchitectours.com/" },
  { l: "España", href: "https://artchitectours.es" },
  { l: "Francia", href: "https://artchitectours.fr" },
  { l: "Cataluña", href: "https://artchitectours.cat" },
  { l: "Brasil", href: "https://artchitectours.com.br" },
];
const DEFAULT_CSR_PRINCIPLES = [
  {
    t: "Viaje sostenible",
    body: "Priorizamos opciones de viaje ecológicas y apoyamos a empresas locales para minimizar nuestra huella de carbono.",
  },
  {
    t: "Conexión comunitaria",
    body: "Nuestros tours están diseñados para respetar las culturas locales y fomentar un compromiso genuino con las comunidades.",
  },
  {
    t: "Educación y concienciación",
    body: "Creamos conciencia sobre la conservación arquitectónica y el diseño sostenible a través de nuestros programas de viaje.",
  },
  {
    t: "Alianzas locales",
    body: "Una parte de nuestros beneficios se destina a organizaciones locales dedicadas a la conservación, educación y desarrollo comunitario.",
  },
  {
    t: "Desarrollo de empleados",
    body: "Invertimos en la formación de nuestro propio equipo para que la práctica socialmente responsable esté presente en cada viaje que diseñamos.",
  },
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
  const missionParagraphs = missionCms?.body
    ? missionCms.body.split("\n\n")
    : DEFAULT_MISSION_PARAGRAPHS;

  const logoMarqueeCms = getCmsSection(cmsPage, "logo_marquee");
  const logoMarqueeCaption =
    logoMarqueeCms?.subtitle ||
    "Con la confianza de escuelas de arquitectura, estudios e instituciones de todo el mundo";
  const logoMarqueeItems = logoMarqueeCms?.title
    ? logoMarqueeCms.title.split(" · ")
    : DEFAULT_LOGO_MARQUEE;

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
    networkLinksCms?.subtitle ||
    "También gestionamos sitios dedicados en idiomas locales — cada enlace abre un sitio web independiente de Artchitectours";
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
    : [
        co2Img,
        co2Badge,
        copenhagen,
        partnerAmazon,
        partnerWind,
        partnerMacaws,
        partnerCoffee,
        partnerGorilla,
        partnerLake,
      ];

  const csrCo2TableCms = getCmsSection(cmsPage, "csr_co2_table");
  const csrCo2TableRows = csrCo2TableCms?.items?.length
    ? csrCo2TableCms.items.map((i) => ({
        trip: i.title || "",
        days: i.subtitle || "",
        offset: i.body || "",
      }))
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
      <section
        id="agency"
        id-alias="mission"
        className="grid grid-cols-1 lg:grid-cols-2 border-b border-[var(--ink)]"
      >
        <div className="p-6 md:p-10 border-b lg:border-b-0 lg:border-r border-[var(--ink)] flex flex-col justify-between gap-10">
          <div>
            <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">
              01 / Misión
            </div>
            <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]">
              {missionHeading}
            </h2>
          </div>
          <div className="border-t border-[var(--ink)] pt-4">
            <div className="text-4xl md:text-5xl font-bold leading-none">2005</div>
            <div className="mt-2 text-xs md:text-sm font-semibold tracking-[0.14em] uppercase text-[var(--ink)]/80">
              Fundada en Barcelona, sede central desde entonces
            </div>
          </div>
        </div>
        <div className="p-6 md:p-10 text-sm md:text-base uppercase tracking-[0.05em] leading-relaxed flex flex-col gap-4 font-medium">
          {missionParagraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>

      <section className="border-b border-[var(--ink)] py-6">
        <div className="px-6 md:px-10 text-xs font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-4">
          {logoMarqueeCaption}
        </div>
        <div className="marquee-viewport relative overflow-hidden">
          <div className="marquee-track items-center pl-4">
            {[...logoMarqueeItems, ...logoMarqueeItems].map((c, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-6 text-lg md:text-2xl font-bold uppercase tracking-[0.02em] text-[var(--ink)]"
              >
                {c}
                <span aria-hidden className="text-[var(--coral)]">
                  ·
                </span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 border-b border-[var(--ink)] text-center">
        {[
          { n: siteStats.countriesVisited, l: "Países visitados" },
          { n: siteStats.clientsPerYear, l: "Clientes al año" },
          { n: "2005", l: "Fundada en Barcelona" },
        ].map((s, i) => (
          <div key={s.l} className={"p-6 md:p-10 " + (i < 2 ? "border-r border-[var(--ink)]" : "")}>
            <div className="text-4xl md:text-6xl font-bold tabular-nums leading-none">{s.n}</div>
            <div className="mt-3 text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80">
              {s.l}
            </div>
          </div>
        ))}
      </section>

      <section id="network" className="border-b border-[var(--ink)]">
        <div className="p-6 md:p-10 pb-0 md:pb-0">
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">
            02 / Red Global
          </div>
          <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95] max-w-3xl">
            {networkHeading}
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 mt-8">
          {networkTiles.map((g) => (
            <div
              key={g.c}
              className="group relative aspect-square overflow-hidden border-t border-[var(--ink)] border-r even:border-r-0 md:border-r md:last:border-r-0"
            >
              <img
                src={g.img}
                alt={g.c}
                loading="lazy"
                width={500}
                height={500}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
              <span className="absolute bottom-3 left-3 text-[var(--paper)] text-xs md:text-sm tracking-[0.14em] uppercase font-bold">
                {g.c}
              </span>
            </div>
          ))}
        </div>
        <div className="px-6 md:px-10 py-6 border-t border-[var(--ink)]">
          <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">
            {networkLinksCaption}
          </div>
          <div className="flex flex-wrap gap-3">
            {networkLinks.map((r) => (
              <a
                key={r.l}
                href={r.href}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 border border-[var(--ink)] px-3 py-2 text-xs md:text-sm tracking-[0.14em] uppercase font-bold hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
              >
                <span>{r.l}</span>
                <span
                  aria-hidden
                  className="transition-transform duration-300 ease-out group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <ReviewsSection />

      <section id="csr" className="p-6 md:p-10 flex flex-col gap-6">
        <div className="text-[11px] tracking-[0.22em] uppercase">04 / RSC</div>
        <h2 className="text-3xl md:text-5xl font-bold uppercase leading-[0.95] max-w-4xl">
          {csrHeading}
        </h2>
        {csrIntroCms?.subtitle && (
          <div className="text-[11px] tracking-[0.22em] uppercase text-[var(--muted-foreground)]">
            {csrIntroCms.subtitle}
          </div>
        )}
        <p className="text-sm uppercase tracking-[0.05em] leading-relaxed max-w-3xl">{csrIntro}</p>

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
                <span className="block text-xl md:text-3xl font-bold uppercase tracking-[0.05em]">
                  {csrUnicefHeading}
                </span>
                <span className="block mt-1.5 text-xs md:text-sm tracking-[0.22em] uppercase text-[var(--muted-foreground)]">
                  {csrUnicefTag}
                </span>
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
                <span className="block text-xl md:text-3xl font-bold uppercase tracking-[0.05em]">
                  {csrCo2Heading}
                </span>
                <span className="block mt-1.5 text-xs md:text-sm tracking-[0.22em] uppercase text-[var(--muted-foreground)]">
                  {csrCo2Tag}
                </span>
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
                          {csrUnicefParagraphs.map((p, i) => (
                            <p key={i}>{p}</p>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 divide-x divide-[var(--ink)] border border-[var(--ink)]">
                          {csrUnicefStats.map((stat, i) => (
                            <div key={i} className="p-4 md:p-6">
                              <div className="text-3xl md:text-5xl font-bold leading-none">
                                {stat.n}
                              </div>
                              <div className="mt-2 text-[10px] md:text-xs tracking-[0.15em] uppercase text-[var(--muted-foreground)]">
                                {stat.l}
                              </div>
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
                            El CEO de Artchitectours, Sr. Jordi Puig, con la Miembro del Patronato
                            del Comité Español de UNICEF, Sra. Anna Folch.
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
                                    <td className="px-3 py-2 text-right font-bold text-[var(--coral)]">
                                      {row.offset}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <p>
                            Más allá de la compensación, elegimos hoteles, restaurantes y
                            proveedores de transporte con prácticas responsables, favorecemos los
                            itinerarios a pie y la documentación sin papel, e incluimos visitas a
                            edificios con certificación <strong>LEED</strong> o{" "}
                            <strong>BREEAM</strong> — explorando de primera mano la arquitectura
                            verde y la regeneración urbana en ciudades como Copenhague, Viena y
                            Medellín.
                          </p>
                        </div>

                        <div className="border-t border-[var(--ink)] pt-4">
                          <div className="text-[10px] tracking-[0.22em] uppercase text-[var(--muted-foreground)] mb-3">
                            Proyectos que apoyamos
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
                            {[
                              {
                                src: csrCo2Images[2],
                                alt: "Arquitectura verde en Copenhague",
                                label: "Copenhague",
                              },
                              {
                                src: csrCo2Images[3],
                                alt: "Conservación comunitaria en el Amazonas",
                                label: "Amazonas",
                              },
                              {
                                src: csrCo2Images[4],
                                alt: "Energía eólica renovable",
                                label: "Parque eólico",
                              },
                              {
                                src: csrCo2Images[5],
                                alt: "Conservación del hábitat del guacamayo",
                                label: "Guacamayos",
                              },
                              {
                                src: csrCo2Images[6],
                                alt: "Cultivo sostenible de café",
                                label: "Café",
                              },
                              {
                                src: csrCo2Images[7],
                                alt: "Conservación del hábitat del gorila",
                                label: "Gorilas",
                              },
                              {
                                src: csrCo2Images[8],
                                alt: "Conservación de humedales",
                                label: "Humedales",
                              },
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
              <p className="mt-2 text-sm normal-case tracking-normal leading-relaxed text-[var(--muted-foreground)]">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
