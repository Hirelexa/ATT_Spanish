import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageFrame } from "@/components/site/PageFrame";
import { fetchCmsPage, getCmsSection, type CmsPage } from "@/lib/api";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/pages/$slug")({
  head: () => ({
    meta: [
      { title: "Artchitectours — Viajes Arquitectónicos y Rutas Guiadas" },
    ],
  }),
  component: DynamicCmsPage,
});

function DynamicCmsPage() {
  const { slug } = Route.useParams();
  const [lang, setLang] = useState("ESP");
  const [page, setPage] = useState<CmsPage | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const match = document.cookie.match(/trips_lang=([^;]+)/);
    if (match) setLang(match[1]);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchCmsPage(slug, lang)
      .then((data) => {
        setPage(data ?? null);
      })
      .catch(() => {
        setPage(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug, lang]);

  if (loading) {
    return (
      <PageFrame marquee="paper">
        <div className="flex-1 flex items-center justify-center min-h-[50vh] p-8">
          <div className="text-center space-y-4">
            <div className="inline-block w-8 h-8 border-4 border-[var(--ink)] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-bold uppercase tracking-widest text-neutral-500">Cargando contenido de la página…</p>
          </div>
        </div>
      </PageFrame>
    );
  }

  if (!page) {
    return (
      <PageFrame marquee="paper">
        <div className="flex-1 flex items-center justify-center min-h-[60vh] p-8">
          <div className="max-w-md w-full text-center space-y-6 border-2 border-[var(--ink)] bg-[var(--paper)] p-8 shadow-[4px_4px_0_0_var(--ink)]">
            <h1 className="text-4xl font-black uppercase tracking-tight">404</h1>
            <p className="text-lg font-bold">Página No Encontrada</p>
            <p className="text-sm text-neutral-600">
              La página <code className="bg-neutral-200 px-1 py-0.5 rounded font-mono">/pages/{slug}</code> no existe o aún se está publicando.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--coral)] text-[var(--paper)] font-extrabold uppercase text-sm border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] hover:-translate-y-0.5 transition-transform"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al Inicio
              </Link>
            </div>
          </div>
        </div>
      </PageFrame>
    );
  }

  const heroSec = getCmsSection(page, "hero");
  const mainSec = getCmsSection(page, "main_content");
  const gallerySec = getCmsSection(page, "gallery");
  const ctaSec = getCmsSection(page, "cta");

  const otherSections = page.sections.filter(
    (s) => !["hero", "main_content", "gallery", "cta"].includes(s.sectionKey)
  );

  return (
    <PageFrame marquee="paper" marqueeMessage={heroSec?.subtitle || page.title || undefined}>
      {/* Hero Banner */}
      <section className="bg-[var(--ink)] text-[var(--paper)] px-6 md:px-12 py-12 md:py-16 border-b border-[var(--ink)]">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="text-xs md:text-sm font-bold uppercase tracking-widest text-[#f05d3b]">
            Artchitectours · Páginas Especiales
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-tight">
            {heroSec?.title || page.title || slug}
          </h1>
          {heroSec?.subtitle && (
            <p className="text-sm md:text-lg text-neutral-300 max-w-3xl leading-relaxed whitespace-pre-line">
              {heroSec.subtitle}
            </p>
          )}
        </div>
      </section>

      {/* Hero Media (if provided) */}
      {heroSec?.imageUrl && (
        <section className="border-b border-[var(--ink)] bg-neutral-100">
          <div className="max-w-5xl mx-auto p-4 md:p-8">
            <img
              src={heroSec.imageUrl}
              alt={heroSec.title || page.title || "Hero banner"}
              className="w-full max-h-[500px] object-cover border-2 border-[var(--ink)] shadow-[4px_4px_0_0_var(--ink)]"
            />
          </div>
        </section>
      )}

      {/* Main Content Area */}
      {mainSec && (mainSec.title || mainSec.body) && (
        <section className="px-6 md:px-12 py-12 md:py-16 bg-[var(--paper)] text-[var(--ink)] border-b border-[var(--ink)]">
          <div className="max-w-4xl mx-auto space-y-8">
            {mainSec.subtitle && (
              <span className="inline-block px-3 py-1 text-xs font-black uppercase tracking-wider bg-[var(--paleblue)] border border-[var(--ink)]">
                {mainSec.subtitle}
              </span>
            )}
            {mainSec.title && (
              <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight">
                {mainSec.title}
              </h2>
            )}
            {mainSec.imageUrl && (
              <div className="my-6">
                <img
                  src={mainSec.imageUrl}
                  alt={mainSec.title || "Content visual"}
                  className="w-full max-h-[420px] object-cover border border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)]"
                />
              </div>
            )}
            {mainSec.body && (
              <div className="prose prose-neutral max-w-none text-base md:text-lg leading-relaxed whitespace-pre-line text-neutral-800">
                {mainSec.body}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Highlights / Gallery Cards */}
      {gallerySec && gallerySec.items && gallerySec.items.length > 0 && (
        <section className="px-6 md:px-12 py-12 md:py-16 bg-neutral-50 text-[var(--ink)] border-b border-[var(--ink)]">
          <div className="max-w-5xl mx-auto space-y-8">
            {gallerySec.title && (
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">
                {gallerySec.title}
              </h2>
            )}
            {gallerySec.subtitle && (
              <p className="text-sm md:text-base text-neutral-600">
                {gallerySec.subtitle}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gallerySec.items.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col bg-[var(--paper)] border-2 border-[var(--ink)] shadow-[3px_3px_0_0_var(--ink)] p-6 space-y-4"
                >
                  {card.imageUrl && (
                    <img
                      src={card.imageUrl}
                      alt={card.title || "Highlight"}
                      className="w-full h-44 object-cover border border-[var(--ink)] mb-2"
                    />
                  )}
                  {card.subtitle && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#f05d3b]">
                      {card.subtitle}
                    </span>
                  )}
                  {card.title && (
                    <h3 className="text-xl font-black uppercase tracking-tight">
                      {card.title}
                    </h3>
                  )}
                  {card.body && (
                    <p className="text-sm text-neutral-600 leading-relaxed flex-1">
                      {card.body}
                    </p>
                  )}
                  {card.linkUrl && (
                    <div className="pt-2">
                      <Link
                        to={card.linkUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[var(--ink)] hover:text-[#f05d3b] transition-colors"
                      >
                        Explorar <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Additional Custom Sections */}
      {otherSections.map((sec) => (
        <section key={sec.sectionKey} className="px-6 md:px-12 py-10 bg-[var(--paper)] border-b border-[var(--ink)]">
          <div className="max-w-4xl mx-auto space-y-4">
            {sec.title && (
              <h2 className="text-xl md:text-3xl font-black uppercase tracking-tight">
                {sec.title}
              </h2>
            )}
            {sec.subtitle && (
              <p className="text-sm font-semibold text-neutral-600">{sec.subtitle}</p>
            )}
            {sec.body && (
              <p className="text-base text-neutral-700 leading-relaxed whitespace-pre-line">{sec.body}</p>
            )}
          </div>
        </section>
      ))}

      {/* Call to Action Section */}
      {ctaSec && (ctaSec.title || ctaSec.body) && (
        <section className="px-6 md:px-12 py-16 bg-[var(--ink)] text-[var(--paper)]">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {ctaSec.title && (
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">
                {ctaSec.title}
              </h2>
            )}
            {ctaSec.subtitle && (
              <p className="text-sm md:text-base text-neutral-300">
                {ctaSec.subtitle}
              </p>
            )}
            {ctaSec.body && (
              <div className="pt-4">
                <Link
                  to={ctaSec.imageUrl || "/contact"}
                  className="inline-flex items-center gap-2 px-8 py-4 bg-[var(--coral)] text-[var(--paper)] font-black uppercase text-sm md:text-base border border-[var(--ink)] shadow-[3px_3px_0_0_var(--paper)] hover:-translate-y-0.5 transition-transform"
                >
                  {ctaSec.body}
                  <ArrowUpRight className="w-5 h-5" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </PageFrame>
  );
}
