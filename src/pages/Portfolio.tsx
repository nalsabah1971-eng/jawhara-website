import { useEffect, useRef, useState } from "react";
import { properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import { stages } from "../data/stages";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, MQ, prefersReducedMotion, useGsap } from "../lib/motion";
import { useNeed } from "../lib/need";
import { settle } from "../lib/reveal";
import { useSeo } from "../lib/seo";
import BriefLine from "../components/BriefLine";
import Closing from "../components/Closing";
import Go from "../components/Go";
import Photo from "../components/Photo";

/** The index of the towers: seven names, and one window beside them that opens on whichever is under the pointer. */
export default function Portfolio() {
  const { t, pick, href, lang } = useI18n();
  const { need, setNeed, matches } = useNeed();
  const [on, setOn] = useState(0);
  const [ready, setReady] = useState(false);
  const win = useRef<HTMLDivElement>(null), z = useRef(1), shown = useRef(0);
  useSeo({ ...t.seo.portfolio, image: pub("/og/home.jpg") });
  useEffect(() => { const id = setTimeout(() => setReady(true), 700); return () => clearTimeout(id); }, []);

  useEffect(() => {
    if (shown.current === on) return; shown.current = on;
    const box = win.current, el = box?.children[on] as HTMLElement | undefined; if (!box || !el || !box.clientWidth) return;
    el.style.zIndex = String(++z.current); el.style.visibility = "visible";
    if (prefersReducedMotion()) return;
    const o = { p: 0.04 }, [cx, cy] = [0.5, 0.45], slug = properties[on].slug;
    const tw = gsap.to(o, { p: 1, duration: 0.95, ease: "expo.inOut", onUpdate: () => { el.style.clipPath = aperture(slug, o.p, box.clientWidth, box.clientHeight, cx, cy); }, onComplete: () => { el.style.clipPath = "none"; } });
    return () => { tw.progress(1); };
  }, [on]);

  const scope = useGsap<HTMLDivElement>(({ mm }) => { mm.add(MQ.motion, () => settle(".closing-in > *")); }, [lang]);
  return (
    <div ref={scope}>
      <section className="idx">
        <div className="idx-win" aria-hidden="true"><div ref={win}>{properties.map((p, i) => <div key={p.slug} style={i === 0 ? { visibility: "visible" } : undefined}>{(i === 0 || ready) && <Photo shot={{ ...stages[p.slug].scene.main, m: undefined, mf: undefined, id: stages[p.slug].scene.main.m ?? stages[p.slug].scene.main.id, focus: stages[p.slug].scene.main.mf ?? stages[p.slug].scene.main.focus }} fill={{ w: 40, h: 100, mw: 1, mh: 1 }} eager={i === 0} alt="" />}</div>)}</div></div>
        <div className="idx-main">
          <header className="idx-head">
            <h1>{t.portfolio.title}</h1>
            <BriefLine need={need} onNeed={setNeed} />
            <p aria-live="polite">{matches.length ? t.portfolio.count(matches.length) : t.portfolio.noMatch}</p>
          </header>
          <ul className="idx-list">
            {properties.map((p, i) => {
              const s = stages[p.slug], off = !matches.includes(p), m = s.scene.main;
              return (
                <li key={p.slug} className={`${off ? "is-off" : ""} ${i === on ? "is-on" : ""}`} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }}>
                  <Go to={href(`/towers/${p.slug}`)} onFocus={() => setOn(i)}>
                    <span className="idx-pic"><Photo shot={{ id: m.m ?? m.id, focus: "50% 35%" }} fill={{ w: 1, h: 1, mw: 100, mh: 60 }} alt="" /></span>
                    <span className="display idx-name"><span className="ln"><span className="ln-i">{pick(s.name)}</span></span></span>
                    <span className="idx-info"><span>{pick(districts[p.district])}</span><span>{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</span></span>
                  </Go>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <Closing />
    </div>
  );
}
