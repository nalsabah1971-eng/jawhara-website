import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import type { District } from "../data/types";
import { useI18n } from "../lib/i18n";
import { Flip, gsap, MQ, ScrollTrigger, useGsap, useMotion } from "../lib/motion";
import { riseIn, wordsIn } from "../lib/apple";
import { useSeo } from "../lib/seo";
import { setHandoff } from "../lib/transition";
import Picture from "../components/Picture";
import { Arrow, Words } from "../components/Bits";

export default function Portfolio() {
  const { t, pick, href, lang } = useI18n();
  const { reduced } = useMotion();
  const [district, setDistrict] = useState<District | "all">("all");
  const flip = useRef<Flip.FlipState | null>(null);
  useSeo(t.seo.portfolio);

  const scope = useGsap<HTMLDivElement>(({ mm }) => {
    mm.add(MQ.motion, () => {
      wordsIn(".ph-title .wi", { delay: 0.1 });
      riseIn(".ph-head > :not(h1), .ph > :not(h1):not(.ph-title)", { delay: 0.35 });
      riseIn(".idx-row", { delay: 0.35, stagger: 0.07 });
    });
  }, [lang]);

  function choose(d: District | "all") {
    if (!reduced && scope.current) flip.current = Flip.getState(scope.current.querySelectorAll(".idx-row"));
    setDistrict(d);
  }
  // Rows glide to their new places; rows that leave fold away (GSAP Flip).
  useLayoutEffect(() => {
    if (!flip.current) return;
    const state = flip.current; flip.current = null;
    Flip.from(state, {
      duration: 0.8, ease: "expo.inOut", absolute: true, nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [district]);

  const shown = properties.filter((p) => district === "all" || p.district === district);

  return (
    <div ref={scope} className="page">
      <header className="ph wrap">
        <p className="label">{t.portfolio.count(7)}</p>
        <h1 className="display ph-title"><Words text={t.portfolio.title} /></h1>
        <p className="lede">{t.portfolio.lede}</p>
      </header>

      <div className="wrap idx-bar">
        <div className="seg" role="group" aria-label={t.tower.district}>
          {(["all", "qibla", "sharq"] as const).map((d) => (
            <button key={d} className={`chip ${district === d ? "is-on" : ""}`} aria-pressed={district === d} onClick={() => choose(d)}>
              {d === "all" ? t.portfolio.all : pick(districts[d])}
            </button>
          ))}
        </div>
        <p className="muted num" aria-live="polite">{t.portfolio.count(shown.length)}</p>
      </div>

      <ol className="idx wrap">
        {properties.map((p) => (
          <li key={p.slug} className="idx-row" data-flip-id={p.slug} hidden={!shown.includes(p)}>
            <Link to={href(`/towers/${p.slug}`)} className="idx-link" onClick={(e) => setHandoff(e.currentTarget.querySelector(".idx-img"), p.media.hero)}>
              <span className="idx-num num">{p.index}</span>
              <span className="idx-img"><Picture id={p.media.hero} fill sizes="(min-width: 900px) 16vw, 28vw" alt="" /></span>
              <span className="idx-name display">{pick(p.name)}</span>
              <span className="idx-meta">
                <span className="label bare">{pick(districts[p.district])}</span>
                <span className="muted">{pick(p.propertyType)}</span>
              </span>
              <span className="idx-go"><span className="sr-only">{t.portfolio.view}</span><Arrow /></span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
