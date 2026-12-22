import { useCallback, useEffect, useRef, useState } from "react";
import { bySlug } from "../data/properties";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import LeaseLine from "./LeaseLine";

/** The order of the opening: contrast between neighbours, not the order of the portfolio. */
export const OPENING = ["silk-tower", "al-jawhara-tower", "salwa-tower", "pearl-tower-2", "downtown-tower", "shaikha-tower"];
const HOLD = 6200;

/** The first screen. Six towers, one after another, each opening through its own aperture. No loading screen, nothing to wait for. */
export default function Opening() {
  const { t, pick, href } = useI18n();
  const [on, setOn] = useState(0);
  const [ready, setReady] = useState(false); // the other photographs are fetched only after the page has loaded
  const [run, setRun] = useState(true);
  const root = useRef<HTMLElement>(null), busy = useRef(false), z = useRef(1);

  useEffect(() => {
    if (prefersReducedMotion()) setRun(false);
    const go = () => window.setTimeout(() => setReady(true), 900);
    if (document.readyState === "complete") { const id = go(); return () => clearTimeout(id); }
    addEventListener("load", go, { once: true }); return () => removeEventListener("load", go);
  }, []);

  const show = useCallback((i: number) => {
    const box = root.current; if (!box || busy.current) return;
    const el = box.querySelectorAll<HTMLElement>(".op-slide")[i], img = el?.querySelector("img"); if (!el || !img) return;
    const open = () => {
      setOn(i); el.style.zIndex = String(++z.current); el.style.visibility = "visible";
      if (prefersReducedMotion()) return;
      busy.current = true;
      const o = { p: 0 }, w = box.clientWidth, h = box.clientHeight, [cx, cy] = stages[OPENING[i]].scene.from;
      gsap.fromTo(img, { scale: 1.16 }, { scale: 1, duration: 3.4, ease: "expo.out" });
      gsap.to(o, { p: 1, duration: 1.7, ease: "expo.inOut", onUpdate: () => { el.style.clipPath = aperture(OPENING[i], o.p, w, h, cx, cy); }, onComplete: () => { el.style.clipPath = "none"; busy.current = false; } });
    };
    img.decode().then(open, open);
  }, []);

  useEffect(() => {
    if (!run || !ready) return;
    const id = window.setTimeout(() => { if (scrollY < innerHeight * 0.7 && !document.hidden) show((on + 1) % OPENING.length); else setRun((r) => r); }, HOLD);
    return () => clearTimeout(id);
  }, [on, run, ready, show]);

  const p = bySlug(OPENING[on])!;
  return (
    <section className="op" ref={root}>
      {OPENING.map((slug, i) => (
        <div className="op-slide" key={slug} aria-hidden={i !== on} style={i === 0 ? { visibility: "visible" } : undefined}>
          {(i === 0 || ready) && <Photo shot={slug === "salwa-tower" || slug === "shaikha-tower" ? stages[slug].hero.kind === "split" ? { id: "shaikha-tower/photo-crowns", focus: "50% 60%", m: "shaikha-tower/photo-skyline", mf: "50% 40%" } : stages[slug].hero : stages[slug].scene.main} fill={{ w: 100, h: 100 }} eager={i === 0} />}
        </div>
      ))}
      <div className="op-shade" />
      <div className="op-in">
        <h1 className="display op-h1"><span className="ln"><span className="ln-i">{t.home.h1a}</span></span> <span className="ln"><span className="ln-i">{t.home.h1b}</span></span></h1>
        <div className="op-now">
          <Go to={href(`/towers/${p.slug}`)} className="op-name"><span key={p.slug} className="swap">{pick(p.name)}, {pick(districts[p.district])}</span></Go>
          <div className="op-ticks" role="group" aria-label={t.map.select}>
            {OPENING.map((s, i) => <button key={s} type="button" aria-label={`${t.home.show}: ${pick(bySlug(s)!.name)}`} aria-pressed={i === on} onClick={() => { setReady(true); setRun(false); show(i); }} />)}
            <button type="button" className="op-run" onClick={() => setRun((r) => !r)}>{run ? t.home.pause : t.home.play}</button>
          </div>
        </div>
        <LeaseLine />
      </div>
    </section>
  );
}
