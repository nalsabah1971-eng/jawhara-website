import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { bySlug, properties } from "../data/properties";
import { stages } from "../data/stages";
import { districts, spaceTypeLabels } from "../data/site";
import type { District } from "../data/types";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, prefersReducedMotion } from "../lib/motion";
import city from "../data/city.json";
import Ask from "./Ask";
import Go from "./Go";
import Bay from "./Bay";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { Arrow } from "./Bits";

let kept = "al-jawhara-tower"; // the tower chosen on the plan, for a change of language
type View = "both" | District | "tower";
type Spot = { at: number[]; exact: boolean; shape: string };
export const spots = city.towers as Record<string, Spot>;
/** Ground each view has to show, in metres: centre x, centre y, width, height. Room for the standing towers is added in pixels. */
/** Where a name goes when the towers stand close together. */
const SIDE: Record<string, string> = { "al-jawhara-tower": "is-beside", "shaikha-tower": "is-beside", "pearl-tower-1": "is-right", "pearl-tower-2": "is-left" };
/** The two Pearls stand wall to wall, and their positions are approximate: on the plan their marks are drawn this many pixels apart, so that each can be pressed. */
const APART: Record<string, [number, number]> = { "pearl-tower-1": [12, 36], "pearl-tower-2": [-34, 8] };
const VIEWS: Record<"both" | District, number[]> = { both: [1980, 1387, 3500, 600], qibla: [992, 1392, 660, 590], sharq: [3212, 1387, 520, 600] };

/**
 * Kuwait City in plan (tools/city_map.py): real buildings, streets and coastline. Each tower is marked by a cut stone, the
 * jewel of the company's name. The list and the plan move together: choosing a tower in either raises its photograph.
 * With `tower` it is the quiet version on a tower's own page.
 */
export default function CityMap({ tower }: { tower?: string }) {
  const { t, pick, href, lang } = useI18n();
  const [active, setActive] = useState(tower ?? kept);
  const [view, setView] = useState<View>(tower ? "tower" : "both");
  const frame = useRef<HTMLDivElement>(null), plan = useRef<HTMLDivElement>(null);
  const cam = useRef({ x: 0, y: 0, k: 0, base: 1 });
  const p = bySlug(active)!;
  useEffect(() => { if (!tower) kept = active; }, [active, tower]);

  const draw = useCallback(() => {
    const { x, y, k, base } = cam.current;
    plan.current!.style.transform = `translate(${x}px, ${y}px) scale(${k / base})`;
    frame.current!.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const [u, v] = el.dataset.at!.split(",").map(Number), [dx, dy] = APART[el.dataset.slug ?? ""] ?? [0, 0];
      el.style.transform = `translate(${x + u * k + dx}px, ${y + v * k + dy}px)`;
    });
  }, []);
  /** Lay the plan out at its final size, so it is always drawn sharp; the movement itself is only a transform. */
  const settle = useCallback(() => {
    const c = cam.current; c.base = c.k;
    plan.current!.style.width = `${city.w * c.k}px`; plan.current!.style.height = `${city.h * c.k}px`;
    draw();
  }, [draw]);

  useLayoutEffect(() => {
    const el = frame.current!;
    const aim = () => {
      const W = el.clientWidth, H = el.clientHeight;
      const [head, foot] = tower ? [40, 40] : W >= 700 ? [215, 60] : [165, 80]; // room for the raised photograph, and for names below
      const [cx, cy, w, h] = view === "tower" ? [spots[tower!].at[0], spots[tower!].at[1], 900, 300] : VIEWS[view === "both" && W < 700 ? "qibla" : view];
      const k = Math.max(Math.min(W / w, (H - head - foot) / h), W / city.w, H / city.h);
      const hold = (v: number, size: number, box: number) => Math.min(0, Math.max(box - size, v)); // the plan always fills the frame
      return { k, x: hold(W / 2 - cx * k, city.w * k, W), y: hold((head + H - foot) / 2 - cy * k, city.h * k, H) };
    };
    const c = cam.current;
    if (!c.k || prefersReducedMotion()) { Object.assign(c, aim()); settle(); }
    else gsap.to(c, { ...aim(), duration: 1.15, ease: "power3.inOut", overwrite: true, onUpdate: draw, onComplete: settle });
    let first = true;
    const ro = new ResizeObserver(() => { if (first) { first = false; return; } gsap.killTweensOf(c); Object.assign(c, aim()); settle(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, tower, draw, settle]);
  useLayoutEffect(() => () => { gsap.killTweensOf(cam.current); }, []);

  const show = (v: "both" | District) => { setView(v); if (v !== "both" && p.district !== v) setActive(properties.find((x) => x.district === v)!.slug); };
  const choose = (slug: string) => { setActive(slug); if (view !== "both") setView(bySlug(slug)!.district); };
  const comma = lang === "ar" ? "، " : ", ";

  return (
    <div className={`city view-${view} ${tower ? "is-quiet" : ""}`}>
      <div className="city-frame" ref={frame} dir="ltr">
        <div className="city-plan" ref={plan} aria-hidden="true">
          <img src={pub("/media/map/plan.svg")} alt="" loading="lazy" decoding="async" draggable={false} />
          <svg viewBox={`0 0 ${city.w} ${city.h}`}>{Object.entries(spots).map(([slug, s]) => s.shape && <path key={slug} d={s.shape} className={slug === active ? "is-on" : ""} />)}</svg>
        </div>
        <div className="city-names" aria-hidden="true">
          {city.streets.map((s) => <span key={s.name.en} className="city-street" data-at={s.at}><i style={{ rotate: `${s.turn}deg` }}>{pick(s.name)}</i></span>)}
          {city.landmarks.map((m) => <span key={m.name.en} className={`city-mark ${m.left ? "is-left" : ""}`} data-at={m.at}><i>{pick(m.name)}</i></span>)}
          <span className="city-bay" data-at="1250,100"><i>{t.map.bay}</i></span>
        </div>
        <ul className="city-towers" aria-label={t.map.select}>
          {properties.filter((q) => !tower || q.slug === tower).map((q) => {
            const s = spots[q.slug], on = q.slug === active;
            return (
              <li key={q.slug} data-slug={tower ? undefined : q.slug} data-at={s.at} className={`mk ${on ? "is-on" : ""} ${SIDE[q.slug] ?? ""}`} style={{ zIndex: on ? 3000 : s.at[1] }}>
                <button type="button" aria-pressed={on} aria-label={pick(stages[q.slug].name)} tabIndex={tower ? -1 : undefined}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse" && !tower) setActive(q.slug); }} onClick={() => { if (!tower) choose(q.slug); }}>
                  <span className="mk-stone" />
                  {!tower && <span className="mk-photo"><Bay id={riwaqPhoto(q.slug)} axis={riwaq.find((r) => r.slug === q.slug)!.axis} h="11rem" /></span>}
                  <span className="mk-name" dir={lang === "ar" ? "rtl" : "ltr"}>{pick(stages[q.slug].name)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <svg className="city-north" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(42 20 20)"><path d="M20 4v32M13 12l7-8 7 8" fill="none" stroke="currentColor" strokeWidth="1.2" /></g><text x="37" y="5" fontSize="11" textAnchor="middle" fill="currentColor">N</text></svg>
        <p className="city-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>, Overture Maps</p>
      </div>

      {!tower && (
        <div className="city-side" data-place="map">
          <div className="city-views" role="group" aria-label={t.map.views}>
            {(["both", "qibla", "sharq"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => show(v)}>{v === "both" ? t.map.both : pick(districts[v])}</button>)}
          </div>
          <ul className="city-list">
            {properties.map((q) => (
              <li key={q.slug} className={q.slug === active ? "is-on" : ""}>
                <button type="button" className="display" aria-pressed={q.slug === active} onClick={() => choose(q.slug)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(q.slug); }}>{pick(stages[q.slug].name)}</button>
              </li>
            ))}
          </ul>
          <div className="city-card" key={active + lang} aria-live="polite">
            <p className="city-at">{pick(p.name)}</p>
            <p>{pick(p.address)}</p>
            <p>{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(comma)}</p>
            {!spots[active].exact && <p className="city-near">{t.map.near}</p>}
            <Ask towers={[active]} label={`${t.home.find.ask}: ${pick(p.name)}`}>{t.home.find.ask}</Ask>
            <Go className="more" to={href(`/towers/${active}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go>
          </div>
        </div>
      )}
    </div>
  );
}
