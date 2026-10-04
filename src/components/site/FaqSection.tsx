export type FaqCopy = {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  faqs?: Array<{ question: string; answer: string }>;
};

const DEFAULT_FAQS = [
  {
    question: "¿Qué es Artchitectours?",
    answer:
      "Artchitectours es una agencia de viajes especializada en viajes de arquitectura. Cada itinerario está diseñado por arquitectos con un enfoque en arquitectura, urbanismo y diseño.",
  },
  {
    question: "¿Cómo se organizan los viajes?",
    answer:
      "Los viajes son diseñados y guiados por arquitectos expertos que seleccionan edificios, estudios y rutas urbanas de verdadero valor arquitectónico.",
  },
  {
    question: "¿Puedo unirme a un viaje en grupo o reservar un itinerario a medida?",
    answer:
      "Ambas opciones están disponibles. Puedes inscribirte en salidas programadas o contactar con Artchitectours para planificar un viaje a medida para tu grupo.",
  },
  {
    question: "¿Qué destinos cubre Artchitectours?",
    answer:
      "Artchitectours organiza viajes de arquitectura en Europa, América y Asia, incluyendo destinos como Brasil, Japón, España y Estados Unidos.",
  },
  {
    question: "¿Cómo reservo un viaje?",
    answer:
      "Abre la página de Viajes, elige una salida programada y sigue el proceso de reserva. Para solicitudes personalizadas, utiliza la página de Contacto.",
  },
];

function FaqColumn({ items }: { items: Array<{ question: string; answer: string }> }) {
  return (
    <div className="divide-y divide-[var(--ink)] border-t border-[var(--ink)]">
      {items.map((f, idx) => (
        <details key={idx} className="group py-4">
          <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-sm md:text-base font-bold uppercase tracking-[0.05em]">
            {f.question}
            <span
              aria-hidden
              className="shrink-0 transition-transform duration-200 group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-3 text-sm md:text-base leading-relaxed text-[var(--ink)]/85 font-medium">
            {f.answer}
          </p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ copy }: { copy?: FaqCopy }) {
  const eyebrow = copy?.eyebrow || "Preguntas Frecuentes";
  const heading = copy?.heading || "Preguntas Frecuentes";
  const intro = copy?.intro;
  const items = copy?.faqs && copy.faqs.length > 0 ? copy.faqs : DEFAULT_FAQS;

  const mid = Math.ceil(items.length / 2);
  const leftFaqs = items.slice(0, mid);
  const rightFaqs = items.slice(mid);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <section className="border-b border-[var(--ink)] px-6 md:px-10 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {eyebrow && (
        <div className="text-xs md:text-sm font-bold tracking-[0.14em] uppercase text-[var(--ink)]/80 mb-3">
          {eyebrow}
        </div>
      )}
      <h2 className="text-2xl md:text-4xl font-bold uppercase leading-[0.95] mb-4">
        {heading}
      </h2>
      {intro && (
        <p className="text-sm md:text-base text-[var(--ink)]/80 font-medium mb-6 max-w-3xl leading-relaxed">
          {intro}
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-20 gap-y-0">
        <FaqColumn items={leftFaqs} />
        <FaqColumn items={rightFaqs} />
      </div>
    </section>
  );
}
