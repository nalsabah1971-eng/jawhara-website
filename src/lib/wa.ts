import { bySlug } from "../data/properties";
import { copy } from "../data/copy";
import { districts, site } from "../data/site";
import type { District, Lang, SpaceType } from "../data/types";
import type { Need } from "./need";
import { plain } from "./text";

/** What a button asks for: what is free and the monthly rent, a viewing, or the floor plans. */
export type Intent = "ask" | "viewing" | "plans";
export interface Question { intent?: Intent; towers?: string[]; need?: Partial<Need>; unit?: string }

/** The only builder of a chat address. No message: the bare address. */
export const waLink = (text = "") => { const s = plain(text).trim(); return `https://wa.me/${site.whatsapp.number}${s ? `?text=${encodeURIComponent(s)}` : ""}`; };

/** One of each kind of space, as it is said in a message. The Arabic is Kuwaiti, as people write it to each other. */
const NOUN: Record<SpaceType, Record<Lang, string>> = {
  office: { en: "office space", ar: "مكتب" }, "full-floor": { en: "a full floor", ar: "دور كامل" }, headquarters: { en: "headquarters space", ar: "مقر رئيسي" },
  retail: { en: "a shop", ar: "محل" }, showroom: { en: "a showroom", ar: "معرض" }, dining: { en: "restaurant space", ar: "مكان لمطعم" },
};
const AT: Record<District, string> = { qibla: "بالقبلة", sharq: "بشرق" };
/** The number the visitor typed, unchanged; only its numerals follow the language of the message. */
const digits = (lang: Lang, a: string) => (lang === "ar" ? a.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]) : a.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))));
const listed = (v: string[], last: string, comma: string) => (v.length < 3 ? v.join(last) : v.slice(0, -1).join(comma) + last + v.at(-1));

/**
 * The message, in the visitor's language. A tower brings its own district; a kind of space that no named tower offers is left out.
 * Nothing that was not chosen is mentioned.
 */
export function compose(lang: Lang, { intent = "ask", towers = [], need = {}, unit }: Question): string {
  const all = towers.flatMap((s) => bySlug(s) ?? []), en = lang === "en", one = all.length === 1;
  const space = need.space && (!all.length || all.some((p) => p.spaceTypes.includes(need.space as SpaceType))) ? need.space : "";
  const size = need.area ? digits(lang, need.area) : "";
  const same = new Set(all.map((p) => p.district)).size === 1;
  const place = (or: string) => en
    ? all.length ? (same ? `${listed(all.map((p) => p.name.en), or, ", ")}, ${districts[all[0].district].en}` : listed(all.map((p) => `${p.name.en} (${districts[p.district].en})`), or, ", "))
      : need.district ? districts[need.district].en : "Kuwait City"
    : all.length ? (same ? `${listed(all.map((p) => p.name.ar), or, "، ")} ${AT[all[0].district]}` : listed(all.map((p) => `${p.name.ar} ${AT[p.district]}`), or, "، ")) : "";
  const where = en ? ` in ${place(" or ")}` : all.length ? ` في ${place(" أو ")}` : need.district ? ` ${AT[need.district]}` : " في مدينة الكويت";
  const noun = (space ? NOUN[space][lang] : en ? "commercial space" : "مساحة تجارية") + (size ? (en ? ` of about ${size} m²` : ` بحدود ${size} م²`) : "");

  if (unit && one) {
    if (intent === "viewing") return plain(en ? `Hello, I'd like to view unit ${unit}${where}. Is it still available, and when could I visit?` : `السلام عليكم، ودي أعاين الوحدة ${unit}${where}. للحين متوفرة؟ ومتى ممكن أزورها؟`);
    return plain(en ? `Hello, I'm asking about unit ${unit}${where}. Is it still available, and what's the monthly rent?` : `السلام عليكم، أبي أستفسر عن الوحدة ${unit}${where}. للحين متوفرة؟ وكم الإيجار الشهري؟`);
  }
  if (intent === "viewing") {
    const what = one && !space && !size ? place("") : noun + where;
    return plain(en ? `Hello, I'd like to view ${what}. When could I visit?` : `السلام عليكم، ودي أعاين ${what}. متى ممكن ${one ? "أزور البرج" : "أزوركم"}؟`);
  }
  if (intent === "plans") {
    const of = all.length ? (en ? ` for ${place(" and ")}` : ` حق ${place(" و")}`) : en ? ` for your towers${where}` : ` حق أبراجكم${where}`, wants = space || size;
    return plain(en ? `Hello, could you send me the floor plans${of}?${wants ? ` I'm looking for ${noun}.` : ""}` : `السلام عليكم، ممكن ترسلون لي مخططات الأدوار${of}؟${wants ? ` أدور على ${noun}.` : ""}`);
  }
  if (!all.length && !space && !size && !need.district) return plain(copy[lang].wa.general);
  return plain(en ? `Hello, I'm looking for ${noun}${where}. Is anything available, and what's the monthly rent?` : `السلام عليكم، أبي أستفسر عن ${noun}${where}. شنو المتوفر وكم الإيجار الشهري؟`);
}
