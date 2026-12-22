/**
 * Names stay whole at the end of a line: "Al-Qibla" must not break at its hyphen, nor "Ali Al-Salem" between its words, nor "fiber-optic" in the middle.
 * Invisible joiners do that on the page only; plain() gives the same text for messages, links and metadata.
 */
const JOIN = "\u2060", SPACE = "\u00a0";
const str = (s: string) => s.replace(/\bAl-(?=[A-Z])/g, `Al-${JOIN}`).replace(/\b(Ali|Hamad|Al|Jaber|Kuwait|Tower|Pearl) (?=Al-|City|Jawhara|Hamra|Raya|\d)/g, `$1${SPACE}`).replace(/\b(fit|fiber|high|twin|top|multi)-(?=[a-z])/gi, `$1-${JOIN}`).replace(/ (?=m²)/g, SPACE);
export function joined<T>(v: T): T {
  if (typeof v === "string") return str(v) as T;
  if (Array.isArray(v)) return v.map(joined) as T;
  if (typeof v === "function") return ((...a: unknown[]) => joined((v as unknown as (...a: unknown[]) => unknown)(...a))) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, joined(x)])) as T;
  return v;
}
export const plain = (s: string) => s.replaceAll(JOIN, "").replaceAll(SPACE, " ");
