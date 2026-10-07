import { createFileRoute, Link } from "@tanstack/react-router";
import { PageFrame } from "@/components/site/PageFrame";
import { ShieldCheck, FileText, Lock, Scale, Building2, Globe, Mail, Phone, MapPin, Cookie, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/legal-note")({
  head: () => ({
    meta: [
      { title: "Aviso Legal — Artchitectours" },
      {
        name: "description",
        content: "Aviso legal, condiciones generales de uso, propiedad intelectual y protección de datos para Artchitectours Travel.",
      },
      { property: "og:title", content: "Aviso Legal — Artchitectours" },
      { property: "og:description", content: "Aviso legal y condiciones de uso de Artchitectours." },
    ],
  }),
  component: LegalNotePage,
});

const MARQUEE = "AVISO LEGAL · MENTIONS LÉGALES · LEGAL NOTE · AVISO LEGAL · MENTIONS LÉGALES";

function LegalNotePage() {
  return (
    <PageFrame marquee="paper" marqueeMessage={MARQUEE}>
      {/* Header Banner */}
      <section className="bg-[var(--ink)] text-[var(--paper)] px-6 md:px-12 py-12 md:py-16 border-b border-[var(--ink)]">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-2 text-xs md:text-sm font-bold uppercase tracking-widest text-[#f05d3b]">
            <ShieldCheck className="w-4 h-4" />
            <span>Información Oficial y Términos Legales</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight">
            Aviso Legal
          </h1>
          <p className="text-sm md:text-lg text-neutral-300 max-w-3xl leading-relaxed">
            En cumplimiento de la legislación sobre servicios de la sociedad de la información y de comercio electrónico, el presente documento regula las condiciones legales, privacidad y propiedad intelectual aplicables a los servicios de Artchitectours.
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="px-6 md:px-12 py-12 md:py-16 bg-[var(--paper)] text-[var(--ink)]">
        <div className="max-w-5xl mx-auto space-y-12">

          {/* Section 1: Entity Identification */}
          <div className="p-6 md:p-8 rounded-xl border-2 border-[var(--ink)] bg-neutral-50 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-neutral-300 pb-4">
              <Building2 className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                1. Información General y Titularidad
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              El sitio web y la plataforma de reservas están gestionados por <strong>Artchitectours Educational & Cultural Travel S.L.</strong>, agencia de viajes registrada oficialmente especializada en viajes de arquitectura, urbanismo y circuitos culturales en todo el mundo.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-sm md:text-base">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-neutral-200">
                <ShieldCheck className="w-5 h-5 text-[#f05d3b] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Licencia Oficial</span>
                  <span className="text-neutral-600">Título-Licencia de Agencia GC-002148</span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-neutral-200">
                <MapPin className="w-5 h-5 text-[#f05d3b] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Sede Central</span>
                  <span className="text-neutral-600">Calle Aribau 240, 7º 2ª, 08006 Barcelona, España</span>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-neutral-200">
                <Mail className="w-5 h-5 text-[#f05d3b] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Correo de Contacto</span>
                  <a href="mailto:info@artchitectours.com" className="text-[#f05d3b] hover:underline font-medium">
                    info@artchitectours.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-white border border-neutral-200">
                <Phone className="w-5 h-5 text-[#f05d3b] flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-black">Teléfono de Atención</span>
                  <a href="tel:+34934141572" className="text-[#f05d3b] hover:underline font-medium">
                    +34 934 141 572
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Conditions of Use */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] pb-3">
              <FileText className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                2. Condiciones Generales de Uso
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              El acceso y navegación por este portal atribuyen la condición de Usuario, e implican la aceptación plena y sin reservas de todas las disposiciones incluidas en este Aviso Legal desde el momento del acceso.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              El Usuario se compromete a hacer un uso adecuado de los contenidos y servicios de conformidad con la ley, la buena fe, el orden público y los usos del tráfico. Queda prohibido el uso de la web con fines ilícitos o lesivos para Artchitectours o cualquier tercero.
            </p>
          </div>

          {/* Section 3: Intellectual Property */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] pb-3">
              <Globe className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                3. Propiedad Intelectual e Industrial
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              Todos los contenidos de la página web — incluyendo textos, fotografías de arquitectura, logotipos, marcas, iconos, código fuente, itinerarios y diseño gráfico — son propiedad exclusiva de <strong>Artchitectours</strong> o cuentan con la correspondiente autorización de uso, estando protegidos por la normativa de propiedad intelectual e industrial.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              Queda expresamente prohibida la reproducción, distribución, comunicación pública o transformación total o parcial de los contenidos sin la autorización previa y por escrito de Artchitectours.
            </p>
          </div>

          {/* Section 4: User Responsibility */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] pb-3">
              <AlertCircle className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                4. Responsabilidad y Conducta del Usuario
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              El Usuario se obliga a no realizar ninguna conducta que pudiera dañar la imagen, los intereses o los derechos de Artchitectours. Entre las conductas prohibidas se incluyen:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm md:text-base text-neutral-700 pl-2">
              <li>Uso de herramientas automatizadas de extracción masiva de datos (web scraping) sin autorización previa.</li>
              <li>Introducción de virus, programas maliciosos o scripts destructivos en los sistemas de la plataforma.</li>
              <li>Intentos de acceso no autorizado a los servidores, bases de datos o cuentas de usuario.</li>
            </ul>
          </div>

          {/* Section 5: Limitation of Liability */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] pb-3">
              <Scale className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                5. Exención y Limitación de Responsabilidad
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              Artchitectours adopta las medidas tecnológicas de seguridad necesarias para garantizar el correcto funcionamiento del portal. No obstante, no se hace responsable de las interrupciones del servicio, fallos de red o errores técnicos imputables a proveedores externos o causas de fuerza mayor.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              Los enlaces o hipervínculos a páginas web de terceros se facilitan únicamente con fines informativos. Artchitectours no asume ninguna responsabilidad sobre los contenidos o políticas de privacidad de dichas webs externas.
            </p>
          </div>

          {/* Section 6: Data Protection & Privacy */}
          <div className="p-6 md:p-8 rounded-xl border-2 border-[var(--ink)] bg-neutral-900 text-white space-y-4">
            <div className="flex items-center gap-3 border-b border-neutral-700 pb-3">
              <Lock className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white">
                6. Protección de Datos y Privacidad (RGPD / LOPD-GDD)
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-200">
              De conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPD-GDD), los datos personales facilitados a través de formularios de contacto o reservas son tratados con estricta confidencialidad por Artchitectours.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-neutral-200">
              El Usuario puede ejercer en cualquier momento sus derechos de acceso, rectificación, supresión, limitación, portabilidad y oposición mediante escrito dirigido a <a href="mailto:info@artchitectours.com" className="text-[#f05d3b] underline font-bold">info@artchitectours.com</a> acreditando su identidad.
            </p>
          </div>

          {/* Section 7: Cookies & Jurisdiction */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 border-b-2 border-[var(--ink)] pb-3">
              <Cookie className="w-6 h-6 text-[#f05d3b]" />
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">
                7. Política de Cookies y Jurisdicción Aplicable
              </h2>
            </div>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              Este sitio web utiliza cookies técnicas y analíticas para mejorar la navegación del usuario y obtener datos estadísticos de uso. El usuario puede configurar o deshabilitar la recopilación de cookies desde su navegador.
            </p>
            <p className="text-sm md:text-base leading-relaxed text-neutral-700">
              El presente Aviso Legal se rige en todos sus extremos por la legislación española. Para la resolución de cualquier conflicto derivado del acceso o uso de la web, las partes se someten expresamente a los Juzgados y Tribunales de <strong>Barcelona, España</strong>.
            </p>
          </div>

          {/* Back Action */}
          <div className="pt-6 border-t border-neutral-300 flex justify-between items-center">
            <Link
              to="/"
              className="px-6 py-3 rounded-lg bg-[var(--ink)] text-[var(--paper)] font-bold uppercase tracking-wider text-sm hover:bg-[#f05d3b] transition-colors"
            >
              Volver al Inicio
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-lg border-2 border-[var(--ink)] font-bold uppercase tracking-wider text-sm hover:bg-neutral-100 transition-colors"
            >
              Contacto y Consultas
            </Link>
          </div>

        </div>
      </section>
    </PageFrame>
  );
}
