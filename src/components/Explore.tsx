import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { View } from "../data/stages";
import { views as names } from "../data/views";
import { useI18n } from "../lib/i18n";
import { asset, pub, srcset } from "../lib/media";
import gsap from "gsap";
import { prefersReducedMotion } from "../lib/motion";
import { track } from "../lib/track";
import Lightbox from "./Lightbox";
import Photo from "./Photo";
import { Arrow } from "./Bits";

/**
 * Walk around a tower, and into it. Every step is a photograph taken from that place, shown whole. Outside, the next view
 * slides open over the last one; going in, a doorway opens and the street moves past. Buttons, arrow keys on them, or a swipe.
 */
export default function Explore({ slug, views }: { slug: string; views: View[] }) {
  const { t, pick, lang } = useI18n(), x = t.tower;
  const [on, setOn] = useState(0), [seen, setSeen] = useState<number[]>([0]), [zoom, setZoom] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null), z = useRef(1), wanted = useRef(0), shown = useRef(0), tween = useRef<gsap.core.Tween | null>(null), touch = useRef<[number, number] | null>(null), opener = useRef<HTMLElement | null>(null);
  const ids = views.map((v) => v.id), outside = views.filter((v) => !v.inside), inside = views.filter((v) => v.inside), groups = views[0].inside ? [inside, outside] : [outside, inside];
  useEffect(() => () => { tween.current?.kill(); }, []);

  const open = useCallback((i: number) => {
    const b = box.current; if (!b || wanted.current !== i || shown.current === i) return;
    const side = (i > shown.current ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1), el = b.children[i] as HTMLElement, from = b.children[shown.current] as HTMLElement, enter = !!views[i].inside && !views[shown.current].inside;
    tween.current?.progress(1); shown.current = i; setOn(i);
    el.style.zIndex = String(++z.current); el.style.visibility = "visible";
    const done = () => { el.style.clipPath = "none"; gsap.set([el.firstElementChild, from.firstElementChild], { clearProps: "transform" }); [...b.children].forEach((c, k) => { if (k !== i) (c as HTMLElement).style.visibility = "hidden"; }); };
    if (prefersReducedMotion()) { done(); return; }
    const o = { p: 0 };
    tween.current = gsap.to(o, { p: 1, duration: enter ? 1.15 : 0.85, ease: enter ? "power3.inOut" : "power3.inOut", onComplete: done, onUpdate: () => {
      const p = o.p, q = ((1 - p) * 50).toFixed(2);
      el.style.clipPath = enter ? `inset(${((1 - p) * 38).toFixed(2)}% ${q}% ${((1 - p) * 8).toFixed(2)}% ${q}%)` : side > 0 ? `inset(0 0 0 ${((1 - p) * 100).toFixed(2)}%)` : `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;
      (el.firstElementChild as HTMLElement).style.transform = `scale(${(enter ? 0.86 + 0.14 * p : 1.04 - 0.04 * p).toFixed(4)})`;
      if (enter) (from.firstElementChild as HTMLElement).style.transform = `scale(${(1 + 0.5 * p).toFixed(4)})`;
    } });
  }, [views]);

  const go = (i: number) => { const k = (i + views.length) % views.length; if (k === wanted.current) return; wanted.current = k; setSeen((s) => (s.includes(k) ? s : [...s, k])); track("tower_view", { tower: slug, view: views[k].at }); };
  useEffect(() => { // the photograph is in the page now: open it as soon as it is decoded
    const i = seen.at(-1)!, img = box.current?.children[i]?.querySelector("img"); if (!img || i === shown.current) return;
    const f = () => open(i); img.decode().then(f, f);
  }, [seen, open]);
  const choose = (i: number) => { go(i); const k = (i + views.length) % views.length; if (seen.includes(k)) open(k); };
  useEffect(() => { // the chosen thumbnail stays in sight, without moving the page
    const r = rail.current, el = r?.querySelector<HTMLElement>('[aria-current="true"]'); if (!r || !el || r.scrollWidth <= r.clientWidth) return;
    const a = el.getBoundingClientRect(), c = r.getBoundingClientRect(); r.scrollBy({ left: a.left + a.width / 2 - c.left - c.width / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [on]);

  const v = views[on], a = asset(v.id), num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en");
  return (
    <section className="ex" aria-labelledby="ex-h">
      <div className="ex-stage" ref={box}
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) choose(on + (dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1)); }}>
        {views.map((w, i) => {
          const r = asset(w.id).ratio;
          return (
            <div className="ex-l" key={w.id} aria-hidden={i !== on} style={i === 0 ? { visibility: "visible" } : undefined}>
              <div>{(i === 0 || seen.includes(i)) && <button type="button" tabIndex={i === on ? 0 : -1} className="ex-pic" aria-label={`${x.open}: ${pick(asset(w.id).alt)}`} onClick={(e) => { opener.current = e.currentTarget; setZoom(i); }}>
                <Photo shot={w.id} style={{ aspectRatio: "auto", backgroundColor: "transparent" }} sizes={`(min-width: 900px) min(62vw, ${Math.round(88 * r)}vh), min(100vw, ${Math.round(66 * r)}vh)`} eager={i !== 0} />
              </button>}</div>
            </div>
          );
        })}
      </div>
      <div className="ex-side">
        <h2 id="ex-h" className="ex-h">{inside.length ? x.exploreIn : x.explore}</h2>
        <div className="ex-now" aria-live="polite"><p className="display ex-at"><span key={v.id} className="swap">{pick(names[v.at])}</span></p><p>{pick(a.alt)}</p></div>
        <div className="ex-rail" ref={rail}>
          {groups.map((g) => g.length > 0 && (
            <div key={g[0].id} role="group" aria-label={g[0].inside ? x.interior : x.exterior}>
              <p aria-hidden="true">{g[0].inside ? x.interior : x.exterior}</p>
              <ul>{g.map((w) => { const i = views.indexOf(w), m = asset(w.id); return (
                <li key={w.id}><button type="button" aria-current={i === on} aria-label={pick(names[w.at])} title={pick(names[w.at])} onClick={() => choose(i)}><picture style={{ backgroundColor: m.color } as CSSProperties}><source type="image/avif" srcSet={srcset(m, "avif")} sizes="64px" /><img src={`${pub(m.base)}-480.webp`} alt="" loading="lazy" width={64} height={84} draggable={false} /></picture></button></li>
              ); })}</ul>
            </div>
          ))}
        </div>
        <div className="ex-ctl"><bdi className="num">{num(on + 1)} / {num(views.length)}</bdi>
          <div className="lb-ctl"><button type="button" aria-label={x.prevPhoto} onClick={() => choose(on - 1)}><span className="is-back"><Arrow /></span></button><button type="button" aria-label={x.nextPhoto} onClick={() => choose(on + 1)}><Arrow /></button></div></div>
      </div>
      <Lightbox ids={ids} open={zoom} onClose={() => { setZoom(null); opener.current?.focus({ preventScroll: true }); }} />
    </section>
  );
}
