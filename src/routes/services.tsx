import { Compass, Presentation, Users, BookOpen, Briefcase, Ticket, type LucideIcon } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import studentTripsImg from "@/assets/student_trips.jpg";
import tailorMadeImg from "@/assets/tailor_made_trips.jpg";
import architectureTripImg from "@/assets/architecture_trip.jpg";
import img from "@/assets/trip-porto.jpg";
import { PageFrame } from "@/components/site/PageFrame";
import { CTAButton } from "@/components/site/CTAButton";
import { fetchCmsPage, getCmsSection, getCmsSectionItems } from "@/lib/api";

type ServicesSearch = { service?: string };

export const Route = createFileRoute("/services")({
  validateSearch: (search: Record<string, unknown>): ServicesSearch => ({
    service: typeof search.service === "string" ? search.service : undefined,
  }),
  loader: () => fetchCmsPage("services", "ESP"),
  head: () => ({
    meta: [
      { title: "Servicios de Viaje — Artchitectours" },
      {
        name: "description",
        content:
          "Viajes de estudiantes universitarios, itinerarios a medida y viajes corporativos diseñados por arquitectos expertos.",
      },
      { property: "og:title", content: "Servicios de Viaje — Artchitectours" },
      {
        property: "og:description",
        content:
          "Viajes de estudiantes universitarios, itinerarios a medida y viajes corporativos diseñados por arquitectos expertos.",
      },
    ],
  }),
  component: ServicesPage,
});

const SERVICES = [
  {
    n: "01",
    id: "group-trips",
    tag: "Educativo",
    t: "Viajes de Estudiantes para Grupos",
    subtitle: "Viajes Universitarios y Académicos de Arquitectura",
    image: studentTripsImg,
    heroEyebrow: "Servicios de Viaje de Arquitectura · Educativo",
    heroTitle: "Viajes de estudiantes\npara grupos",
    heroIntro:
      "Viajes educativos diseñados para estudiantes en colaboración con las más prestigiosas universidades de arquitectura — combinando rigor académico con alojamiento juvenil y créditos universitarios.",
    body: "Viajes educativos diseñados para estudiantes en colaboración con las universidades de arquitectura más reconocidas, combinando un riguroso plan de estudios con logística económica, albergues juveniles y convenios de créditos universitarios.",
    details: [
      "Convenios con universidades para programas de viajes válidos como créditos académicos universitarios",
      "Planificado junto con el profesor responsable del grupo para una integración curricular perfecta",
      "Albergues juveniles o pensiones y viajes en autocar para optimizar los presupuestos estudiantiles",
      "Libertad para seguir nuestra ruta propuesta o diseñar su propio itinerario bajo la guía de expertos",
      "Organización de presentaciones, seminarios y encuentros con arquitectos y diseñadores locales",
      "Gestión logística integral incluyendo transporte, alojamiento, asistencia, visados y entradas a museos",
    ],
    to: "/contact" as const,
    hash: "form",
    enquireLabel: "Planificar Viaje de Estudiantes",
  },
  {
    n: "02",
    id: "custom-itineraries",
    tag: "Temático",
    t: "Itinerarios a Medida",
    subtitle: "Seminarios Profesionales, Talleres y Viajes de Colegios",
    image: architectureTripImg,
    heroEyebrow: "Servicios de Viaje de Arquitectura · Temático",
    heroTitle: "Itinerarios\na Medida",
    heroIntro:
      "Organizamos su viaje de arquitectura, visitas guiadas, actividades, seminarios y eventos a medida para profesionales, colegios de arquitectos y empresas del sector.",
    body: "Organizamos su viaje de arquitectura, visitas guiadas, actividades, seminarios y eventos para profesionales y colegios de arquitectos: itinerarios adaptados a las especificaciones exactas de cada cliente.",
    details: [
      "Viajes y visitas guiadas diseñadas y dirigidas a profesionales, en colaboración con colegios de arquitectos y empresas privadas",
      "Las rutas y viajes se configuran como seminarios-talleres para la formación continuada de profesionales",
      "El alto nivel de adaptación de las propuestas realizadas por arquitectos locales garantiza el éxito del viaje",
      "Un viaje de arquitectura bien planificado puede formar parte de la estrategia de marketing y fidelización de una empresa",
      "Los arquitectos y urbanistas actualizan sus sistemas de trabajo a través de reuniones en destino con expertos",
      "Preparamos su viaje para su grupo según sus intereses con un asesoramiento arquitectónico especializado",
    ],
    to: "/contact" as const,
    hash: "form",
    enquireLabel: "Solicitar Presupuesto a Medida",
  },
  {
    n: "03",
    id: "corporate",
    tag: "Profesional",
    t: "Viajes Corporativos",
    subtitle: "Eventos Ejecutivos, Networking y Viajes Exclusivos",
    image: tailorMadeImg,
    heroEyebrow: "Servicios de Viaje de Arquitectura · Profesional",
    heroTitle: "Viajes\nCorporativos",
    heroIntro:
      "En Artchitectours contamos con amplia experiencia organizando viajes a medida y actividades corporativas para grupos e instituciones — siempre centrados en la arquitectura, el arte y el networking.",
    body: "En Artchitectours disponemos de una amplia trayectoria organizando viajes y eventos para empresas e instituciones; siempre enfocados en la arquitectura de vanguardia y el networking al más alto nivel.",
    details: [
      "Asesoramiento sobre el mejor itinerario según el propósito corporativo o educativo del viaje",
      "Investigación y documentación técnica de las obras y ciudades a visitar",
      "Reserva de auditorios y organización de presentaciones, ponencias y seminarios",
      "Contactos directos en destino con reconocidos estudios de arquitectura y diseño",
      "Gestión integral de la logística del viaje (Transporte, alojamiento, visados y soporte dedicado)",
      "Compra prioritaria de entradas para museos, bienales y exposiciones internacionales",
    ],
    to: "/contact" as const,
    hash: "form",
    enquireLabel: "Consultar para Empresa",
  },
];

const HANDLE_ICONS: LucideIcon[] = [
  Compass,
  Presentation,
  Users,
  BookOpen,
  Briefcase,
  Ticket,
];

const WHAT_WE_HANDLE_CARDS = [
  {
    icon: "🗺️",
    title: "Planificación de Itinerarios",
    desc: "Asesoramiento especializado adaptado al enfoque arquitectónico y propósito educativo de su viaje.",
  },
  {
    icon: "🏛️",
    title: "Acceso a Expertos",
    desc: "Contacto directo y encuentros privados con reconocidos arquitectos locales, urbanistas y diseñadores.",
  },
  {
    icon: "🏨",
    title: "Logística Integral",
    desc: "Gestión completa de transporte, reservas hoteleras, visados y acompañamiento de guía arquitecto local.",
  },
  {
    icon: "🎓",
    title: "Créditos Académicos",
    desc: "Convenios universitarios y programas estructurados para validar créditos de estudios estudiantiles.",
  },
  {
    icon: "🎟️",
    title: "Acceso Privado a Edificios",
    desc: "Reserva de entradas exclusivas a obras maestras de la arquitectura, museos y estudios privados.",
  },
  {
    icon: "🤝",
    title: "Networking Corporativo",
    desc: "Talleres a medida y eventos de networking diseñados para empresas del sector y colectivos profesionales.",
  },
];

const STUDENT_NARRATIVE = [
  "Viajes y actividades de fin de curso, colaboración interuniversitaria y programas para Escuelas Técnicas de Arquitectura y Másteres.",
  "Viajes de estudiantes organizados en colaboración con las facultades de arquitectura más prestigiosas.",
  "Viajes para aprender y disfrutar, gracias a las rutas diseñadas por un equipo joven y dinámico. Los itinerarios mantienen el rigor profesional optimizando los costes de alojamiento, transporte y dietas.",
  "Propuestas enfocadas a lograr el máximo aprovechamiento académico: alojamientos juveniles seleccionados, transporte en autocar y optimización de vuelos.",
];

const STUDENT_CALLOUTS = [
  {
    title: "Créditos Académicos",
    body: "Contamos con convenios universitarios para que estos viajes de estudio puedan ser convalidados por créditos académicos.",
  },
  {
    title: "Colaboración con Profesores",
    body: "Trabajamos codo a codo con el profesor responsable del grupo para integrar el itinerario en el programa de la asignatura.",
  },
];

const CUSTOM_NARRATIVE = [
  "Viajes y visitas guiadas diseñadas específicamente para profesionales, en colaboración con colegios de arquitectos y empresas privadas.",
  "Las rutas y programas se configuran como seminarios-talleres para la formación continuada de arquitectos y urbanistas.",
  "El elevado nivel de adaptación de nuestras propuestas y el rigor en la logística garantizan el éxito de nuestros viajes de estudio profesionales.",
];

const CUSTOM_CALLOUTS = [
  {
    title: "Marketing y Relación con Clientes",
    body: "Un viaje de arquitectura bien planificado refuerza las relaciones institucionales e introduce los valores de su marca a través del diseño.",
  },
  {
    title: "Seminarios Profesionales",
    body: "Los profesionales actualizan sus sistemas de trabajo mediante seminarios técnicos y visitas privadas a obras emblemáticas.",
  },
];

const CORPORATE_NARRATIVE = [
  "En Artchitectours poseemos una extensa experiencia en la organización de viajes a medida y actividades para grupos corporativos e instituciones.",
  "Ofrecemos una amplia gama de servicios especializados priorizando siempre la máxima calidad en las prestaciones a un coste competitivo.",
  "Nuestros clientes incluyen universidades, colegios oficiales de arquitectos, firmas de diseño y corporaciones internacionales.",
];

const CORPORATE_COLLECTIVES = [
  {
    title: "Grupos de Estudiantes",
    body: "Viajes, seminarios y actividades para Escuelas de Arquitectura, Universidades y Cursos de Posgrado.",
    target: "group-trips",
  },
  {
    title: "Colectivos Profesionales",
    body: "Viajes y talleres orientados a profesionales, colegios de arquitectos y empresas del sector de la construcción.",
    target: "custom-itineraries",
  },
  {
    title: "Empresas e Particulares",
    body: "Viajes exclusivos a medida, actividades VIP y eventos corporativos para empresas y amantes de la arquitectura.",
    target: "custom-itineraries",
  },
];

function ServicesPage() {
  const { service: serviceSlug } = Route.useSearch();
  const cmsPage = Route.useLoaderData();

  const active = SERVICES.find((s) => s.id === serviceSlug);
  const activeCms = active ? getCmsSection(cmsPage, active.id) : undefined;
  const activeTitle = activeCms?.title || active?.t;
  const activeBody = activeCms?.body || active?.body;

  const isStudentTrips = active?.id === "group-trips";
  const isCustomItineraries = active?.id === "custom-itineraries";
  const isCorporate = active?.id === "corporate";

  const narrativeCms = active ? getCmsSection(cmsPage, `${active.id}_narrative`) : undefined;
  const narrativeParagraphs = narrativeCms?.body
    ? narrativeCms.body.split(/\n\s*\n/).filter(Boolean)
    : (isStudentTrips
        ? STUDENT_NARRATIVE
        : isCustomItineraries
        ? CUSTOM_NARRATIVE
        : isCorporate
        ? CORPORATE_NARRATIVE
        : []);

  const calloutsCmsItems = active ? getCmsSectionItems(cmsPage, `${active.id}_callouts`) : [];
  const calloutBoxes = calloutsCmsItems.length > 0
    ? calloutsCmsItems.map((it) => ({ title: it.title || "", body: it.body || "" }))
    : (isStudentTrips
        ? STUDENT_CALLOUTS
        : isCustomItineraries
        ? CUSTOM_CALLOUTS
        : []);

  const collectivesCmsSec = getCmsSection(cmsPage, "corporate_collectives");
  const collectivesCmsItems = getCmsSectionItems(cmsPage, "corporate_collectives");
  const corporateCollectives = collectivesCmsItems.length > 0
    ? collectivesCmsItems.map((it, i) => ({
        title: it.title || CORPORATE_COLLECTIVES[i]?.title || "",
        body: it.body || CORPORATE_COLLECTIVES[i]?.body || "",
        target: CORPORATE_COLLECTIVES[i]?.target || "custom-itineraries",
      }))
    : CORPORATE_COLLECTIVES;

  const careCmsItems = active ? getCmsSectionItems(cmsPage, `${active.id}_care`) : [];
  const careBullets = careCmsItems.length > 0
    ? careCmsItems.map((it) => it.title || "").filter(Boolean)
    : (active?.details ?? []);

  const ctaCms = active ? getCmsSection(cmsPage, `${active.id}_cta`) : undefined;
  const ctaEyebrow = ctaCms?.subtitle || "¿Necesita una propuesta personalizada?";
  const ctaTitle = ctaCms?.title || "Viajes de Arquitectura a Medida";
  const ctaBody = ctaCms?.body || "Nuestro equipo colabora directamente con directores de universidad, profesores y líderes corporativos para diseñar itinerarios exclusivos.";

  const whatWeHandleCms = getCmsSection(cmsPage, "what_we_handle");
  const whatWeHandleItems = getCmsSectionItems(cmsPage, "what_we_handle");
  const whatWeHandleCards = whatWeHandleItems.length > 0
    ? whatWeHandleItems.map((it, i) => ({
        icon: WHAT_WE_HANDLE_CARDS[i]?.icon || "🏛️",
        title: it.title || WHAT_WE_HANDLE_CARDS[i]?.title || "",
        desc: it.body || WHAT_WE_HANDLE_CARDS[i]?.desc || "",
      }))
    : WHAT_WE_HANDLE_CARDS;

  return (
    <PageFrame>
      {/* HERO BANNER SECTION (Shown only when active service is selected) */}
      {active && (
        <div className="relative w-full overflow-hidden border-b border-[var(--ink)] bg-[var(--paper)]">
          <img
            src={activeCms?.imageUrl || active.image}
            alt={activeTitle || active.t}
            className="w-full h-[40vh] md:h-[60vh] lg:h-[80vh] object-cover block"
          />
        </div>
      )}

      {/* MAIN CONTENT AREA WITH SIDEBAR SELECTOR & EDITORIAL GRID */}
      <section className="w-full px-6 md:px-10 lg:px-12 py-10 md:py-14">
        {active ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT STICKY SIDEBAR (4 COLS ON DESKTOP) */}
            <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-6">
              {/* QUICK QUOTE CALLOUT CARD */}
              <div className="border border-[var(--ink)] bg-[var(--ink)] text-white p-6 space-y-4 shadow-md">
                <div className="text-[10px] font-bold tracking-[0.22em] uppercase text-[var(--coral)]">
                  {ctaEyebrow}
                </div>
                <h3 className="text-xl font-bold uppercase leading-snug">
                  {ctaTitle}
                </h3>
                <p className="text-xs leading-relaxed text-neutral-300">
                  {ctaBody}
                </p>
                <div className="pt-2">
                  <CTAButton to="/contact" hash="form">
                    {active.enquireLabel} →
                  </CTAButton>
                </div>
              </div>
            </div>

            {/* RIGHT MAIN DETAILS PANEL (8 COLS ON DESKTOP) */}
            <div className="lg:col-span-8 space-y-10">
              {/* SERVICE OVERVIEW & INTRO NARRATIVE */}
              <div className="space-y-4 border-b border-[var(--ink)]/20 pb-8">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--coral)] font-mono">
                    {active.n} / {active.tag}
                  </span>
                  <span className="text-[var(--ink)]/30">•</span>
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink)]/70">
                    {active.subtitle}
                  </span>
                </div>
                <h2 className="text-2xl md:text-4xl font-extrabold uppercase leading-tight">
                  {activeTitle}
                </h2>
                <p className="text-base md:text-lg leading-relaxed text-[var(--ink)]/90 font-medium">
                  {activeBody}
                </p>
              </div>

              {/* RICH SERVICE-SPECIFIC SECTIONS */}
              {isStudentTrips ? (
                <div className="space-y-8">
                  {/* NARRATIVE PARAGRAPHS */}
                  <div className="space-y-4 text-sm md:text-base leading-relaxed">
                    {narrativeParagraphs.map((p, i) => (
                      <p key={i} className="text-[var(--ink)]/85">
                        {p}
                      </p>
                    ))}
                  </div>

                  {/* FEATURE CALLOUT CARDS */}
                  {calloutBoxes.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {calloutBoxes.map((c, i) => (
                        <div
                          key={i}
                          className="p-5 border border-[var(--ink)] bg-[var(--paleblue)]/30 space-y-2 relative overflow-hidden"
                        >
                          <div className="w-1.5 h-full bg-[var(--coral)] absolute left-0 top-0" />
                          <span className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[var(--coral)] block">
                            Ventaja Académica 0{i + 1}
                          </span>
                          <h4 className="text-base font-bold uppercase">{c.title}</h4>
                          <p className="text-xs md:text-sm leading-relaxed text-[var(--ink)]/80">{c.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* WE TAKE CARE OF: GRID CARDS */}
                  <div className="space-y-4 pt-4 border-t border-[var(--ink)]/20">
                    <h3 className="text-xl font-bold uppercase">Nos Encargamos De:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {careBullets.map((d, i) => (
                        <div
                          key={i}
                          className="p-4 border border-[var(--ink)] bg-[var(--paper)] flex items-start gap-3 hover:border-[var(--coral)] transition-colors"
                        >
                          <span className="h-2 w-2 bg-[var(--coral)] shrink-0 mt-2" />
                          <span className="text-xs md:text-sm font-medium leading-relaxed">{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : isCustomItineraries ? (
                <div className="space-y-8">
                  {/* NARRATIVE PARAGRAPHS */}
                  <div className="space-y-4 text-sm md:text-base leading-relaxed">
                    {narrativeParagraphs.map((p, i) => (
                      <p key={i} className="text-[var(--ink)]/85">
                        {p}
                      </p>
                    ))}
                  </div>

                  {/* FEATURE CALLOUT CARDS */}
                  {calloutBoxes.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {calloutBoxes.map((c, i) => (
                        <div
                          key={i}
                          className="p-5 border border-[var(--ink)] bg-[var(--paleblue)]/30 space-y-2 relative overflow-hidden"
                        >
                          <div className="w-1.5 h-full bg-[var(--coral)] absolute left-0 top-0" />
                          <span className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[var(--coral)] block">
                            Enfoque Profesional 0{i + 1}
                          </span>
                          <h4 className="text-base font-bold uppercase">{c.title}</h4>
                          <p className="text-xs md:text-sm leading-relaxed text-[var(--ink)]/80">{c.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* WE TAKE CARE OF: GRID CARDS */}
                  <div className="space-y-4 pt-4 border-t border-[var(--ink)]/20">
                    <h3 className="text-xl font-bold uppercase">Alcance a Medida:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {careBullets.map((d, i) => (
                        <div
                          key={i}
                          className="p-4 border border-[var(--ink)] bg-[var(--paper)] flex items-start gap-3 hover:border-[var(--coral)] transition-colors"
                        >
                          <span className="h-2 w-2 bg-[var(--coral)] shrink-0 mt-2" />
                          <span className="text-xs md:text-sm font-medium leading-relaxed">{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : isCorporate ? (
                <div className="space-y-8">
                  {/* NARRATIVE PARAGRAPHS */}
                  <div className="space-y-4 text-sm md:text-base leading-relaxed">
                    {narrativeParagraphs.map((p, i) => (
                      <p key={i} className="text-[var(--ink)]/85">
                        {p}
                      </p>
                    ))}
                  </div>

                  {/* THREE COLLECTIVES CARDS */}
                  <div className="space-y-4 pt-4 border-t border-[var(--ink)]/20">
                    <h3 className="text-xl font-bold uppercase">
                      {collectivesCmsSec?.title || "Colectivos u Organizaciones Destinatarias:"}
                    </h3>
                    <div className="grid gap-4">
                      {corporateCollectives.map((c, i) => (
                        <div
                          key={i}
                          className="p-5 border border-[var(--ink)] bg-[oklch(0.98_0.002_90)] flex flex-col justify-between gap-3"
                        >
                          <div>
                            <span className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[var(--coral)] block mb-1">
                              Colectivo 0{i + 1}
                            </span>
                            <h4 className="text-base md:text-lg font-bold uppercase">{c.title}</h4>
                            <p className="mt-1 text-xs md:text-sm leading-relaxed text-[var(--ink)]/80">{c.body}</p>
                          </div>
                          <Link
                            to="/services"
                            search={{ service: c.target }}
                            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.16em] text-[var(--coral)] hover:underline pt-1"
                          >
                            Explorar {c.title} →
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* WE TAKE CARE OF: GRID CARDS */}
                  <div className="space-y-4 pt-4 border-t border-[var(--ink)]/20">
                    <h3 className="text-xl font-bold uppercase">Servicios Corporativos:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {careBullets.map((d, i) => (
                        <div
                          key={i}
                          className="p-4 border border-[var(--ink)] bg-[var(--paper)] flex items-start gap-3 hover:border-[var(--coral)] transition-colors"
                        >
                          <span className="h-2 w-2 bg-[var(--coral)] shrink-0 mt-2" />
                          <span className="text-xs md:text-sm font-medium leading-relaxed">{d}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {careBullets.map((d, i) => (
                      <div
                        key={i}
                        className="p-4 border border-[var(--ink)] bg-[var(--paper)] flex items-start gap-3"
                      >
                        <span className="h-2 w-2 bg-[var(--coral)] shrink-0 mt-2" />
                        <span className="text-xs md:text-sm font-medium leading-relaxed">{d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* OVERVIEW VIEW: 3-COLUMN ARCHITECTURAL EDITORIAL CARDS */
          <div className="space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--coral)] font-mono">
                Servicios de Viaje de Arquitectura
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold uppercase leading-tight">
                Soluciones Especializadas de Viaje
              </h2>
              <p className="text-sm md:text-base text-[var(--ink)]/80 font-medium">
                Seleccione un servicio a continuación para explorar itinerarios a medida, convenios académicos y seminarios profesionales.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {SERVICES.map((s) => {
                const sCms = getCmsSection(cmsPage, s.id);
                const sTitle = sCms?.title || s.t;
                const sBody = sCms?.body || s.body;
                const sImg = sCms?.imageUrl || s.image;

                return (
                  <Link
                    key={s.n}
                    to="/services"
                    search={{ service: s.id }}
                    className="group border border-[var(--ink)] bg-[var(--paper)] hover:bg-[oklch(0.98_0.002_90)] flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-md"
                  >
                    <div>
                      <div className="aspect-[16/10] overflow-hidden border-b border-[var(--ink)] relative">
                        <img
                          src={sImg}
                          alt={sTitle}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 right-3 text-[10px] font-mono tracking-[0.2em] uppercase bg-[var(--paper)] border border-[var(--ink)] px-2.5 py-1 font-bold">
                          {s.tag}
                        </span>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between border-b border-[var(--ink)]/15 pb-2">
                          <span className="text-xs font-mono font-bold uppercase text-[var(--coral)]">
                            Servicio {s.n}
                          </span>
                          <span className="text-xs uppercase font-medium text-[var(--ink)]/60">
                            Artchitectours
                          </span>
                        </div>

                        <h3 className="text-xl font-bold uppercase leading-snug group-hover:text-[var(--coral)] transition-colors">
                          {sTitle}
                        </h3>

                        <p className="text-xs md:text-sm leading-relaxed text-[var(--ink)]/80">
                          {sBody}
                        </p>
                      </div>
                    </div>

                    <div className="p-6 pt-0">
                      <div className="w-full border border-[var(--ink)] bg-[var(--ink)] text-white py-3 text-center text-xs font-bold uppercase tracking-[0.16em] group-hover:bg-[var(--coral)] transition-colors flex items-center justify-center gap-2">
                        <span>Explorar Servicio</span>
                        <span>→</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* END-TO-END WHAT WE HANDLE SECTION */}
      <section className="border-t border-b border-[var(--ink)] bg-[oklch(0.98_0.002_90)] px-6 md:px-10 lg:px-12 py-12 md:py-16">
        <div className="w-full space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-[var(--coral)]">
              {whatWeHandleCms?.subtitle || "Gestión Logística Integral"}
            </span>
            <h2 className="text-2xl md:text-4xl font-extrabold uppercase leading-tight">
              {whatWeHandleCms?.title || "Nos Encargamos de Todo la Logística"}
            </h2>
            <p className="text-xs md:text-sm text-[var(--ink)]/75">
              Gestionamos cada detalle de su viaje para que usted pueda concentrarse exclusivamente en la experiencia arquitectónica.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {whatWeHandleCards.map((c, i) => {
              const IconComp = (HANDLE_ICONS[i % HANDLE_ICONS.length] || Compass) as LucideIcon;
              return (
                <div
                  key={i}
                  className="group p-6 border border-[var(--ink)] bg-[var(--paper)] space-y-4 shadow-sm hover:border-[var(--coral)] hover:shadow-md transition-all duration-200"
                >
                  <div className="w-12 h-12 border border-[var(--ink)] bg-[var(--paleblue)] flex items-center justify-center text-[var(--coral)] group-hover:bg-[var(--coral)] group-hover:text-[var(--paper)] transition-colors">
                    <IconComp className="w-6 h-6 stroke-[1.75]" />
                  </div>
                  <h4 className="text-base font-bold uppercase tracking-tight leading-snug">{c.title}</h4>
                  <p className="text-xs leading-relaxed text-[var(--ink)]/80">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
