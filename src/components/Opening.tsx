import { useCallback, useEffect, useRef, useState } from "react";
import { bySlug } from "../data/properties";
import { districts } from "../data/site";
import type { Shot } from "../data/stages";
import { useI18n } from "../lib/i18n";
import { gsap, prefersReducedMotion } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import LeaseLine from "./LeaseLine";

/** The order of the opening. Every photograph shows its tower with the top in view and nothing written across it. */
export const OPENING: Array<{ slug: string; shot: Shot }> = [
  { slug: "al-jawhara-tower", shot: { id: "al-jawhara-tower/photo-avenue", focus: "58% 0%", mf: "58% 0%" } },
  { slug: "salwa-tower", shot: { id: "salwa-tower/photo-palms", focus: "50% 17%", mf: "50% 22%" } },
  { slug: "downtown-tower", shot: { id: "downtown-tower/photo-rooftop", focus: "50% 10%", mf: "50% 12%" } },
  { slug: "pearl-tower-1", shot: { id: "pearl-towers/photo-avenue", focus: "50% 0%", mf: "50% 0%" } },
  { slug: "shaikha-tower", shot: { id: "shaikha-tower/photo-crowns", focus: "42% 50%", mf: "41% 50%" } },
  { slug: "silk-tower", shot: { id: "silk-tower/photo-front", focus: "50% 0%", mf: "50% 0%" } },
  { slug: "pearl-tower-2", shot: { id: "pearl-towers/photo-dusk", focus: "50% 0%", mf: "50% 0%" } },
];
const HOLD = 6600;

/** The first screen: the words on paper, and beside them the seven towers, one after another, each rising over the one before it. No loading screen, nothing to wait for. */
export default function Opening() {
  const { t, pick, href, lang } = useI18n();
  const [on, setOn] = useState(0);
  const [ready, setReady] = useState(false); // the other photographs are fetched only after the page has loaded
  const [run, setRun] = useState(true);
  const root = useRef<HTMLElement>(null), pics = useRef<HTMLDivElement>(null), opening = useRef<gsap.core.Tween | null>(null), camera = useRef<Animation | null>(null), z = useRef(1), wanted = useRef(0), touch = useRef<[number, number] | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) setRun(false);
    const go = () => window.setTimeout(() => setReady(true), 900);
    if (document.readyState === "complete") { const id = go(); return () => clearTimeout(id); }
    addEventListener("load", go, { once: true }); return () => removeEventListener("load", go);
  }, []);
  useEffect(() => () => { opening.current?.kill(); }, []);

  const show = useCallback((i: number) => {
    const box = pics.current; if (!box || wanted.current === i) return;
    const el = box.querySelectorAll<HTMLElement>(".op-slide")[i], img = el?.querySelector("img"); if (!el || !img) return;
    wanted.current = i;
    const open = () => {
      if (wanted.current !== i) return; // another one was asked for while this photograph arrived
      opening.current?.progress(1);
      setOn(i); el.style.zIndex = String(++z.current); el.style.visibility = "visible";
      if (prefersReducedMotion()) return;
      const o = { p: 0 };
      // One slow movement of the camera, run by the browser itself so that nothing else on the page can make it stutter. It begins with the opening and is still settling when the next tower arrives.
      camera.current?.cancel();
      camera.current = img.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 9500, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "backwards" });
      opening.current = gsap.to(o, { p: 1, duration: 1.5, ease: "power3.inOut", onUpdate: () => { el.style.clipPath = `inset(${((1 - o.p) * 100).toFixed(2)}% 0 0 0)`; }, onComplete: () => { el.style.clipPath = "none"; } });
    };
    img.decode().then(open, open);
  }, []);

  useEffect(() => {
    if (!run || !ready) return;
    const id = window.setInterval(() => { if (scrollY < innerHeight * 0.7 && !document.hidden && !root.current?.querySelector(".lline :focus")) show((on + 1) % OPENING.length); }, HOLD);
    return () => clearInterval(id);
  }, [on, run, ready, show]);

  const choose = (i: number) => { setReady(true); setRun(false); show((i + OPENING.length) % OPENING.length); };
  const p = bySlug(OPENING[on].slug)!;
  return (
    <section className="op" ref={root}
      onTouchStart={(e) => { touch.current = (e.target as Element).closest("select, input") ? null : [e.touches[0].clientX, e.touches[0].clientY]; }}
      onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) choose(on + (dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1)); }}>
      <div className="op-text">
        <h1 className="display op-h1"><span className="ln"><span className="ln-i">{t.home.h1a}</span></span> <span className="ln"><span className="ln-i">{t.home.h1b}</span></span></h1>
        <div className="op-foot"><p className="op-lede">{t.home.lede}</p><LeaseLine /></div>
      </div>
      <div className="op-pics" ref={pics}>
        {OPENING.map(({ slug, shot }, i) => (
          <div className="op-slide" key={slug} aria-hidden={i !== on} style={i === 0 ? { visibility: "visible" } : undefined}>
            {(i === 0 || ready) && <Photo shot={shot} fill={{ w: 57, h: 86, mw: 100, mh: 52 }} eager={i === 0} />}
          </div>
        ))}
      </div>
      <div className="op-now">
        <Go to={href(`/towers/${p.slug}`)} className="op-name"><span key={p.slug} className="swap">{pick(p.name)}<span className="op-where">{lang === "ar" ? "، " : ", "}{pick(districts[p.district])}</span></span></Go>
        <div className="op-ticks" role="group" aria-label={t.map.select}>
          {OPENING.map(({ slug }, i) => <button key={slug} type="button" aria-label={`${t.home.show}: ${pick(bySlug(slug)!.name)}`} aria-pressed={i === on} onClick={() => choose(i)} />)}
          <button type="button" className="op-run" aria-label={run ? t.home.pause : t.home.play} onClick={() => setRun((r) => !r)}><svg viewBox="0 0 12 12" aria-hidden="true">{run ? <path d="M3.5 1.5v9M8.5 1.5v9" stroke="currentColor" strokeWidth="1.3" /> : <path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor" />}</svg></button>
        </div>
      </div>
    </section>
  );
}
