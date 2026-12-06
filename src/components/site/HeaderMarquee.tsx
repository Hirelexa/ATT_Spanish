import { useEffect, useState, type ReactNode } from "react";
import { fetchCmsPage, getCmsSection } from "@/lib/api";
import { t } from "@/lib/i18n";


export function HeaderMarquee({
  variant = "paper",
  message,
  animation,
  linkUrl,
  lang,
  trailing,
}: {
  variant?: "paper" | "coral";
  message?: string;
  animation?: string;
  linkUrl?: string;
  lang?: string;
  /**
   * Desktop control pinned to the right end of the bar (the language switcher,
   * client 25/11 #2.17). Rendered outside the marquee link so links never nest;
   * kept (in a slim desktop-only bar) when the marquee itself is switched off.
   */
  trailing?: ReactNode;
}) {
  const isCoral = variant === "coral";
  const [cmsSection, setCmsSection] = useState<{
    title?: string | null;
    subtitle?: string | null;
    imageUrl?: string | null;
  } | null>(null);

  useEffect(() => {
    if (message !== undefined) return;
    fetchCmsPage("global-header", lang || "ENG")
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

  const hiddenBar = trailing ? (
    <div className="hidden md:block relative h-[56px]">{trailing}</div>
  ) : null;

  if (message === "" || effectiveAnimation === "disabled") {
    return hiddenBar;
  }

  const rawMessage = message !== undefined ? message : (cmsSection?.title ?? t("marquee.header"));
  if (!rawMessage || rawMessage.trim() === "" || rawMessage === "disabled") {
    return hiddenBar;
  }

  const isPaused = effectiveAnimation === "paused";
  const inner = (
    <div
      className={
        "marquee-viewport relative overflow-hidden border-b border-[var(--ink)] h-[48px] md:h-[56px] flex items-center " +
        (isCoral ? "bg-[var(--coral)] text-[var(--ink)]" : "bg-[var(--paper)] text-[var(--ink)]") +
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

  const bar = effectiveLink ? (
    <a href={effectiveLink} className="block no-underline">
      {inner}
    </a>
  ) : (
    inner
  );
  if (!trailing) return bar;
  return (
    <div className="relative">
      {bar}
      {trailing}
    </div>
  );
}
