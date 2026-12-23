import { useEffect } from "react";
import type { Landing as L } from "../data/landings";
import { bySlug } from "../data/properties";
import { site } from "../data/site";
import { stages } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { MQ, scrollToEl, useGsap } from "../lib/motion";
import { currentNeed, setNeed, towersFor, NONE } from "../lib/need";
import { settle, unveil } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import EnquiryForm from "../components/EnquiryForm";
import Go from "../components/Go";
import Hits from "../components/Hits";
import LeaseLine from "../components/LeaseLine";
import Photo from "../components/Photo";
import { Line, Ltr } from "../components/Bits";
import { figures } from "../stage/towers";
import { useStage } from "../stage/useStage";

const answered = new Set<string>(); // a visitor who has since changed the sentence keeps the change when coming back

export default function Landing({ landing: l }: { landing: L }) {
  const { t, pick, href, lang } = useI18n();
  const towers = towersFor({ ...NONE, ...l.need }), url = site.url + href(`/${l.slug}`);
  useSeo({
    ...pick(l.seo), image: pub("/og/home.jpg"),
    jsonLd: { "@context": "https://schema.org", "@graph": [
      { "@type": "CollectionPage", "@id": url, url, name: pick(l.h1), description: pick(l.seo).description, inLanguage: lang, mainEntity: { "@type": "ItemList", itemListElement: towers.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: pick(p.name), url: site.url + href(`/towers/${p.slug}`) })) } },
      { "@type": "BreadcrumbList", itemListElement: [[pick(site.shortName), "/"], [pick(l.h1), `/${l.slug}`]].map(([name, path], k) => ({ "@type": "ListItem", position: k + 1, name, item: site.url + href(path) })) },
    ] },
  });
  useEffect(() => {
    if (answered.has(l.slug)) return; answered.add(l.slug);
    const q = new URLSearchParams(window.location.search);
    if (!["space", "district", "area"].some((k) => q.has(k))) setNeed({ ...NONE, area: currentNeed().area, ...l.need });
  }, [l]);
  useStage({ from: { shot: "band", match: towers.map((p) => p.slug) }, pace: "slow" }, [l.slug]);
  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      settle(".lp-body > div, .enq-head > *"); unveil(".lp-list .lp-pic");
    });
  }, [lang, l.slug]);
  return (
    <div ref={scope}>
      <header className="band sees" data-place="landing">
        <div className="band-in">
          <h1 className="display lp-h1"><Line>{pick(l.h1)}</Line></h1>
          <p className="lead">{pick(l.lead)}</p>
          <LeaseLine preset={l.need} />
        </div>
        <Hits>{figures.map(({ slug }) => <Go key={slug} tabIndex={-1} to={href(`/towers/${slug}`)} aria-label={`${t.home.enter}: ${pick(bySlug(slug)!.name)}`}><span>{pick(stages[slug].name)}</span></Go>)}</Hits>
      </header>
      <div className="ground">
      <section className="lp wrap" aria-labelledby="lp-h">
        <h2 id="lp-h" className="display h2">{t.landing.towers}</h2>
        <ul className="lp-list" style={{ "--n": towers.length === 7 ? 4 : towers.length } as React.CSSProperties}>
          {towers.map((p) => {
            const m = stages[p.slug].scene.main;
            return (
              <li key={p.slug}><Go to={href(`/towers/${p.slug}`)}>
                <span className="lp-pic"><Photo shot={{ id: m.m ?? m.id, focus: m.mf ?? m.focus }} fill={{ w: towers.length > 4 ? 25 : 46, h: 60, mw: 100, mh: 58 }} alt="" /></span>
                <span className="display lp-name">{pick(p.name)}</span><span>{pick(p.address)}</span><span className="muted">{[...pick(p.spec.building), ...pick(p.spec.services)].slice(0, 3).join(lang === "ar" ? "، " : ", ")}</span>
              </Go></li>
            );
          })}
        </ul>
        <div className="lp-body">{pick(l.body).map(([h, b]) => <div key={h}><h3>{h}</h3><p>{b}</p></div>)}</div>
      </section>
      <section className="enq" id="brief" aria-labelledby="brief-h">
        <div className="wrap enq-in">
          <div className="enq-head">
            <h2 id="brief-h" className="display h2">{t.leasing.brief}</h2><p>{t.leasing.inventoryNote}</p>
            <p className="direct"><a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a><button type="button" className="ulink" onClick={() => scrollToEl("#main")}>{t.footer.top}</button></p>
          </div>
          <EnquiryForm />
        </div>
      </section>
      </div>
    </div>
  );
}
