import { useCallback, useEffect, useRef, useState } from "react";
import { bySlug } from "../data/properties";
import { stages, type Shot } from "../data/stages";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { prefersReducedMotion } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import Finder from "./Finder";
import { site } from "../data/site";
import { useNeed } from "../lib/need";
import { useNeedMessage } from "../lib/need-message";
import { waLink } from "../lib/wa";
import { Ltr } from "./Bits";

/**
 * The order of the opening: contrast between neighbours, not the order of the portfolio.
 * `near` enlarges a photograph a little from the side of the text, which moves the building (and its sign) clear of the headline on wide screens.
 */
export const OPENING: Array<{ slug: string; shot: Shot; near: number }> = [
  { slug: "shaikha-tower", shot: { id: "shaikha-tower/photo-crowns", focus: "50% 50%", m: "shaikha-tower/photo-skyline", mf: "50% 0%" }, near: 1.16 },
  { slug: "al-jawhara-tower", shot: stages["al-jawhara-tower"].scene.main, near: 1.14 },
  { slug: "salwa-tower", shot: { id: "salwa-tower/ig-aerial-signage", focus: "50% 0%", m: "riwaq/salwa-tower", mf: "44% 0%" }, near: 1.2 },
  { slug: "silk-tower", shot: stages["silk-tower"].scene.main, near: 1.12 },
  { slug: "downtown-tower", shot: stages["downtown-tower"].scene.main, near: 1.12 },
  { slug: "pearl-tower-1", shot: { id: "pearl-towers/photo-dusk", focus: "50% 0%", m: "riwaq/pearl-tower-1", mf: "60% 0%" }, near: 1.12 },
];
const HOLD = 5200;

/** The first screen. Six towers, one after another, each opening through its own aperture. No loading screen, nothing to wait for. */
export default function Opening() {
  const { t, pick, href, lang } = useI18n();
  const [on, setOn] = useState(0);
  const [ready, setReady] = useState(false); // the other photographs are fetched only after the page has loaded
  const [run, setRun] = useState(true);
  const root = useRef<HTMLElement>(null), opening = useRef<Animation | null>(null), camera = useRef<Animation | null>(null), z = useRef(1), wanted = useRef(0), touch = useRef<[number, number] | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) setRun(false);
    const go = () => window.setTimeout(() => setReady(true), 900);
    if (document.readyState === "complete") { const id = go(); return () => clearTimeout(id); }
    addEventListener("load", go, { once: true }); return () => removeEventListener("load", go);
  }, []);
  useEffect(() => () => { opening.current?.cancel(); }, []);

  const show = useCallback((i: number) => {
    const box = root.current; if (!box || wanted.current === i) return;
    const el = box.querySelectorAll<HTMLElement>(".op-slide")[i], img = el?.querySelector("img"); if (!el || !img) return;
    wanted.current = i;
    const open = () => {
      if (wanted.current !== i) return; // another one was asked for while this photograph arrived
      opening.current?.finish();
      setOn(i); el.style.zIndex = String(++z.current); el.style.visibility = "visible";
      if (prefersReducedMotion()) return;
      const w = box.clientWidth, h = box.clientHeight, [cx, cy] = stages[OPENING[i].slug].scene.from;
      // One slow movement of the camera, run by the browser itself so that nothing else on the page can make it stutter. It begins with the opening and is still settling when the next tower arrives.
      camera.current?.cancel();
      camera.current = img.animate([{ transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 6500, easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)", fill: "backwards" });
      opening.current = el.animate([{ clipPath: aperture(OPENING[i].slug, 0.02, w, h, cx, cy) }, { clipPath: aperture(OPENING[i].slug, 1, w, h, cx, cy) }], { duration: 950, easing: "cubic-bezier(0.65, 0, 0.15, 1)" });
    };
    img.decode().then(open, open);
  }, []);

  useEffect(() => {
    if (!run || !ready) return;
    const id = window.setInterval(() => { if (scrollY < innerHeight * 0.7 && !document.hidden && !root.current?.querySelector(".find :focus")) show((on + 1) % OPENING.length); }, HOLD);
    return () => clearInterval(id);
  }, [on, run, ready, show]);

  const choose = (i: number) => { setReady(true); setRun(false); show((i + OPENING.length) % OPENING.length); };
  const p = bySlug(OPENING[on].slug)!, { need } = useNeed(), wa = waLink(useNeedMessage(need));
  return (
    <section className="op" ref={root}
      onTouchStart={(e) => { touch.current = (e.target as Element).closest("select, input") ? null : [e.touches[0].clientX, e.touches[0].clientY]; }}
      onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) choose(on + (dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1)); }}>
      {OPENING.map(({ slug, shot, near }, i) => (
        <div className="op-slide" key={slug} aria-hidden={i !== on} style={{ "--near": near, ...(i === 0 ? { visibility: "visible" } : {}) } as React.CSSProperties}>
          <div className="op-cam">{(i === 0 || ready) && <Photo shot={shot} fill={{ w: 100, h: 100 }} eager={i === 0} />}</div>
        </div>
      ))}
      <div className="op-shade" />
      <div className="op-in">
        <h1 className="display op-h1"><span className="ln"><span className="ln-i">{t.home.h1a}</span></span> <span className="ln"><span className="ln-i">{t.home.h1b}</span></span></h1>
        <div className="op-say">
          <p>{t.home.lede}</p>
          <p className="op-direct"><a className="ulink" href={site.phone.href}><Ltr>{site.phone.display}</Ltr></a>{site.whatsapp.enabled && <a className="ulink" href={wa} target="_blank" rel="noopener noreferrer">{t.home.leaseWa}</a>}</p>
        </div>
        <div className="op-now">
          <Go to={href(`/towers/${p.slug}`)} className="op-name"><span key={p.slug} className="swap"><span className="op-where">{t.home.inTower} </span>{pick(p.name)}</span></Go>
          <div className="op-ticks" role="group" aria-label={t.map.select}>
            {OPENING.map(({ slug }, i) => <button key={slug} type="button" aria-label={`${t.home.show}: ${pick(bySlug(slug)!.name)}`} aria-pressed={i === on} onClick={() => choose(i)} />)}
            <button type="button" className="op-run" aria-label={run ? t.home.pause : t.home.play} onClick={() => setRun((r) => !r)}><svg viewBox="0 0 12 12" aria-hidden="true">{run ? <path d="M3.5 1.5v9M8.5 1.5v9" stroke="currentColor" strokeWidth="1.3" /> : <path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor" />}</svg></button>
          </div>
        </div>
        <Finder />
      </div>
    </section>
  );
}
