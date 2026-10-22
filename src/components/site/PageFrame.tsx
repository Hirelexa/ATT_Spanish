import { useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { HeaderMarquee } from "./HeaderMarquee";
import { VerticalNav, MobileNav, DEFAULT_NAV, type NavItem, type NavSubItem } from "./VerticalNav";
import { Footer } from "./Footer";
import { BackButton } from "./BackButton";
import { fetchCmsPage, getCmsSection } from "@/lib/api";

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
  marqueeAnimation,
  marqueeLink,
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
  marqueeAnimation?: string;
  marqueeLink?: string;
  navCollapsible?: boolean;
  navClassName?: string;
  showLanguageSelector?: boolean;
  showBackButton?: boolean;
  backButtonFallback?: string;
}) {
  const router = useRouter();
  const [lang, setLang] = useState("ESP");
  const [dynamicNav, setDynamicNav] = useState<NavItem[] | null>(null);
  const isHome = router.state.location.pathname === "/";
  const shouldShowBack = showBackButton !== undefined ? showBackButton : !isHome;

  useEffect(() => {
    // Read from cookie
    const match = document.cookie.match(/trips_lang=([^;]+)/);
    if (match) {
      setLang(match[1]);
    }
  }, []);

  const handleLangChange = (newLang: string) => {
    setLang(newLang);
    // Write cookie (valid for 1 year)
    document.cookie = `trips_lang=${newLang}; path=/; max-age=${60 * 60 * 24 * 365}`;
    // Invalidate TanStack router loaders to re-fetch the content
    router.invalidate();
  };

  useEffect(() => {
    fetchCmsPage("global-header", lang)
      .then((page) => {
        const menuSec = getCmsSection(page, "main_menu");
        if (menuSec && menuSec.items && menuSec.items.length > 0) {
          const items: NavItem[] = menuSec.items.map((it) => {
            let sub: NavSubItem[] | undefined = undefined;
            try {
              if (it.body) {
                const parsed = JSON.parse(it.body);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  sub = parsed.map((s: any) => ({
                    label: s.label || "",
                    to: s.to || "",
                    hash: s.hash || undefined,
                    search: s.search || undefined,
                  }));
                }
              }
            } catch {}
            return {
              label: it.title || "",
              to: it.linkUrl || "#",
              sub,
            };
          });
          if (items.length > 0) {
            setDynamicNav(items);
          }
        }
      })
      .catch(() => {});
  }, [lang]);

  const effectiveNav = (nav && nav !== DEFAULT_NAV) ? nav : (dynamicNav || DEFAULT_NAV);

  return (
    <div className="min-h-screen bg-[oklch(0.96_0.004_90)] p-2 md:p-4 text-[var(--ink)]">
      <div className="border border-[var(--ink)] bg-[var(--paper)] flex flex-col min-h-[calc(100vh-1rem)] md:min-h-[calc(100vh-2rem)] pb-[80px] md:pb-[92px] relative">
        {showLanguageSelector && <LanguageSelector value={lang} onChange={handleLangChange} />}
        <HeaderMarquee variant={marquee} message={marqueeMessage} animation={marqueeAnimation} linkUrl={marqueeLink} lang={lang} />
        {shouldShowBack && <BackButton variant="floating" fallbackTo={backButtonFallback} />}
        <MobileNav items={effectiveNav} />
        <div className="flex-1 flex">
          <main className="flex-1 min-w-0 flex flex-col">{children}</main>
          <VerticalNav items={effectiveNav} collapsible={navCollapsible} className={navClassName ?? ""} />
        </div>
      </div>
      <Footer lang={lang} />
    </div>
  );
}
