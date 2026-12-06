/**
 * Rich text from the admin editors ("About this trip", custom paragraphs) is
 * shown with its formatting — bold, italic, underline, lists, links — and any
 * script (e.g. Japanese). The backend already sanitizes it; this allow-list
 * pass runs again on the site (server and browser, no DOM needed) so only
 * harmless tags and safe links can ever reach the page.
 */

const ALLOWED = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "a",
  "h3",
  "h4",
  "blockquote",
]);

// Heading levels above the page's own structure are demoted, <div> becomes <p>.
const RENAME: Record<string, string> = { h1: "h3", h2: "h3", h5: "h4", h6: "h4", div: "p" };

function escapeAttr(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function sanitizeRichHtml(html: string | null | undefined): string {
  if (!html) return "";
  let out = String(html)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|template|noscript|svg|math)\b[\s\S]*?<\/\1\s*>/gi,
      "",
    )
    .replace(/<(script|style|iframe|object|embed)\b[^>]*\/?>/gi, "");
  out = out.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g,
    (_m, slash: string, tag: string, attrs: string) => {
      const name = RENAME[tag.toLowerCase()] ?? tag.toLowerCase();
      if (!ALLOWED.has(name)) return "";
      if (slash) return name === "br" ? "" : `</${name}>`;
      if (name === "br") return "<br>";
      if (name === "a") {
        const m = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
        const url = (m ? (m[1] ?? m[2] ?? m[3] ?? "") : "").trim();
        if (!/^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(url)) return "<a>";
        const external = /^https?:/i.test(url);
        return `<a href="${escapeAttr(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>`;
      }
      return `<${name}>`;
    },
  );
  // Empty paragraphs left by editors ("<p><br></p>") only add gaps.
  return out.replace(/<p>(\s|&nbsp;|<br>)*<\/p>/gi, "").trim();
}

/** Plain text (old payloads) → paragraphs of safe HTML. */
export function plainTextToHtml(text: string | null | undefined): string {
  if (!text) return "";
  return String(text)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** "Click to download the Programme (of the Trip)" in EN / ES / FR / CA. */
const PROGRAMME_PHRASE =
  /(click (?:here )?to download (?:the )?(?:updated )?program(?:me)?(?: of the trip)?|haz clic (?:aquí )?para descargar el programa(?: del viaje)?|pulsa (?:aquí )?para descargar el programa(?: del viaje)?|descarga(?:r)? el programa(?: del viaje)?|cliquez (?:ici )?pour télécharger le programme(?: du voyage)?|télécharge(?:z|r) le programme(?: du voyage)?|clica (?:aquí )?per descarregar el programa(?: del viatge)?)/gi;

export const PROGRAMME_LINK_ATTR = "data-pdf-programme";

/**
 * Turns the programme wording into a link that opens the email-gated programme
 * download (client 02/11 #2 → #8). Existing links to old PDFs are re-pointed
 * too. With `enabled: false` the wording is removed instead (trips without a
 * programme download, e.g. catalogue trips).
 */
export function linkProgrammeDownload(html: string, enabled: boolean): string {
  if (!html) return html;
  const linkOpen = `<a href="#download-programme" ${PROGRAMME_LINK_ATTR}="">`;
  // 1. Anchors pointing at a PDF or labelled as the programme download.
  let out = html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (m, attrs: string, inner: string) => {
    const isProgramme =
      /\.pdf\b/i.test(attrs) || PROGRAMME_PHRASE.test(inner.replace(/<[^>]+>/g, ""));
    PROGRAMME_PHRASE.lastIndex = 0;
    if (!isProgramme) return m;
    return enabled ? `${linkOpen}${inner}</a>` : "";
  });
  // 2. The plain wording outside any link.
  const parts = out.split(/(<[^>]+>)/);
  let inLink = 0;
  out = parts
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<a\b/i.test(part)) inLink++;
        else if (/^<\/a>/i.test(part)) inLink = Math.max(0, inLink - 1);
        return part;
      }
      if (inLink) return part;
      return part.replace(PROGRAMME_PHRASE, (phrase) =>
        enabled ? `${linkOpen}${phrase}</a>` : "",
      );
    })
    .join("");
  return out.replace(/<p>\s*<\/p>/g, "");
}

/** Visible text length (for "Read more" decisions). */
export function htmlTextLength(html: string): number {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim().length;
}
