/**
 * Comprehensive utility for sanitizing and formatting trip itinerary descriptions.
 * - Strips WordPress shortcodes (e.g. [gallery size="full" ids="11408,11405,11407"])
 * - Removes leftover HTML attributes & broken image code (e.g. alt="" width="1024" height="683" />, loading="lazy" />)
 * - Decodes HTML entities and removes all raw markup
 * - Splits long paragraphs into clear, readable, SEO-optimized paragraphs
 */

/**
 * Strips all WordPress shortcodes, broken HTML attributes, image residues, and tags.
 */
export function cleanRawMarkup(text: string): string {
  if (!text) return "";

  let cleaned = String(text);

  // 1. Remove HTML comments
  cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, " ");

  // 2. Remove paired shortcodes with content: [caption]...[/caption], [embed]...[/embed], [gallery]...[/gallery], etc.
  cleaned = cleaned.replace(
    /\[(caption|embed|gallery|video|audio|wp_[\w]+|vc_[\w]+)[^\]]*\][\s\S]*?\[\/\1\]/gi,
    " ",
  );

  // 3. Remove self-closing or standalone shortcodes: [gallery ...], [contact-form-7 ...], [ids="..."], etc.
  cleaned = cleaned.replace(/\[\/?[\w-]+(?:\s+[^\]]*)?\]/g, " ");

  // 4. Remove complete and incomplete <img> tags
  cleaned = cleaned.replace(/<img\b[^>]*\/?>/gi, " ");

  // 5. Remove leftover HTML attributes or broken image tag fragments,
  // e.g. alt="" width="1024" height="683" />, loading="lazy" decoding="async" />, class="...", etc.
  // Matched generically (any bare `word="value"`), not by an English-only
  // attribute-name list: the CMS backend translates this raw description text
  // for the ES/FR sites verbatim, so "width"/"height" become "ancho"/"alto"
  // (Spanish) or "largeur"/"hauteur" (French) etc. — an English-only list
  // would leave the translated fragment showing as literal visible text
  // (e.g. ancho="1024" alto="683").
  cleaned = cleaned.replace(
    /\b[a-zà-ÿ][\wà-ÿ-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)\s*(?:\/?>)?/gi,
    " ",
  );

  // 6. Convert HTML line breaks / paragraph breaks to newlines before stripping remaining tags
  cleaned = cleaned.replace(/<br\s*\/?>/gi, "\n");
  cleaned = cleaned.replace(/<\/p>\s*<p[^>]*>/gi, "\n\n");
  cleaned = cleaned.replace(/<\/?p[^>]*>/gi, "\n\n");
  cleaned = cleaned.replace(/<\/?div[^>]*>/gi, "\n");

  // 7. Strip all remaining HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, " ");

  // 8. Remove standalone dangling closing tags or brackets: '/>', '>', '<'
  cleaned = cleaned.replace(/\s*\/>/g, " ");
  cleaned = cleaned.replace(/(?:^|\s)[>](?:\s|$)/g, " ");
  cleaned = cleaned.replace(/^[/>\s]+|[/>\s]+$/g, "");

  // 9. Decode HTML entities
  cleaned = cleaned
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#8211;|&ndash;/gi, "–")
    .replace(/&#8212;|&mdash;/gi, "—")
    .replace(/&#8216;|&#8217;|&lsquo;|&rsquo;/gi, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/gi, '"')
    .replace(/&#\d+;/g, " ");

  // 10. Clean up any weird punctuation spacing from stripped tags (e.g. " . " or " , ")
  cleaned = cleaned.replace(/\s+([.,;:!?])/g, "$1");
  cleaned = cleaned.replace(/([.,;:!?])\s*\1+/g, "$1");

  // 11. Normalize whitespace within lines
  cleaned = cleaned.replace(/[ \t]+/g, " ");

  return cleaned.trim();
}

/**
 * Cleans trailing zero decimal artifacts from price strings (e.g. "150,0€" -> "150 €", "650,00 €" -> "650 €").
 */
export function cleanPriceZeros(text: string): string {
  if (!text) return "";
  let cleaned = String(text);
  cleaned = cleaned.replace(/(\d+)[.,]0{1,2}\s*(€|EUR|\$)/gi, "$1 $2");
  cleaned = cleaned.replace(/(€|EUR|\$)\s*(\d+)[.,]0{1,2}\b/gi, "$1 $2");
  cleaned = cleaned.replace(/\b(\d+)[.,]0{1,2}\b/g, "$1");
  return cleaned;
}

/**
 * Splits a cleaned itinerary day description into shorter, highly readable paragraphs.
 * If a block of text contains natural transitions or is overly dense,
 * it creates logical paragraph breaks for optimal readability and SEO clarity.
 */
export function sanitizeAndFormatParagraphs(rawText: string): string[] {
  const cleaned = cleanRawMarkup(rawText);
  if (!cleaned) return [];

  // Split by explicit double newlines or single newlines
  const initialParagraphs = cleaned
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => {
      // Filter out empty lines, orphan punctuation, or stray tag residues
      if (!p) return false;
      if (/^[/>\s.,;:!?"'-]+$/.test(p)) return false;
      return true;
    });

  const finalParagraphs: string[] = [];

  for (const para of initialParagraphs) {
    // If the paragraph is already short and readable (under ~280 characters), keep it as is
    if (para.length <= 280) {
      finalParagraphs.push(para);
      continue;
    }

    // For longer paragraphs, look for natural architectural transition points to split
    // Patterns like: ". In the afternoon,", ". After lunch,", ". High-speed train to", ". Evening concludes with", etc.
    const transitionRegex =
      /(?<=\.)\s+(?=(?:In the afternoon|In the evening|After lunch|Later in the day|Afterwards,|High-speed train to|Flight to|Evening dumpling|The day concludes|We then visit|Next,|Our afternoon|Our evening|Following lunch|The morning begins|We proceed to|In the morning|After check-in|Join our|Explore the|Visits include|Tour the|Travel by|Scenic train)\b)/i;

    const parts = para.split(transitionRegex);
    if (parts.length > 1) {
      for (const part of parts) {
        const trimmed = part.trim();
        if (trimmed && !/^[/>\s.,;:!?"'-]+$/.test(trimmed)) {
          finalParagraphs.push(trimmed);
        }
      }
    } else {
      // If no keyword match, check for standard sentence boundaries if very long (> 340 chars)
      if (para.length > 340) {
        const sentences = para.match(/[^.!?]+[.!?]+(?:\s+|$)/g);
        if (sentences && sentences.length >= 2) {
          const midPoint = Math.ceil(sentences.length / 2);
          const firstHalf = sentences.slice(0, midPoint).join("").trim();
          const secondHalf = sentences.slice(midPoint).join("").trim();
          if (firstHalf) finalParagraphs.push(firstHalf);
          if (secondHalf) finalParagraphs.push(secondHalf);
          continue;
        }
      }
      finalParagraphs.push(para);
    }
  }

  return finalParagraphs.length > 0 ? finalParagraphs : [cleaned];
}
