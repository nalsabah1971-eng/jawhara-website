import { useNavigate } from "react-router-dom";
import { districts, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { query, setNeed, useNeed } from "../lib/need";
import { track } from "../lib/track";
import { Pick } from "./BriefLine";
import { Arrow } from "./Bits";

/** The property search on the first screen: kind of space, district, size. It leads to the towers that offer it. */
export default function Finder() {
  const { t, pick, href, lang } = useI18n(), f = t.home.find, nav = useNavigate(), { need } = useNeed(), q = query(need);
  return (
    <form className="find" role="search" aria-label={f.go} onSubmit={(e) => { e.preventDefault(); track("property_search", { ...need }); nav(href("/leasing") + (q ? `?${q}` : "")); }}>
      <div><span aria-hidden="true">{f.space}</span><Pick label={f.space} value={need.space} onChange={(v) => setNeed({ ...need, space: v as SpaceType | "" })} any={f.anySpace} options={Object.entries(spaceTypeLabels).map(([k, v]) => [k, pick(v)])} /></div>
      <div><span aria-hidden="true">{f.district}</span><Pick label={f.district} value={need.district} onChange={(v) => setNeed({ ...need, district: v as District | "" })} any={f.anyDistrict} options={Object.entries(districts).map(([k, v]) => [k, pick(v)])} /></div>
      <label><span>{f.area}</span><input inputMode="numeric" enterKeyHint="search" autoComplete="off" maxLength={5} placeholder={f.anyArea} value={need.area} onChange={(e) => setNeed({ ...need, area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} /></label>
      <button className="btn" type="submit" data-lang={lang}>{f.go}<Arrow /></button>
    </form>
  );
}
