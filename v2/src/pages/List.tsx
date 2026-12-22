import { bySlug } from "@data/properties";
import { districts, spaceTypeLabels } from "@data/site";
import type { Property } from "@data/types";
import { useSeo } from "@shared/seo";
import { Head } from "../components/Bits";
import Go from "../components/Go";
import Icon from "../components/Icon";
import Photo from "../components/Photo";
import { parkingOf, toggleTower, useBrief } from "../lib/brief";
import { PORTRAIT, share } from "../lib/ld";
import { briefText, useWords, wa } from "../lib/use";
export default function List() {
  const { w, pick, href, lang } = useWords(), x = w.list, r = x.row, b = useBrief(), set = b.towers.map((s) => bySlug(s)!), sep = lang === "ar" ? "، " : ", ";
  useSeo({ title: `${x.h1} | ${lang === "ar" ? "جوهرة الشويخ" : "Jawhara Al-Shuwaikh"}`, description: x.lead, image: share("al-jawhara-tower/photo-avenue") });
  const rows: Array<[string, (p: Property) => string]> = [[r.district, (p) => pick(districts[p.district])], [r.address, (p) => pick(p.address)], [r.use, (p) => pick(p.propertyType)], [r.spaces, (p) => p.spaceTypes.map((s) => pick(spaceTypeLabels[s])).join(sep)], [r.location, (p) => pick(p.spec.location).join(sep)], [r.building, (p) => pick(p.spec.building).join(sep)], [r.services, (p) => pick(p.spec.services).join(sep)], [r.parking, (p) => { const k = parkingOf(p); return k ? pick(k).join(sep) : x.ask1; }], [r.area, () => x.ask1]];
  return (
    <div className="page"><header className="top"><Head as="h1">{x.h1}</Head><p className="lede">{set.length ? x.lead : x.empty}</p>
      <div className="row">{set.length > 0 && <a className="btn is-lamp" href={wa(briefText(b, lang))} target="_blank" rel="noopener noreferrer"><Icon n="wa" />{x.ask}</a>}<Go className="btn is-line" to={href("/towers")}>{x.browse}</Go></div></header>
      {set.length > 0 && <div className="cmp" tabIndex={0} role="region" aria-label={x.h1}><table><thead><tr><td />{set.map((p) => <th key={p.slug} scope="col"><Photo id={PORTRAIT[p.slug]} sizes="220px" alt="" /><Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go><button type="button" className="textb" onClick={() => toggleTower(p.slug)} aria-label={`${x.remove}: ${pick(p.name)}`}>{x.remove}</button></th>)}</tr></thead><tbody>{rows.map(([k, f]) => <tr key={k}><th scope="row">{k}</th>{set.map((p) => <td key={p.slug}>{f(p)}</td>)}</tr>)}</tbody></table></div>}
    </div>
  );
}
