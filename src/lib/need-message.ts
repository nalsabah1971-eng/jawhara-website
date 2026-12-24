import { bySlug } from "../data/properties";
import { districts, spacePhrases } from "../data/site";
import { useI18n } from "./i18n";
import { useLocation } from "react-router-dom";
import { NONE, useNeed, type Need } from "./need";

/** What has been chosen, as one WhatsApp message in the visitor's language: the towers by name, then the kind of space, the district and the area. */
export function useNeedMessage(need: Need, towers: string[] = []) {
  const { t, pick, lang } = useI18n();
  const list = (names: string[], word: string) => (names.length < 2 ? names.join("") : lang === "ar" ? names.join(word) : `${names.slice(0, -1).join(", ")}${word}${names.at(-1)}`);
  const names = towers.flatMap((s) => { const p = bySlug(s); return p ? [pick(p.name)] : []; });
  const set = need.space || need.area, space = need.space ? pick(spacePhrases[need.space]) : t.home.anySpace;
  if (names.length) return t.wa.towers(list(names, lang === "ar" ? " و" : " and "), set ? space : "", need.area)+(need.district?(lang==="ar"?" المنطقة المفضلة ":" Preferred district: ")+pick(districts[need.district])+".":"");
  if (!set && !need.district) return t.wa.general;
  return t.wa.need(space, need.district ? pick(districts[need.district]) : list(Object.values(districts).map((d) => pick(d)), lang === "ar" ? " أو " : " or "), need.area);
}

export function useContactMessage(){
 const {pathname}=useLocation(),{need,towers}=useNeed();
 const p=bySlug(/\/towers\/([^/]+)/.exec(pathname)?.[1]);
 const shared=/\/(leasing|portfolio)\/?$/.test(pathname);
 return useNeedMessage(shared?need:p&&(!need.space||p.spaceTypes.includes(need.space))&&(!need.district||need.district===p.district)?need:NONE,p?[p.slug]:shared?towers:[]);
}
