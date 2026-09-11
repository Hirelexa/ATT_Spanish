import { useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { HeaderMarquee } from "./HeaderMarquee";
import { VerticalNav, MobileNav, DEFAULT_NAV, type NavItem } from "./VerticalNav";
import { Footer } from "./Footer";
import { BackButton } from "./BackButton";
import { getSiteLang } from "@/lib/i18n";

// This site is a single-language deployment (VITE_SITE_LANG baked in at build
// time) — the CMS-driven marquee/footer must default to THAT language, never
// "ENG". Getting this wrong is what caused the marquee to flash the correct
// text then flip to English a moment later: the language selector below is a
// legacy multi-language-in-one-site leftover kept for the optional in-page
// toggle, but defaulting its state to "ENG" fired a first (wrong) CMS fetch
// on every load, which occasionally resolved *after* the corrected one.
const SITE_LANG_TO_CMS: Record<string, string> = { en: "ENG", es: "ESP", fr: "FRA" };
const DEFAULT_CMS_LANG = SITE_LANG_TO_CMS[getSiteLang()] ?? "ENG";

export function LanguageSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="absolute top-[8px] left-[8px] md:top-[12px] md:left-[12px] z-50 flex items-center bg-[var(--paper)] border border-[var(--ink)] rounded-md shadow-[2px_2px_0_0_var(--ink)] overflow-hidden font-extrabold text-[12px] md:text-[14px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-[var(--ink)] py-1 px-2 pr-6 outline-none cursor-pointer appearance-none uppercase"
        style={{
          backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 6px center",
          backgroundSize: "12px",
        }}
      >
        <option value="ENG">English</option>
        <option value="ESP">Español</option>
        <option value="FRA">Français</option>
      </select>
    </div>
  );
}

export function PageFrame({
  children,
  nav = DEFAULT_NAV,
  marquee = "paper",
  marqueeMessage,
  navCollapsible = true,
  navClassName,
  showLanguageSelector = false,
  showBackButton,
  backButtonFallback = "/",
}: {
  children: ReactNode;
  nav?: NavItem[];
  marquee?: "paper" | "coral";
  marqueeMessage?: string;
  navCollapsible?: boolean;
  navClassName?: string;
  showLanguageSelector?: boolean;
  showBackButton?: boolean;
  backButtonFallback?: string;
}) {
  const router = useRouter();
  const [lang, setLang] = useState(DEFAULT_CMS_LANG);
  const isHome = router.state.location.pathname === "/";
  const shouldShowBack = showBackButton !== undefined ? showBackButton : !isHome;

  useEffect(() => {
    // Only the optional in-page language selector (handleLangChange below)
    // should ever override the site's own language via this cookie — it's
    // not read as a "default", so a first-time visitor with no cookie simply
    // keeps DEFAULT_CMS_LANG instead of transiently flashing English.
    const match = document.cookie.match(/trips_lang=([^;]+)/);
    if (match && match[1] !== lang) {
      setLang(match[1]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLangChange = (newLang: string) => {
    setLang(newLang);
    // Write cookie (valid for 1 year)
    document.cookie = `trips_lang=${newLang}; path=/; max-age=${60 * 60 * 24 * 365}`;
    // Invalidate TanStack router loaders to re-fetch the content
    router.invalidate();
  };

  return (
    <div className="min-h-screen bg-[oklch(0.96_0.004_90)] p-2 md:p-4 text-[var(--ink)]">
      <div className="border border-[var(--ink)] bg-[var(--paper)] flex flex-col min-h-[calc(100vh-1rem)] md:min-h-[calc(100vh-2rem)] pb-[80px] md:pb-[92px] relative">
        {showLanguageSelector && <LanguageSelector value={lang} onChange={handleLangChange} />}
        <HeaderMarquee variant={marquee} message={marqueeMessage} lang={lang} />
        {shouldShowBack && <BackButton variant="floating" fallbackTo={backButtonFallback} />}
        <MobileNav items={nav} />
        <div className="flex-1 flex">
          <main className="flex-1 min-w-0 flex flex-col">{children}</main>
          <VerticalNav items={nav} collapsible={navCollapsible} className={navClassName ?? ""} />
        </div>
      </div>
      <Footer lang={lang} />
    </div>
  );
}
