import { properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { setNeed, setTowers, useNeedInAddress } from "../lib/need";
import { useSeo } from "../lib/seo";
import { track } from "../lib/track";
import { useInventory } from "../lib/units";
import Ask from "../components/Ask";
import Bay from "../components/Bay";
import BriefLine from "../components/BriefLine";
import Compare from "../components/Compare";
import Go from "../components/Go";
import Tray from "../components/Tray";
import { Result } from "../components/Towers";
import { Line } from "../components/Bits";

/** The seven, at a glance: filter them, keep some, set them side by side. */
export default function Portfolio() {
  const { t, pick, href, lang } = useI18n(), { need, matches, towers } = useNeedInAddress(), { units } = useInventory();
  useSeo({ ...t.seo.portfolio, image: pub("/og/home.jpg") });
  const toggle = (slug: string) => { if (!towers.includes(slug)) track("property_select", { tower: slug }); setTowers(towers.includes(slug) ? towers.filter((s) => s !== slug) : [...towers, slug]); };
  return (
    <div className="pf">
      <header className="wrap pf-head">
        <h1 className="display page-h1"><Line>{t.portfolio.title}</Line></h1>
        <div><BriefLine need={need} onNeed={setNeed} /><Result need={need} n={matches.length} /></div>
      </header>
      <ul className="wrap pf-list">
        {properties.map((p, i) => {
          const w = riwaq.find((r) => r.slug === p.slug)!, on = towers.includes(p.slug);
          return (
            <li key={p.slug} className={matches.includes(p) ? "" : "is-off"}>
              <Go to={href(`/towers/${p.slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>
                <span className="pf-pic"><Bay id={riwaqPhoto(p.slug)} axis={w.axis} h="min(72vh, 46rem)" eager={i < 4} /></span>
                <span className="display pf-name">{pick(stages[p.slug].name)}</span>
                <span className="pf-where">{pick(districts[p.district])}</span>
                <span className="muted">{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</span>
              </Go>
              <button type="button" className="keep" aria-pressed={on} aria-label={`${on ? t.short.kept : t.short.keep}: ${pick(p.name)}`} onClick={() => toggle(p.slug)}>{on ? t.short.kept : t.short.keep}</button>
            </li>
          );
        })}
        <li className="pf-help on-sand"><p className="display">{t.short.help}</p><p>{t.short.helpBody}</p><Ask towers={[]}>{t.short.helpCta}</Ask></li>
      </ul>
      {towers.length > 1 && (
        <section className="ls-cmp" id="compare" aria-labelledby="cmp-h">
          <header className="wrap"><h2 id="cmp-h" className="display h2">{t.compare.title}</h2><p>{t.compare.lede}</p></header>
          <Compare towers={towers} units={units} />
        </section>
      )}
      <Tray />
    </div>
  );
}
