import { useEffect, useState } from "react";
import { site } from "@data/site";
import { useI18n } from "@shared/i18n";
import { plain } from "@shared/text";
import { spaceTypeLabels, districts } from "@data/site";
import { properties } from "@data/properties";
import { words } from "../data/words";
import type { Brief } from "./brief";
import type { Lang } from "@data/types";

export const useWords = () => { const i = useI18n(); return { ...i, w: words[i.lang] }; };
export const wa = (text: string) => `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(plain(text))}`;
/** Numbers as people write them in each language. */
export const num = (lang: Lang, n: number | string) => (lang === "ar" ? String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]) : String(n));
export const monthName = (lang: Lang, m: string) => (m ? new Date(`${m}-15T00:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }) : "");
/** The brief as a message the visitor sends from their own WhatsApp. */
export function briefText(b: Brief, lang: Lang, only?: string[]) {
  const w = words[lang].brief, l = words[lang].leasing, towers = (only ?? b.towers).flatMap((s) => properties.filter((p) => p.slug === s)).map((p) => p.name[lang]);
  const rows: Array<[string, string]> = [[w.towers, towers.join(lang === "ar" ? "، " : ", ")], [w.space, b.space ? spaceTypeLabels[b.space][lang] : ""], [w.district, b.district ? districts[b.district][lang] : ""], [w.area, b.area ? `${b.area} ${l.m2}` : ""], [w.budget, b.budget ? `${b.budget} ${l.kwd}` : ""], [w.parking, b.parking ? w.need : ""], [w.move, monthName(lang, b.move)]];
  return [w.intro, ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), w.end].join("\n");
}
export function useMedia(q: string) { const [on, set] = useState(false); useEffect(() => { const m = matchMedia(q), f = () => set(m.matches); f(); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, [q]); return on; }
export const calm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
