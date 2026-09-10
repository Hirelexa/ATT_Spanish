export type SiteLanguage = "en" | "es" | "fr";

export function getSiteLang(): SiteLanguage {
  let envLang = "";
  try {
    if (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_SITE_LANG) {
      envLang = import.meta.env.VITE_SITE_LANG.toString();
    }
  } catch {}
  if (!envLang && typeof process !== "undefined" && process && process.env && process.env.VITE_SITE_LANG) {
    envLang = process.env.VITE_SITE_LANG.toString();
  }
  const clean = envLang.toLowerCase().trim();
  if (clean === "es" || clean === "spa" || clean === "spanish") return "es";
  if (clean === "fr" || clean === "fra" || clean === "french") return "fr";
  return "en";
}

const UI_DICTIONARY: Record<SiteLanguage, Record<string, string>> = {
  en: {
    "nav.home": "Home",
    "nav.trips": "Trips",
    "nav.destinations": "Destinations",
    "nav.about": "About Us",
    "nav.contact": "Contact",
    "cta.bookNow": "Book Now",
    "cta.viewDetails": "View Details",
    "label.days": "Days",
    "label.datesOnRequest": "Dates on request",
    "label.open": "Open",
    "label.completed": "Completed",
    "label.soldOut": "Sold out",
    "section.highlights": "Highlights",
    "section.included": "Included",
    "section.notIncluded": "Not Included",
    "section.itinerary": "Itinerary Program",
  },
  es: {
    "nav.home": "Inicio",
    "nav.trips": "Viajes",
    "nav.destinations": "Destinos",
    "nav.about": "Sobre Nosotros",
    "nav.contact": "Contacto",
    "cta.bookNow": "Reservar Ahora",
    "cta.viewDetails": "Ver Detalles",
    "label.days": "Días",
    "label.datesOnRequest": "Fechas bajo petición",
    "label.open": "Abierto",
    "label.completed": "Completado",
    "label.soldOut": "Agotado",
    "section.highlights": "Puntos Destacados",
    "section.included": "Incluido",
    "section.notIncluded": "No Incluido",
    "section.itinerary": "Programa de Itinerario",
  },
  fr: {
    "nav.home": "Accueil",
    "nav.trips": "Voyages",
    "nav.destinations": "Destinations",
    "nav.about": "À Propos",
    "nav.contact": "Contact",
    "cta.bookNow": "Réserver Maintenant",
    "cta.viewDetails": "Voir Les Détails",
    "label.days": "Jours",
    "label.datesOnRequest": "Dates sur demande",
    "label.open": "Ouvert",
    "label.completed": "Terminé",
    "label.soldOut": "Complet",
    "section.highlights": "Points Forts",
    "section.included": "Inclus",
    "section.notIncluded": "Non Inclus",
    "section.itinerary": "Programme d'Itinéraire",
  },
};

export function t(key: string, defaultText?: string): string {
  const lang = getSiteLang();
  return UI_DICTIONARY[lang]?.[key] ?? defaultText ?? key;
}
