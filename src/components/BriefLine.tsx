import type { ReactNode } from "react";
import { districts, spacePhrases } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";

export interface Need { space: SpaceType | ""; district: District | ""; area: string }

/** The leasing filter as a sentence: "We are looking for [office space] in [Sharq], about [250] m²". */
export default function BriefLine({ need, onNeed, children }: { need: Need; onNeed: (n: Need) => void; children?: ReactNode }) {
  const { t, pick, lang } = useI18n(), h = t.home, l = t.leasing;
  return (
    <div className="bline display">
      <span>{h.lineA}</span>{" "}
      <Pick label={l.step1} value={need.space} onChange={(v) => onNeed({ ...need, space: v as SpaceType | "" })} any={h.anySpace} options={Object.entries(spacePhrases).map(([k, v]) => [k, pick(v)])} />{" "}
      <span>{h.lineB}</span>{" "}
      <Pick label={l.step2} value={need.district} onChange={(v) => onNeed({ ...need, district: v as District | "" })} any={h.anyDistrict} options={Object.entries(districts).map(([k, v]) => [k, pick(v)])} />{lang === "ar" ? "، " : ", "}
      <span>{l.areaA}</span>{" "}
      <span className="barea"><input inputMode="numeric" pattern="[0-9٠-٩]*" maxLength={5} placeholder={lang === "ar" ? "٢٥٠" : "250"} aria-label={l.areaLabel} value={need.area} onChange={(e) => onNeed({ ...need, area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} />{" "}{l.areaB}</span>
      {children}
    </div>
  );
}
function Pick({ label, value, onChange, any, options }: { label: string; value: string; onChange: (v: string) => void; any: string; options: string[][] }) {
  return (
    <span className="bpick"><span aria-hidden="true">{options.find(([k]) => k === value)?.[1] ?? any}</span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}><option value="">{any}</option>{options.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    </span>
  );
}
