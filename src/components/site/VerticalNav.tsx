import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

const COLLAPSE_KEY = "nav-collapsed";

export type NavSubItem = { label: string; to: string; hash?: string; search?: Record<string, string> };
export type NavItem = { label: string; to: string; sub?: NavSubItem[] };

export const DEFAULT_NAV: NavItem[] = [
  {
    label: "VIAJES ·",
    to: "/trips",
    sub: [
      { label: "Próximas Salidas", to: "/trips/next-departures" },
      { label: "Destinos", to: "/destinations" },
      { label: "Diseña Tu Viaje", to: "/make-your-own-trip" },
    ],
  },
  {
    label: "SERVICIOS ·",
    to: "/services",
    sub: [
      { label: "Viajes en Grupo", to: "/services", search: { service: "group-trips" } },
      { label: "Itinerarios a Medida", to: "/services", search: { service: "custom-itineraries" } },
      { label: "Viajes Corporativos", to: "/services", search: { service: "corporate" } },
    ],
  },
  {
    label: "SOBRE NOSOTROS ·",
    to: "/about",
    sub: [
      { label: "Agencia", to: "/about", hash: "agency" },
      { label: "Cliente", to: "/about", hash: "client" },
      { label: "Condiciones de Reserva", to: "/about", hash: "conditions" },
      { label: "Nuestra Misión", to: "/about", hash: "mission" },
      { label: "Red Global", to: "/about", hash: "network" },
      { label: "Opiniones", to: "/about", hash: "reviews" },
      { label: "RSC", to: "/about", hash: "csr" },
    ],
  },
  {
    label: "CONTACTO ·",
    to: "/contact",
    sub: [
      { label: "Contacto", to: "/contact", hash: "form" },
      { label: "Redes Sociales", to: "/contact", hash: "social" },
      { label: "Pasaporte Artchitectours", to: "/contact", hash: "passport" },
      { label: "Boletín Informativo", to: "/contact", hash: "newsletter" },
    ],
  },
];

export function VerticalNav({
  items = DEFAULT_NAV,
  className = "",
  collapsible = true,
}: {
  items?: NavItem[];
  className?: string;
  collapsible?: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!collapsible) return;
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
  }, [collapsible]);

  function toggle() {
    setCollapsed((c) => {
      const next = !c;
      window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      return next;
    });
  }

  return (
    <nav
      aria-label="Navegación principal"
      className={"hidden md:flex shrink-0 border-l border-[var(--ink)] self-start sticky top-0 h-[133.334vh] z-30 " + className}
    >
      {collapsible && (
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expandir navegación" : "Contraer navegación"}
          aria-expanded={!collapsed}
          className="flex w-[40px] md:w-[48px] shrink-0 items-center justify-center border-r border-[var(--ink)] bg-[var(--paper)] hover:bg-[#FF5A4E]/10 transition-colors z-10 cursor-pointer group"
        >
          <ChevronRight
            className={
              "w-8 h-8 md:w-9 md:h-9 text-[#FF5A4E] stroke-[3.5] transition-transform duration-300 " +
              (collapsed ? "rotate-180" : "")
            }
          />
        </button>
      )}

      <div
        className={
          collapsible
            ? "flex shrink-0 transition-[max-width] duration-300 ease-out " + (collapsed ? "overflow-hidden" : "overflow-visible")
            : "flex shrink-0 overflow-visible"
        }
        style={collapsible ? { maxWidth: collapsed ? 0 : items.length * 80 + 40 } : undefined}
      >
        {items.map((it) => {
          const active = pathname === it.to || (it.to !== "/" && pathname.startsWith(it.to));
          return (
            <div
              key={it.to}
              className="nav-item-col group relative flex w-[56px] md:w-[72px] shrink-0 flex-col items-center justify-start border-l border-[var(--ink)] first:border-l-0 bg-[var(--paper)] hover:bg-[oklch(0.97_0.008_235)] transition-colors px-1 pt-10 pb-6"
            >
              <Link
                to={it.to}
                className={
                  "relative flex items-center justify-center px-1 py-3 rounded-[14px] transition-colors outline-none group-hover:bg-[var(--paleblue)] group-focus-within:bg-[var(--paleblue)] " +
                  (active ? "bg-[var(--paleblue)]" : "")
                }
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                <span className="nav-item-label text-[18px] md:text-[22px] leading-none tracking-[-0.02em] uppercase font-extrabold whitespace-nowrap">
                  {it.label}
                </span>
              </Link>

              {it.sub && it.sub.length > 0 && (
                <div className="pointer-events-none absolute right-0 top-[290px] z-40 pr-2 flex flex-col items-end gap-2 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-within:opacity-100 group-hover:pointer-events-auto group-focus-within:pointer-events-auto">
                  {it.sub.map((s) => (
                    <Link
                      key={s.label}
                      to={s.to}
                      hash={s.hash}
                      search={s.search}
                      className="nav-sub-label w-max whitespace-nowrap rounded-xl bg-[var(--coral)] px-5 py-3 text-right text-[13px] md:text-sm font-extrabold uppercase leading-tight text-[var(--paper)] border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--ink)]"
                    >
                      {s.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileNav({ items = DEFAULT_NAV }: { items?: NavItem[] }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav
      aria-label="Navegación móvil principal"
      className="md:hidden flex overflow-x-auto border-b border-[var(--ink)] bg-[var(--paper)]"
    >
      {items.map((it) => {
        const active = pathname === it.to || (it.to !== "/" && pathname.startsWith(it.to));
        return (
          <Link
            key={it.to}
            to={it.to}
            className={
              "shrink-0 px-4 py-3 text-[11px] tracking-[0.2em] uppercase border-r border-[var(--ink)] " +
              (active ? "bg-[var(--paleblue)] font-semibold" : "")
            }
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
