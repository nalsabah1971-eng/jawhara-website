import { useMemo, useState } from "react";
import { properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, MQ, useGsap } from "../lib/motion";
import { lines, rise, riseOnScroll } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import BriefLine from "../components/BriefLine";
import Colonnade from "../components/Colonnade";
import Go from "../components/Go";
import { Line } from "../components/Bits";

export default function Portfolio() {
  const { t, pick, href, lang } = useI18n();
  const [space, setSpace] = useState<SpaceType | "">("");
  const [district, setDistrict] = useState<District | "">("");
  useSeo({ ...t.seo.portfolio, image: pub("/og/home.jpg") });
  const shown = useMemo(() => properties.filter((p) => (!space || p.spaceTypes.includes(space)) && (!district || p.district === district)).map((p) => p.slug), [space, district]);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      lines(".page-h1 .ln-i", { delay: 0.1 }); rise(".pf-head > :not(h1)", { delay: 0.3 });
      gsap.fromTo(".bay-tower", { yPercent: 60 }, { yPercent: 0, duration: 1.3, ease: "power4.out", stagger: 0.06, delay: 0.2, clearProps: "transform" });
      riseOnScroll(".glance > *");
    });
  }, [lang]);

  return (
    <div ref={scope} className="page">
      <section className="pf">
        <header className="pf-head wrap">
          <h1 className="display page-h1"><Line>{t.portfolio.title}</Line></h1>
          <BriefLine space={space} district={district} onSpace={setSpace} onDistrict={setDistrict} />
          <p className="pf-count" aria-live="polite">{shown.length ? t.portfolio.count(shown.length) : t.portfolio.noMatch}</p>
        </header>
        <Colonnade shown={shown} eager />
      </section>
      <section className="glance section wrap" aria-labelledby="gl-h">
        <h2 id="gl-h" className="display tw-h">{t.portfolio.glance}</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th scope="col">{t.portfolio.tower}</th><th scope="col">{t.portfolio.street}</th><th scope="col">{t.tower.spaces}</th></tr></thead>
            <tbody>
              {properties.map((p) => (
                <tr key={p.slug} className={shown.includes(p.slug) ? "" : "is-off"}>
                  <th scope="row"><Go className="ulink" to={href(`/towers/${p.slug}`)}>{pick(p.name)}</Go><span>{pick(districts[p.district])}</span></th>
                  <td>{pick(p.address)}</td>
                  <td>{p.spaceTypes.map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
