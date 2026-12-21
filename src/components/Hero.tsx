import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, scrollToEl, useGsap } from "../lib/motion";
import { onIntroDone } from "../lib/intro";
import { asset, src } from "../lib/media";
import { setHandoff } from "../lib/transition";
import Picture from "./Picture";
import { Arrow, Words } from "./Bits";
import type { GlassState } from "./GlassImage";

const GlassImage = lazy(() => import("./GlassImage"));

// Sliver heights are a composition, not data: they do not represent the real towers' heights.
const RISE = [1, 0.8, 0.9, 0.7, 0.76, 0.94, 0.64];

function canWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

export default function Hero() {
  const { t, href, pick } = useI18n();
  const glass = useMemo<GlassState>(() => ({ clear: 0 }), []);
  const [webgl, setWebgl] = useState(false);
  const lead = properties[0];
  const leadAsset = asset(lead.media.hero);

  useEffect(() => {
    // Only spend a WebGL context on capable, wide, motion-tolerant devices.
    const ok = window.matchMedia(MQ.desktop).matches && canWebGL();
    setWebgl(ok);
    if (!ok) glass.clear = 1;
  }, [glass]);

  const scope = useGsap<HTMLElement>(({ mm, reduced }) => {
    if (reduced) { glass.clear = 1; return; }
    gsap.set(".hero-slit-in", { clipPath: "inset(100% 0 0 0)" });
    gsap.set(".hero-slit-tag", { autoAlpha: 0 });
    gsap.set(".hero h1 .wi", { yPercent: 115 });
    gsap.set(".hero-fade", { autoAlpha: 0, y: 18 });
    gsap.set(".hero-datum", { scaleX: 0 });
    const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
      .to(".hero-datum", { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0)
      .to(".hero-slit-in", { clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "expo.inOut", stagger: 0.07 }, 0.05)
      .to(".hero-slit-tag", { autoAlpha: 1, duration: 0.6, stagger: 0.05 }, 1.1)
      .to(".hero h1 .wi", { yPercent: 0, duration: 1.1, stagger: 0.07 }, 0.25)
      .to(glass, { clear: 1, duration: 2.2, ease: "power3.inOut" }, 0.5)
      .to(".hero-fade", { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.9);
    const off = onIntroDone(() => tl.play());

    mm.add(MQ.desktop, () => {
      // Leaving the lobby: the glass flutes again and the skyline sinks behind the datum.
      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } })
        .fromTo(glass, { clear: 1 }, { clear: 0.25, ease: "none", immediateRender: false }, 0)
        .to(".hero-slit-in .pic", { yPercent: 7, ease: "none" }, 0)
        .to(".hero-copy", { yPercent: -14, ease: "none" }, 0);
    });
    return off;
  }, []);

  return (
    <section className="hero" ref={scope} aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="label hero-fade">{t.home.eyebrow}</p>
        <h1 id="hero-title" className="display">
          <span className="hero-line"><Words text={t.home.h1a} /></span>
          <span className="hero-line"><em><Words text={t.home.h1b} /></em></span>
          <span className="hero-line"><Words text={t.home.h1c} /></span>
        </h1>
        <p className="lede hero-fade">{t.home.lede}</p>
        <div className="hero-actions hero-fade">
          <button className="btn" onClick={() => scrollToEl("#collection")}>{t.home.sevenTitle}<Arrow /></button>
          <Link className="btn ghost" to={href("/leasing")}>{t.home.leaseCta}<Arrow /></Link>
        </div>
      </div>

      <div className="hero-sky">
        <ol className="hero-slits">
          {properties.map((p, i) => (
            <li key={p.slug} className={`hero-slit ${i === 0 ? "is-lead" : ""}`} style={{ ["--rise" as string]: RISE[i] }}>
              <Link
                to={href(`/towers/${p.slug}`)}
                className="hero-slit-link"
                onClick={(e) => setHandoff(e.currentTarget.querySelector(".pic"), p.media.hero)}
                aria-label={pick(p.name)}
              >
                <span className="hero-slit-in">
                  <Picture id={p.media.hero} fill eager={i < 3} sizes={i === 0 ? "(min-width: 900px) 22vw, 30vw" : "(min-width: 900px) 12vw, 14vw"} alt="" />
                  {i === 0 && webgl && (
                    <Suspense fallback={null}>
                      <GlassImage src={src(leadAsset, 800)} focus={(leadAsset.focus ?? [0.5, 0.5]) as [number, number]} state={glass} />
                    </Suspense>
                  )}
                </span>
                <span className="hero-slit-tag"><span className="num">{p.index}</span><span className="hero-slit-name">{pick(p.name)}</span></span>
              </Link>
            </li>
          ))}
        </ol>
        <span className="hero-datum" aria-hidden="true" />
      </div>
      <span className="hero-scroll label bare hero-fade" aria-hidden="true">{t.home.scroll}</span>
    </section>
  );
}
