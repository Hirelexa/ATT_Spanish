import { useEffect, useState } from "react";
import { fetchCmsPage, getCmsSection } from "@/lib/api";

const DEFAULT_MSG =
  "VIAJES DE ARQUITECTURA · COMISARIADOS POR ARQUITECTOS · ENFOQUE EN ARQUITECTURA, URBANISMO Y DISEÑO · VIAJA : VIVE LA ARQUITECTURA · AGENCIA DE VIAJES EXPERTA EN VIAJES DE ARQUITECTURA";

export function HeaderMarquee({
  variant = "paper",
  message,
  animation,
  linkUrl,
  lang,
}: {
  variant?: "paper" | "coral";
  message?: string;
  animation?: string;
  linkUrl?: string;
  lang?: string;
}) {
  const isCoral = variant === "coral";
  const [cmsSection, setCmsSection] = useState<{
    title?: string | null;
    subtitle?: string | null;
    imageUrl?: string | null;
  } | null>(null);

  useEffect(() => {
    if (message !== undefined) return;
    fetchCmsPage("global-header", lang || "ESP")
      .then((page) => {
        const sec = getCmsSection(page, "marquee");
        if (sec) {
          setCmsSection({
            title: sec.title,
            subtitle: sec.subtitle,
            imageUrl: sec.imageUrl,
          });
        }
      })
      .catch(() => {});
  }, [message, lang]);

  const effectiveAnimation = animation || cmsSection?.subtitle || "animated";
  const effectiveLink = linkUrl || cmsSection?.imageUrl || "";

  if (message === "" || effectiveAnimation === "disabled") {
    return null;
  }

  const rawMessage = message !== undefined ? message : (cmsSection?.title ?? DEFAULT_MSG);
  if (!rawMessage || rawMessage.trim() === "" || rawMessage === "disabled") {
    return null;
  }

  const isPaused = effectiveAnimation === "paused";
  const inner = (
    <div
      className={
        "marquee-viewport relative overflow-hidden border-b border-[var(--ink)] h-[48px] md:h-[56px] flex items-center " +
        (isCoral ? "bg-[var(--coral)] text-[var(--paper)]" : "bg-[var(--paper)] text-[var(--ink)]") +
        (effectiveLink ? " cursor-pointer hover:opacity-95" : "")
      }
    >
      <div
        className="marquee-track pl-3 md:pl-4 uppercase font-extrabold text-[15px] md:text-[21px] leading-none tracking-[-0.02em]"
        style={isPaused ? { animation: "none", animationPlayState: "paused" } : undefined}
      >
        <span>{rawMessage} ·&nbsp;</span>
        <span aria-hidden>{rawMessage} ·&nbsp;</span>
      </div>
    </div>
  );

  if (effectiveLink) {
    return (
      <a href={effectiveLink} className="block no-underline">
        {inner}
      </a>
    );
  }
  return inner;
}
