import { useEffect, useRef, useState } from "react";
import { districts, spaceTypeLabels } from "@data/site";
import type { SpaceType } from "@data/types";
import { track } from "@shared/track";
import { EMPTY, latin, matches, openBrief, parkingOf, setBrief, unitsFor, useBrief, type Brief } from "../lib/brief";
import { useUnits } from "../lib/units";
import { PORTRAIT } from "../lib/ld";
import { briefText, num, useWords, wa } from "../lib/use";
import { Shortlist } from "./Bits";
import Go from "./Go";
import Icon from "./Icon";
import Photo from "./Photo";

/** Six questions and the towers whose verified description fits. Nothing here claims that a unit is free: see `basis`. */
export default function Finder({ preset }: { preset?: Partial<Brief> }) {
  const { w, pick, href, lang } = useWords(), all = useUnits(), x = w.leasing, b = useBrief(), list = matches(b), [month, setMonth] = useState<string>(), done = useRef(false);
  useEffect(() => { if (preset) openBrief(preset); setMonth(new Date().toISOString().slice(0, 7)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const key = JSON.stringify([b.space, b.district, b.area, b.budget, b.parking, b.move]);
  useEffect(() => { if (!done.current) { done.current = true; return; } const id = setTimeout(() => track("property_search", { space: b.space, district: b.district, area: latin(b.area) || undefined, results: matches(b).length }), 900); return () => clearTimeout(id); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const number = (k: "area" | "budget", unit: string) => <span className="numb"><input id={`f-${k}`} inputMode="numeric" maxLength={6} value={b[k]} placeholder="—" onChange={(e) => setBrief({ [k]: e.target.value.replace(/[^0-9٠-٩]/g, "") })} /><i>{unit}</i></span>;
  return (
    <div className="finder" data-place="finder">
      <form onSubmit={(e) => e.preventDefault()}>
        <fieldset className="opts"><legend>{x.district}</legend>{(["", "qibla", "sharq"] as const).map((d) => <label key={d} className="opt"><input type="radio" name="district" checked={b.district === d} onChange={() => setBrief({ district: d })} /><span>{d ? pick(districts[d]) : x.anywhere}</span></label>)}</fieldset>
        <fieldset className="opts"><legend>{x.type}</legend>{(["", ...Object.keys(spaceTypeLabels)] as Array<SpaceType | "">).map((s) => <label key={s} className="opt"><input type="radio" name="space" checked={b.space === s} onChange={() => setBrief({ space: s })} /><span>{s ? pick(spaceTypeLabels[s]) : x.anyType}</span></label>)}</fieldset>
        <div className="finder-nums">
          <label htmlFor="f-area"><span>{x.area}</span>{number("area", x.m2)}</label><label htmlFor="f-budget"><span>{x.budget}</span>{number("budget", x.kwd)}</label>
          <label><span>{x.move}</span><select value={b.move} onChange={(e) => setBrief({ move: e.target.value })}><option value="">{x.any}</option>{month && Array.from({ length: 13 }, (_, i) => { const d = new Date(`${month}-15T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() + i); const v = d.toISOString().slice(0, 7); return <option key={v} value={v}>{d.toLocaleDateString(lang === "ar" ? "ar-KW" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</option>; })}</select></label>
          <label className="opt is-check"><input type="checkbox" checked={b.parking} onChange={(e) => setBrief({ parking: e.target.checked })} /><span>{x.parkOn}</span></label>
        </div>
      </form>
      <div className="found">
        <div role="status"><h2 className="found-n">{list.length ? x.found(list.length) : x.none}</h2></div><p className="note">{x.basis}</p>
        <ul>{list.map((p) => { const park = parkingOf(p), units = unitsFor(all[p.slug] ?? [], b); return (
          <li key={p.slug}><Go to={href(`/towers/${p.slug}`)} className="found-pic" tabIndex={-1} aria-hidden="true"><Photo id={PORTRAIT[p.slug]} sizes="(max-width: 700px) 30vw, 14vw" alt="" /></Go>
            <div><h3><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go></h3><p>{pick(p.address)}</p><p className="found-tick"><Icon n="check" />{b.space ? pick(spaceTypeLabels[b.space]) : pick(p.propertyType)}</p>{park ? <p className="found-tick"><Icon n="check" />{pick(park).join(lang === "ar" ? "، " : ", ")}</p> : <p className="found-ask">{x.parkNo}</p>}{units.length > 0 && <p className="found-tick"><Icon n="check" />{x.units}: {num(lang, units.length)}</p>}<Shortlist slug={p.slug} small /></div></li>); })}</ul>
        <div className="row"><a className="btn is-lamp" href={wa(briefText(b, lang))} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{x.send}</a>{b.towers.length > 0 && <Go className="btn is-line" to={href("/shortlist")}>{w.towers.compare} ({num(lang, b.towers.length)})</Go>}<Go className="btn is-line" to={href("/contact")}>{x.orForm}</Go><button type="button" className="textb" onClick={() => setBrief({ ...EMPTY, towers: b.towers })}>{x.clear}</button></div>
      </div>
    </div>
  );
}
