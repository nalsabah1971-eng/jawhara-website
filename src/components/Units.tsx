import { bySlug } from "../data/properties";
import { spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import type { LiveUnit } from "../lib/units";
import Ask from "./Ask";
import Go from "./Go";

/** Units marked as available (lib/units.ts). Whatever a row does not state is said to be on request, never filled in. */
export default function Units({ units, named = true }: { units: LiveUnit[]; named?: boolean }) {
  const { t, pick, lang, href } = useI18n(), u = t.units, num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en");
  const date = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString(lang === "ar" ? "ar-KW-u-nu-arab" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <ul className="un">
      {units.map((x) => { const p = bySlug(x.tower)!; return (
        <li key={`${x.tower}/${x.id}`}>
          <div><h3 className="display">{named ? <Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go> : pick(spaceTypeLabels[x.type])}</h3><p>{named && `${pick(spaceTypeLabels[x.type])}${lang === "ar" ? "، " : ", "}`}{u.unit} <bdi>{x.id}</bdi></p>{x.note && <p className="muted">{pick(x.note)}</p>}</div>
          <dl>
            <div><dt>{t.tower.floor}</dt><dd>{x.floor ? <bdi>{x.floor}</bdi> : u.ask}</dd></div>
            <div><dt>{t.tower.area}</dt><dd>{x.areaSqm ? `${num(x.areaSqm)} ${t.leasing.areaB}` : u.ask}</dd></div>
            <div><dt>{t.tower.rent}</dt><dd>{x.monthlyRentKwd ? `${num(x.monthlyRentKwd)} ${u.kwd}` : u.ask}</dd></div>
            <div><dt>{u.from}</dt><dd>{x.availableFrom && x.availableFrom > today ? date(x.availableFrom) : u.now}</dd></div>
          </dl>
          <div className="un-act">
            <Ask unit={x.id} towers={[x.tower]}>{t.home.find.ask}</Ask>
            <Ask unit={x.id} intent="viewing" towers={[x.tower]} className="ulink" icon={false}>{t.tower.viewing}</Ask>
            {x.plan && <a className="ulink" href={x.plan} target="_blank" rel="noopener noreferrer">{u.plan}</a>}
          </div>
        </li>
      ); })}
    </ul>
  );
}
