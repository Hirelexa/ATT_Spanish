import { useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export interface BackButtonProps {
  className?: string;
  label?: string;
  fallbackTo?: string;
  variant?: "default" | "minimal" | "floating";
}

export function BackButton({
  className = "",
  label = "Atrás",
  fallbackTo = "/",
  variant = "default",
}: BackButtonProps) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.state?.idx > 0) {
      router.history.back();
    } else {
      let targetFallback = fallbackTo;
      if (fallbackTo === "/" && pathname.startsWith("/trips/")) {
        targetFallback = "/trips";
      } else if (fallbackTo === "/" && pathname.startsWith("/book/")) {
        targetFallback = "/trips";
      }
      router.navigate({ to: targetFallback });
    }
  };

  if (variant === "floating") {
    return (
      <button
        type="button"
        onClick={handleBack}
        aria-label={label ? `Volver: ${label}` : "Volver a la página anterior"}
        title="Volver"
        className={
          "fixed top-[62px] left-[12px] sm:top-[68px] sm:left-[16px] md:top-[76px] md:left-[20px] z-[1000] inline-flex items-center justify-center h-[34px] sm:h-[38px] md:h-[40px] px-2 sm:px-2.5 rounded-md bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] hover:bg-[var(--coral)] hover:text-white hover:shadow-[3px_3px_0_0_var(--ink)] hover:px-3 sm:hover:px-3.5 active:translate-x-[1px] active:translate-y-[1px] transition-all duration-300 ease-out cursor-pointer font-mono font-extrabold uppercase text-xs md:text-sm tracking-wider group overflow-hidden " +
          className
        }
      >
        <ArrowLeft className="w-4 h-4 md:w-[18px] md:h-[18px] stroke-[2.5] shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
        <span className="max-w-0 opacity-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-1.5 md:group-hover:ml-2">
          {label}
        </span>
      </button>
    );
  }

  if (variant === "minimal") {
    return (
      <button
        type="button"
        onClick={handleBack}
        aria-label="Volver"
        className={
          "inline-flex items-center gap-2 text-sm md:text-base font-bold uppercase tracking-wider text-[var(--ink)] hover:text-[var(--coral)] transition-colors cursor-pointer group " +
          className
        }
      >
        <ArrowLeft className="w-[18px] h-[18px] md:w-5 md:h-5 stroke-[3] transition-transform duration-150 group-hover:-translate-x-1" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Volver a la página anterior"
      className={
        "inline-flex items-center gap-2 md:gap-2.5 px-4 py-2 md:px-5 md:py-2.5 text-sm md:text-base font-extrabold uppercase tracking-wider bg-[var(--paper)] text-[var(--ink)] border border-[var(--ink)] shadow-[2px_2px_0_0_var(--ink)] hover:bg-[var(--coral)] hover:text-white hover:shadow-[3px_3px_0_0_var(--ink)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_0_var(--ink)] transition-all duration-150 cursor-pointer group rounded-md " +
        className
      }
    >
      <ArrowLeft className="w-[18px] h-[18px] md:w-5 md:h-5 stroke-[3] transition-transform duration-150 group-hover:-translate-x-1" />
      <span>{label}</span>
    </button>
  );
}
