import type { ReactNode } from "react";
import { bySlug } from "../data/properties";
import { spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import type { SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { nearby } from "../lib/nearby";
import { setTowers } from "../lib/need";
import { free, type LiveUnit } from "../lib/units";
import Ask from "./Ask";
import Go from "./Go";
import Bay from "./Bay";
import { riwaq, riwaqPhoto } from "../data/riwaq";

/** The chosen towers side by side. Only what the company has stated about each; a fact missing for one tower is not a "no". */
export default function Compare({ towers, units }: { towers: string[]; units: LiveUnit[] }) {
  const { t, pick, lang, href } = useI18n(), c = t.compare, all = towers.map((s) => bySlug(s)!);
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en", { maximumFractionDigits: 1 });
  const list = (v: string[]) => <ul>{v.map((x) => <li key={x}>{x}</li>)}</ul>;
  const row = (label: string, cell: (p: (typeof all)[number]) => ReactNode) => <tr key={label}><th scope="row">{label}</th>{all.map((p) => <td key={p.slug}>{cell(p)}</td>)}</tr>;
  return (
    <div className="cmp" tabIndex={0} role="region" aria-label={c.title} data-lenis-prevent-horizontal="">
      <table style={{ "--n": all.length } as React.CSSProperties}>
        <thead><tr><td className="cmp-corner" />{all.map((p) => (
          <th scope="col" key={p.slug}><span className="cmp-pic"><Bay id={riwaqPhoto(p.slug)} axis={riwaq.find((r) => r.slug === p.slug)!.axis} h="20rem" /></span><Go className="display" to={href(`/towers/${p.slug}`)}>{pick(stages[p.slug].name)}</Go><button type="button" className="ulink" aria-label={`${c.remove}: ${pick(p.name)}`} onClick={() => setTowers(towers.filter((s) => s !== p.slug))}>{c.remove}</button></th>
        ))}</tr></thead>
        <tbody>
          {row(t.portfolio.street, (p) => pick(p.address))}
          {(Object.keys(spaceTypeLabels) as SpaceType[]).map((s) => row(pick(spaceTypeLabels[s]), (p) => (p.spaceTypes.includes(s) ? <span className="cmp-yes"><span className="sr">{c.yes}</span></span> : <Ask className="ulink muted" icon={false} towers={[p.slug]} need={{ space: s }}>{c.ask}</Ask>)))}
          {row(t.tower.building, (p) => list(pick(p.spec.building)))}
          {row(t.tower.services, (p) => list(pick(p.spec.services)))}
          {row(t.tower.nearby, (p) => list(nearby(p.slug, 3).map((l) => `${pick(l.name)}, ${t.tower.about} ${l.m >= 1000 ? `${num(l.m / 1000)} ${t.tower.km}` : `${num(l.m)} ${t.tower.metres}`}`)))}
          {row(c.free, (p) => { const n = free(units).filter((u) => u.tower === p.slug).length; return n ? t.units.count(n) : <Ask className="ulink" icon={false} intent="available" towers={[p.slug]}>{c.confirm}</Ask>; })}
        </tbody>
      </table>
    </div>
  );
}
