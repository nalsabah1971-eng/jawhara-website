/** Arabic names in Latin letters ("Al-Qibla") must not break at the hyphen: an invisible joiner follows it on the page only. */
const JOIN = "\u2060";
const str = (s: string) => s.replace(/\bAl-(?=[A-Z])/g, `Al-${JOIN}`);
export function joined<T>(v: T): T {
  if (typeof v === "string") return str(v) as T;
  if (Array.isArray(v)) return v.map(joined) as T;
  if (typeof v === "function") return ((...a: unknown[]) => joined((v as unknown as (...a: unknown[]) => unknown)(...a))) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, joined(x)])) as T;
  return v;
}
/** The same text for messages, links and metadata. */
export const plain = (s: string) => s.replaceAll(JOIN, "");
