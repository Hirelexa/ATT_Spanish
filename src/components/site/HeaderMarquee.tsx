import { useEffect, useState } from "react";
import { fetchCmsPage, getCmsSection } from "@/lib/api";

const DEFAULT_MSG =
  "VIAJES DE ARQUITECTURA · COMISARIADOS POR ARQUITECTOS · ENFOQUE EN ARQUITECTURA, URBANISMO Y DISEÑO · VIAJA : VIVE LA ARQUITECTURA · AGENCIA DE VIAJES EXPERTA EN VIAJES DE ARQUITECTURA";

export function HeaderMarquee({
  variant = "paper",
  message,
  lang,
}: {
  variant?: "paper" | "coral";
  message?: string;
  lang?: string;
}) {
  const isCoral = variant === "coral";
  // Shared across every page via PageFrame — fetched once from the CMS
  // "global-header" page. An explicit `message` prop (page-specific override)
  // always wins over the CMS/default value.
  const [cmsMessage, setCmsMessage] = useState<string | null>(null);
  useEffect(() => {
    if (message) return;
    let cancelled = false;
    // Guard against an earlier (e.g. stale-default-language) fetch resolving
    // after a later one and clobbering the correct text — always apply only
    // the response matching the `lang` this effect run was fired for.
    fetchCmsPage("global-header", lang)
      .then((page) => {
        if (cancelled) return;
        setCmsMessage(getCmsSection(page, "marquee")?.title || null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [message, lang]);
  const resolvedMessage = message || cmsMessage || DEFAULT_MSG;
  return (
    <div
      className={
        "marquee-viewport relative overflow-hidden border-b border-[var(--ink)] h-[48px] md:h-[56px] flex items-center " +
        (isCoral ? "bg-[var(--coral)] text-[var(--paper)]" : "bg-[var(--paper)] text-[var(--ink)]")
      }
    >
      <div className="marquee-track pl-3 md:pl-4 uppercase font-extrabold text-[15px] md:text-[21px] leading-none tracking-[-0.02em]">
        <span>{resolvedMessage} ·&nbsp;</span>
        <span aria-hidden>{resolvedMessage} ·&nbsp;</span>
      </div>
    </div>
  );
}
