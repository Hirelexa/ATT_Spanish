import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Sparkles, Building2, Users, Compass, Award } from "lucide-react";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchCmsPage, getCmsSection } from "@/lib/api";

export const Route = createFileRoute("/club")({
  loader: async () => {
    const cmsPage = await fetchCmsPage("club").catch(() => null);
    return { cmsPage };
  },
  head: () => ({
    meta: [
      { title: "CLUB Viajes de Arquitectura — Artchitectours" },
      { name: "description", content: "Un colectivo privado exclusivo para arquitectos, entusiastas del diseño y viajeros culturales apasionados." },
      { property: "og:title", content: "CLUB Viajes de Arquitectura — Artchitectours" },
      { property: "og:description", content: "Viajes privados comisariados, encuentros con arquitectos y privilegios a medida." },
    ],
  }),
  component: ClubPage,
});

function ClubPage() {
  const { cmsPage } = Route.useLoaderData();
  const hero = getCmsSection(cmsPage, "hero");
  const privilegesSec = getCmsSection(cmsPage, "privileges");
  const ctaSec = getCmsSection(cmsPage, "membership_cta");

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    profession: "architect",
    city: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    setFormSubmitted(true);
  };

  const heroTitle = hero?.title || "CLUB Viajes de Arquitectura";
  const heroSubtitle =
    hero?.subtitle ||
    "Un colectivo privado exclusivo que conecta a arquitectos, urbanistas y viajeros culturales exigentes con acceso a obras maestras privadas de todo el mundo.";
  const heroImage =
    hero?.imageUrl ||
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80";

  const privileges = [
    {
      icon: Building2,
      title: "Acceso Privado Comisariado",
      desc: "Acceda más allá de las fachadas públicas a residencias modernistas privadas, archivos maestros y estudios de arquitectura en activo habitualmente cerrados al público.",
    },
    {
      icon: Users,
      title: "Encuentros con Arquitectos",
      desc: "Cenas íntimas, ponencias magistrales y vernissages privados organizados por destacados arquitectos, historiadores y urbanistas.",
    },
    {
      icon: Compass,
      title: "Reserva Prioritaria y Asesoría a Medida",
      desc: "Acceso garantizado y trato preferente en salidas estrictamente limitadas (máx. 12-16 personas), además de asesoría personalizada para sus viajes privados.",
    },
    {
      icon: Award,
      title: "Bienales y Acreditación VIP",
      desc: "Acceso exclusivo para miembros y visitas guiadas durante las jornadas de inauguración de la Bienal de Venecia, Salone del Mobile de Milán y Bienal de Chicago.",
    },
  ];

  return (
    <PageFrame>
      {/* Hero Section */}
      <section className="relative border-b border-[var(--ink)] bg-neutral-900 text-white overflow-hidden min-h-[520px] md:min-h-[620px] flex items-center">
        <img
          src={heroImage}
          alt={heroTitle}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />

        <div className="relative max-w-5xl mx-auto px-6 md:px-12 py-20 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f05d3b]/20 border border-[#f05d3b]/40 text-[#f05d3b] text-xs font-mono uppercase tracking-[0.22em] font-extrabold mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Colectivo Exclusivo de Miembros</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white">
            {heroTitle}
          </h1>

          <p className="mt-6 text-base sm:text-lg md:text-xl text-neutral-200 max-w-3xl leading-relaxed">
            {heroSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#join"
              className="px-8 py-3.5 bg-[#f05d3b] hover:bg-[#d94a28] text-white font-extrabold uppercase text-xs md:text-sm tracking-wider rounded-sm transition-colors shadow-lg"
            >
              Solicitar Membresía
            </a>
            <a
              href="#privileges"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-extrabold uppercase text-xs md:text-sm tracking-wider rounded-sm backdrop-blur-sm border border-white/20 transition-colors"
            >
              Beneficios de Miembros
            </a>
          </div>
        </div>
      </section>

      {/* Privileges Section */}
      <section id="privileges" className="border-b border-[var(--ink)] bg-[var(--paper)] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-[0.24em] font-extrabold text-[#f05d3b]">
              {privilegesSec?.subtitle || "Privilegios y Beneficios"}
            </span>
            <h2 className="mt-2 text-3xl md:text-5xl font-extrabold uppercase tracking-tight text-[var(--ink)]">
              {privilegesSec?.title || "Por Qué Unirse al Club"}
            </h2>
            <p className="mt-4 text-sm md:text-base text-[var(--ink)]/80 leading-relaxed">
              Diseñado para arquitectos, diseñadores, coleccionistas y viajeros que entienden las ciudades no como destinos turísticos, sino como obras maestras del ingenio humano.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {privileges.map((p, idx) => {
              const Icon = p.icon;
              return (
                <div
                  key={idx}
                  className="bg-white border border-[var(--ink)] p-8 flex flex-col justify-between rounded-sm shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="w-12 h-12 rounded-sm bg-[#f05d3b]/10 border border-[#f05d3b]/30 flex items-center justify-center text-[#f05d3b] mb-6">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#f05d3b] font-bold mb-2">
                      0{idx + 1}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight text-[var(--ink)] mb-3">
                      {p.title}
                    </h3>
                    <p className="text-xs md:text-sm text-[var(--ink)]/75 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Membership Application Section */}
      <section id="join" className="border-b border-[var(--ink)] bg-[#f6f4ee] py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="bg-white border border-[var(--ink)] p-8 md:p-12 shadow-sm rounded-sm">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-mono uppercase tracking-[0.24em] font-extrabold text-[#f05d3b]">
                {ctaSec?.subtitle || "Membresía por Solicitud"}
              </span>
              <h2 className="mt-2 text-2xl md:text-4xl font-extrabold uppercase tracking-tight text-[var(--ink)]">
                {ctaSec?.title || "Solicitar Admisión al Club"}
              </h2>
              <p className="mt-3 text-xs md:text-sm text-[var(--ink)]/75 leading-relaxed">
                La membresía en el CLUB Viajes de Arquitectura se cuida con esmero para asegurar grupos reducidos y una afinidad genuina entre participantes. Las solicitudes se revisan en un plazo de 48 horas.
              </p>
            </div>

            {formSubmitted ? (
              <div className="text-center py-12 px-4 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
                <h3 className="text-2xl font-bold uppercase text-[var(--ink)]">
                  Solicitud Recibida
                </h3>
                <p className="text-sm text-[var(--ink)]/80 max-w-md mx-auto">
                  Muchas gracias, <strong>{formData.name}</strong>. Nuestro comité de admisiones revisará sus datos y se pondrá en contacto con usted en <strong>{formData.email}</strong> con su invitación personal.
                </p>
                <button
                  type="button"
                  onClick={() => setFormSubmitted(false)}
                  className="mt-4 px-6 py-2.5 border border-[var(--ink)] text-xs uppercase font-extrabold tracking-wider hover:bg-neutral-100 transition-colors"
                >
                  Enviar Otra Consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[var(--ink)] mb-2">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="ej. Antonio Gaudí"
                      className="w-full bg-[#faf9f6] border border-[var(--ink)] px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f05d3b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[var(--ink)] mb-2">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="ej. arquitecto@example.com"
                      className="w-full bg-[#faf9f6] border border-[var(--ink)] px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f05d3b]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[var(--ink)] mb-2">
                      Profesión / Afiliación
                    </label>
                    <select
                      value={formData.profession}
                      onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                      className="w-full bg-[#faf9f6] border border-[var(--ink)] px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f05d3b]"
                    >
                      <option value="architect">Arquitecto Colegiado</option>
                      <option value="interior_designer">Diseñador de Interiores / Paisajista</option>
                      <option value="professor_academic">Docente / Historiador de Arquitectura</option>
                      <option value="student">Estudiante de Arquitectura</option>
                      <option value="aficionado">Aficionado / Coleccionista</option>
                      <option value="other">Otro Profesional Creativo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[var(--ink)] mb-2">
                      Ciudad y País de Residencia
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="ej. Madrid, España"
                      className="w-full bg-[#faf9f6] border border-[var(--ink)] px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f05d3b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono font-extrabold uppercase tracking-wider text-[var(--ink)] mb-2">
                    Destinos o Arquitectos de Interés (Opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Cuéntenos sobre los destinos, épocas arquitectónicas o maestros que más le interesa descubrir..."
                    className="w-full bg-[#faf9f6] border border-[var(--ink)] px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#f05d3b]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 bg-[var(--ink)] hover:bg-[#f05d3b] text-white text-xs md:text-sm font-extrabold uppercase tracking-wider rounded-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>Enviar Solicitud de Membresía</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
