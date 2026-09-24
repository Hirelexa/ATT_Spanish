import { CTAButton } from "./CTAButton";

export type BuildYourTripCopy = {
  heading?: string;
  subtitle?: string;
  intro?: string;
  steps?: { title: string; body: string }[];
  cta?: string;
};

const DEFAULT_STEPS = [
  { title: "Elige tu ruta", body: "Parte de uno de nuestros itinerarios de arquitectura y elige tus fechas de viaje." },
  { title: "Selecciona tus hoteles", body: "Elige la categoría de hotel y las habitaciones que mejor se adapten a ti y a tu grupo." },
  { title: "Añade extras", body: "Personaliza el viaje con extras opcionales e indica el número de viajeros." },
  { title: "Reserva en línea", body: "Confirma tu viaje personalizado en línea con un depósito." },
];

const DEFAULT_HEADING = "Crea Tu Viaje";
const DEFAULT_SUBTITLE = "Tus fechas, tus hoteles, tu ruta de arquitectura";
const DEFAULT_INTRO = "¿No encuentras una salida programada que te encaje? Parte de una de nuestras rutas y adáptala.";
const DEFAULT_CTA = "Crea Tu Viaje";

// Text comes from the admin CMS (home page → "build_your_trip"); the defaults
// above keep the block intact if the CMS is unreachable or the section is empty.
export function BuildYourTripSection({ copy = {} }: { copy?: BuildYourTripCopy }) {
  const steps = copy.steps && copy.steps.length > 0 ? copy.steps : DEFAULT_STEPS;
  return (
    <section aria-labelledby="build-your-trip-heading" className="border-b border-[var(--ink)]">
      <div className="px-6 md:px-10 py-10 border-b border-[var(--ink)] text-center">
        <h2
          id="build-your-trip-heading"
          className="text-3xl md:text-5xl font-bold uppercase leading-[0.95]"
        >
          {copy.heading || DEFAULT_HEADING}
        </h2>
        <p className="mt-3 text-sm md:text-base uppercase tracking-[0.12em]">
          {copy.subtitle || DEFAULT_SUBTITLE}
        </p>
        <p className="mt-2 mx-auto max-w-2xl text-[11px] tracking-[0.22em] uppercase leading-relaxed">
          {copy.intro || DEFAULT_INTRO}
        </p>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--ink)] border-b border-[var(--ink)]">
        {steps.map((step, i) => (
          <li key={i} className="bg-[var(--paper)] px-6 py-6 md:py-8">
            <span className="inline-flex h-8 w-8 items-center justify-center bg-[var(--ink)] text-[var(--paper)] font-mono text-xs font-bold tracking-[0.1em]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-4 text-sm md:text-base font-bold uppercase tracking-[0.12em]">
              {step.title}
            </h3>
            <p className="mt-2 text-xs md:text-sm leading-relaxed text-[var(--ink)]/70">
              {step.body}
            </p>
          </li>
        ))}
      </ol>

      <div className="px-6 md:px-10 py-8 md:py-10 flex justify-center">
        <CTAButton to="/make-your-own-trip">{copy.cta || DEFAULT_CTA}</CTAButton>
      </div>
    </section>
  );
}
