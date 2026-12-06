import { useRouterState } from "@tanstack/react-router";
import { getSiteLang, t, tf } from "@/lib/i18n";
import { SITE_LANGUAGES, languageUrl } from "@/lib/site";

/**
 * EN / ES / FR switcher (client feedback 25/11 #2.17).
 *
 * Every language of the trips site is a separate deployment, so each option is a
 * plain link to the same path + query on the sibling deployment (crawlable, works
 * without JavaScript). The current language is marked, not linked.
 *
 *  - "desktop": boxed control at the top-right of the page frame, on the header
 *    marquee, above the vertical menu (hidden below md).
 *  - "mobile": a cell of the mobile menu grid (hidden from md).
 */
export function LanguageSwitcher({
  variant,
  className = "",
}: {
  variant: "desktop" | "mobile";
  className?: string;
}) {
  const current = getSiteLang();
  const location = useRouterState({ select: (s) => s.location });
  // Path + query only: the #hash never reaches the server, so including it would
  // make the server-rendered links differ from the hydrated ones.
  const pathWithQuery = `${location.pathname || "/"}${location.searchStr ?? ""}`;
  const mobile = variant === "mobile";
  // Inside the mobile menu (already a <nav>) it is a labelled group, not a nested landmark.
  const Wrapper = mobile ? "div" : "nav";

  return (
    <Wrapper
      role={mobile ? "group" : undefined}
      aria-label={t("lang.switcher")}
      data-lang-switch={variant}
      className={
        (mobile
          ? "md:hidden flex items-center justify-center gap-1.5 px-3 py-2"
          : "hidden md:flex absolute top-0 right-0 z-30 h-[56px] items-stretch border-l border-b border-[var(--ink)] bg-[var(--paper)]") +
        (className ? ` ${className}` : "")
      }
    >
      <ul className={mobile ? "flex items-center gap-1.5" : "flex items-stretch"}>
        {SITE_LANGUAGES.map((lang) => {
          const isCurrent = lang.code === current;
          const base = mobile
            ? "inline-flex min-w-[40px] h-8 items-center justify-center px-2 border text-[11px] tracking-[0.16em] uppercase font-bold"
            : "flex h-full min-w-[56px] items-center justify-center px-3 text-[14px] tracking-[0.12em] uppercase font-extrabold";
          const divider = mobile ? "" : " border-l border-[var(--ink)] first:border-l-0";
          if (isCurrent) {
            return (
              <li key={lang.code} className={mobile ? "" : "flex" + divider}>
                <span
                  aria-current="true"
                  lang={lang.hreflang}
                  title={tf("lang.current", { name: lang.name })}
                  className={`${base} bg-[var(--coral)] text-[var(--ink)] ${mobile ? "border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)]" : ""}`}
                >
                  <span aria-hidden>{lang.short}</span>
                  <span className="sr-only">{tf("lang.current", { name: lang.name })}</span>
                </span>
              </li>
            );
          }
          return (
            <li key={lang.code} className={mobile ? "" : "flex" + divider}>
              <a
                href={languageUrl(lang.code, current, pathWithQuery)}
                hrefLang={lang.hreflang}
                lang={lang.hreflang}
                aria-label={lang.name}
                title={lang.name}
                className={`${base} text-[var(--ink)] transition-colors hover:bg-[var(--paleblue)] focus-visible:bg-[var(--paleblue)] outline-none ${mobile ? "border-[var(--ink)]/40 bg-[var(--paper)]" : ""}`}
              >
                {lang.short}
              </a>
            </li>
          );
        })}
      </ul>
    </Wrapper>
  );
}
