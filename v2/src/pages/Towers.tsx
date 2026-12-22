import { useState } from "react";
import { properties } from "@data/properties";
import { districts, spaceTypeLabels } from "@data/site";
import type { District } from "@data/types";
import { useSeo } from "@shared/seo";
import { Head, Shortlist } from "../components/Bits";
import Go from "../components/Go";
import Photo from "../components/Photo";
import { PORTRAIT, share } from "../lib/ld";
import { useWords } from "../lib/use";
export default function Towers() {
  const { w, t, pick, href } = useWords(), x = w.towers, [d, setD] = useState<District | "">("");
  useSeo({ ...t.seo.portfolio, image: share("shaikha-tower/photo-crowns") });
  const list = properties.filter((p) => !d || p.district === d);
  return (
    <div className="page">
      <header className="top"><Head as="h1">{x.h1}</Head><p className="lede">{x.lead}</p>
        <div className="opts" role="group" aria-label={w.leasing.district}>{(["", "qibla", "sharq"] as const).map((k) => <button key={k} type="button" className="opt" aria-pressed={d === k} onClick={() => setD(k)}><span>{k ? pick(districts[k]) : x.all}</span></button>)}<Go className="textb" to={href("/shortlist")}>{x.compare}</Go></div></header>
      <ol className="index">
        {list.map((p, i) => (
          <li key={p.slug} className={i % 2 ? "is-odd" : ""}>
            <Go className="index-pic" to={href(`/towers/${p.slug}`)} tabIndex={-1} aria-hidden="true"><Photo id={PORTRAIT[p.slug]} sizes="(max-width: 800px) 100vw, 44vw" first={i === 0} alt="" /></Go>
            <div><Head><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go></Head><p className="lede">{pick(p.tagline)}</p><p className="where">{pick(p.address)}</p><ul className="plainlist">{p.spaceTypes.map((s) => <li key={s}>{pick(spaceTypeLabels[s])}</li>)}</ul><div className="row"><Go className="btn is-line" to={href(`/towers/${p.slug}`)}>{x.see}</Go><Shortlist slug={p.slug} /></div></div>
          </li>
        ))}
      </ol>
    </div>
  );
}
