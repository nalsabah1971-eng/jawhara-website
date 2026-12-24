import { bySlug } from "../data/properties";
import { site, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { scrollToEl } from "../lib/motion";
import { track } from "../lib/track";
import type { LiveUnit } from "../lib/units";
import { waLink } from "../lib/wa";
import Go from "./Go";

/** Units the leasing team has marked as available (lib/units.ts). Whatever a row does not state is said to be on request, never filled in. */
export default function Units({ units, form, named = true }: { units: LiveUnit[]; form: string; named?: boolean }) {
  const { t, pick, lang, href } = useI18n(), u = t.units, num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en");
  const date = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString(lang === "ar" ? "ar-KW-u-nu-arab" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const today = new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kuwait"}).format(new Date());
  return (
    <ul className="un">
      {units.map((x) => { const p = bySlug(x.tower)!; return (
        <li key={`${x.tower}/${x.id}`}>
          <div><h3 className="display">{named ? <Go to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go> : pick(spaceTypeLabels[x.type])}</h3><p>{named && `${pick(spaceTypeLabels[x.type])}${lang === "ar" ? "، " : ", "}`}{u.unit} <bdi>{x.id}</bdi></p>{x.note && <p className="muted">{pick(x.note)}</p>}</div>
          <dl>
            <div><dt>{t.tower.floor}</dt><dd>{x.floor ? <bdi>{x.floor}</bdi> : u.ask}</dd></div>
            <div><dt>{t.tower.area}</dt><dd>{x.areaSqm ? `${num(x.areaSqm)} ${t.leasing.areaB}` : u.ask}</dd></div>
            <div><dt>{t.tower.rent}</dt><dd>{x.monthlyRentKwd ? `${num(x.monthlyRentKwd)} ${u.kwd}` : u.ask}</dd></div>
            <div><dt>{u.from}</dt><dd>{!x.availableFrom ? u.ask : x.availableFrom > today ? date(x.availableFrom) : u.now}</dd></div>
          </dl>
          <div className="un-act">
            <button type="button" className="btn" onClick={() => { dispatchEvent(new CustomEvent("jawhara:unit",{detail:x})); track("property_select", { tower: x.tower, unit: x.id }); scrollToEl(form); }}>{t.tower.viewing}</button>
            {site.whatsapp.enabled && <a className="ulink" href={waLink(t.wa.unit(x.id, pick(p.name)))} target="_blank" rel="noopener noreferrer">{t.tower.wa}</a>}
            {x.plan && <a className="ulink" href={x.plan} target="_blank" rel="noopener noreferrer">{u.plan}</a>}
          </div>
        </li>
      ); })}
    </ul>
  );
}
