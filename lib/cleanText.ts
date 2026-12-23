// Job boards send descriptions as HTML, sometimes escaped twice
// ("&lt;div class=&quot;..."), which a plain tag strip leaves as gibberish.
const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'", rsquo: "'", lsquo: "'",
  rdquo: '"', ldquo: '"', ndash: "-", mdash: "-", hellip: "...", bull: "-", middot: "-",
};

const codePoint = (n: number) => (n <= 0x10ffff ? String.fromCodePoint(n) : "");

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, e: string) => {
    const k = e.toLowerCase();
    if (k in ENTITIES) return ENTITIES[k];
    if (k.startsWith("#x")) return codePoint(parseInt(k.slice(2), 16));
    if (k.startsWith("#")) return codePoint(parseInt(k.slice(1), 10));
    return m;
  });
}

/** HTML (even double-escaped) to readable text with paragraph breaks kept. */
export function cleanText(html: string): string {
  let s = html || "";
  for (let i = 0; i < 3 && /&(lt|gt|amp|quot|#\d+);/i.test(s); i++) s = decode(s);
  return decode(s)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\s*(br|\/p|\/div|\/li|\/h\d)\s*\/?>/gi, "\n")
    .replace(/<\s*li[^>]*>/gi, "\n- ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The address if it is a normal web link, else null. Keeps "javascript:" and friends out of our links. */
export function webUrl(v: unknown): string | null {
  if (typeof v !== "string") return null;
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}
