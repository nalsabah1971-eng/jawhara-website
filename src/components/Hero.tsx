import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { onIntroDone } from "../lib/intro";
import { asset } from "../lib/media";
import { setHandoff } from "../lib/transition";
import Picture from "./Picture";
import VideoLoop from "./VideoLoop";
import { Arrow } from "./Bits";

// Drone footage of the lead tower only (no interiors): media/instagram/edl.json > loops > al-jawhara-aerial.
const HERO_LOOP = "al-jawhara-aerial";

/**
 * Homepage hero. A centred headline, then the seven towers as a lineup of whole photographs: every image
 * keeps its own proportions (equal heights, natural widths), so no tower is cropped or squeezed.
 * Motion is soft and physical: copy rises out of a blur, the towers rise in a staggered wave, and on scroll
 * the lineup opens up while the headline recedes. Reduced motion: everything is simply in place.
 */
export default function Hero() {
  const { t, href, pick } = useI18n();
  // Sum of the image ratios sets how tall the row can be and still fit the width without cropping.
  const ratioSum = properties.reduce((s, p) => s + asset(p.media.hero).ratio, 0);

  const scope = useGsap<HTMLElement>(({ mm, reduced }) => {
    if (reduced) return;
    const soft = { autoAlpha: 0, y: 34, filter: "blur(12px)" };
    gsap.set(".ah-rise", soft);
    gsap.set(".ah-card", { autoAlpha: 0, y: 90, scale: 0.94, filter: "blur(8px)" });
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
      .to(".ah-rise", { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.25, stagger: 0.09, clearProps: "filter" }, 0)
      .to(".ah-card", { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.4, ease: "expo.out", stagger: { each: 0.07, from: "center" }, clearProps: "filter" }, 0.35);
    const off = onIntroDone(() => tl.play());

    mm.add(MQ.desktop, () => {
      // Scroll: the headline recedes, the lineup opens up and the outer towers drift a little faster.
      gsap.timeline({ scrollTrigger: { trigger: ".ahero", start: "top top", end: "bottom top", scrub: 0.8 } })
        .to(".ah-head", { y: -80, autoAlpha: 0, scale: 0.96, ease: "none" }, 0)
        .to(".ah-row", { scale: 1.08, y: -40, ease: "none" }, 0)
        .to(".ah-card", { y: (i: number) => -Math.abs(i - 3) * 18, ease: "none" }, 0);
    });
    return off;
  }, []);

  return (
    <section className="ahero" ref={scope} aria-labelledby="hero-title" style={{ ["--ratios" as string]: ratioSum } as CSSProperties}>
      <div className="ah-head">
        <p className="label ah-rise ah-eyebrow">{t.home.eyebrow}</p>
        <h1 id="hero-title" className="display ah-title">
          <span className="ah-rise">{t.home.h1a}</span>{" "}
          <span className="ah-rise"><em>{t.home.h1b}</em></span>{" "}
          <span className="ah-rise">{t.home.h1c}</span>
        </h1>
        <p className="lede ah-rise ah-lede">{t.home.lede}</p>
        <div className="ah-actions ah-rise">
          <button className="pill" onClick={() => scrollToEl("#collection")}>{t.home.sevenTitle}<Arrow /></button>
          <Link className="pill ghost" to={href("/leasing")}>{t.home.leaseCta}<Arrow /></Link>
        </div>
      </div>

      <ol className="ah-row">
        {properties.map((p, i) => {
          const a = asset(p.media.hero);
          return (
            <li key={p.slug} className="ah-card">
              <Link
                to={href(`/towers/${p.slug}`)}
                className="ah-link"
                onClick={(e) => setHandoff(e.currentTarget.querySelector(".pic"), p.media.hero)}
              >
                <span className="ah-img" style={{ aspectRatio: String(a.ratio) }}>
                  <Picture id={p.media.hero} fill eager sizes="20vw" alt="" />
                  {i === 0 && <VideoLoop name={HERO_LOOP} className="ah-vloop" />}
                </span>
                <span className="ah-cap">
                  <span className="num">{p.index}</span>
                  <span className="ah-name">{pick(p.name)}</span>
                  <span className="ah-district">{pick(districts[p.district])}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
