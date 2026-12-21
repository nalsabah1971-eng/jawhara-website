import { districts, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";

/** The leasing filter as a sentence: "We are looking for [office space] in [Sharq]". */
export default function BriefLine({ space, district, onSpace, onDistrict }: { space: SpaceType | ""; district: District | ""; onSpace: (s: SpaceType | "") => void; onDistrict: (d: District | "") => void }) {
  const { t, pick } = useI18n(), h = t.home;
  return (
    <div className="bline display">
      <span>{h.lineA}</span>{" "}
      <Pick label={t.leasing.step1} value={space} onChange={(v) => onSpace(v as SpaceType | "")} any={h.anySpace} options={Object.entries(spaceTypeLabels).map(([k, v]) => [k, pick(v)])} />{" "}
      <span>{h.lineB}</span>{" "}
      <Pick label={t.leasing.step2} value={district} onChange={(v) => onDistrict(v as District | "")} any={h.anyDistrict} options={Object.entries(districts).map(([k, v]) => [k, pick(v)])} />
    </div>
  );
}
function Pick({ label, value, onChange, any, options }: { label: string; value: string; onChange: (v: string) => void; any: string; options: string[][] }) {
  const text = options.find(([k]) => k === value)?.[1] ?? any;
  return (
    <span className="bpick"><span aria-hidden="true">{text}</span>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}><option value="">{any}</option>{options.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    </span>
  );
}
