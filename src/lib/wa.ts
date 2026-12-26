import { bySlug } from "../data/properties";
import { copy } from "../data/copy";
import { districts, site, spaceTypeLabels } from "../data/site";
import type { Lang } from "../data/types";
import type { Need } from "./need";
import { plain } from "./text";

/** What a button asks for. */
export type Intent = "ask" | "viewing" | "plans" | "available";
export interface Question { intent?: Intent; towers?: string[]; need?: Partial<Need>; unit?: string }

export const waLink = (text: string) => `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(plain(text))}`;

/** The message, in the visitor's language: what is asked, the towers, then the kind of space, the district and the square metres that were chosen. */
export function compose(lang: Lang, { intent = "ask", towers = [], need = {}, unit }: Question): string {
  const w = copy[lang].wa, all = towers.flatMap((s) => bySlug(s) ?? []), names = all.map((p) => p.name[lang]);
  const list = names.length < 2 ? names.join("") : lang === "ar" ? names.join(w.and) : `${names.slice(0, -1).join(", ")}${w.and}${names.at(-1)}`;
  const where = all.length ? [...new Set(all.map((p) => p.district))] : need.district ? [need.district] : [];
  const kind = need.space && (!all.length || all.some((p) => p.spaceTypes.includes(need.space as never))) ? spaceTypeLabels[need.space][lang] : "";
  const rows = [[w.type, kind], [w.district, where.map((d) => districts[d][lang]).join(w.and)], [w.area, need.area ? w.about(need.area) : ""]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  return plain([unit && names[0] ? w.unit(unit, names[0]) : w[intent](list), ...(rows.length ? ["", ...rows] : [])].join("\n"));
}
