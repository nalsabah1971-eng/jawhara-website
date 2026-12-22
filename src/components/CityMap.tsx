import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { bySlug, properties } from "../data/properties";
import { cutOf, skyVars, stages } from "../data/stages";
import { districts, spaceTypeLabels } from "../data/site";
import type { District } from "../data/types";
import { useI18n } from "../lib/i18n";
import { pub } from "../lib/media";
import { gsap, prefersReducedMotion } from "../lib/motion";
import city from "../data/city.json";
import Cutout from "./Cutout";
import Go from "./Go";
import { Arrow } from "./Bits";

type View = "both" | District | "tower";
type Spot = { at: number[]; exact: boolean; shape: string };
const spots = city.towers as Record<string, Spot>;
/** Ground each view has to show, in metres: centre x, centre y, width, height. Room for the standing towers is added in pixels. */
const VIEWS: Record<"both" | District, number[]> = { both: [2034, 1387, 3100, 600], qibla: [992, 1392, 660, 590], sharq: [3212, 1387, 520, 600] };

/**
 * Kuwait City in plan (tools/city_map.py): real buildings, streets and coastline, with the seven towers standing
 * on their own footprints. Choosing a tower previews it; choosing a district brings that part of the plan close.
 * With `tower` it is the quiet version on a tower's own page.
 */
export default function CityMap({ tower }: { tower?: string }) {
  const { t, pick, href, lang } = useI18n();
  const [active, setActive] = useState(tower ?? "al-jawhara-tower");
  const [view, setView] = useState<View>(() => (tower ? "tower" : window.matchMedia("(max-width: 899.98px)").matches ? "qibla" : "both"));
  const frame = useRef<HTMLDivElement>(null), plan = useRef<HTMLDivElement>(null), card = useRef<HTMLAnchorElement>(null);
  const cam = useRef({ x: 0, y: 0, k: 0, base: 1 });
  const p = bySlug(active)!;

  const draw = useCallback(() => {
    const { x, y, k, base } = cam.current;
    plan.current!.style.transform = `translate(${x}px, ${y}px) scale(${k / base})`;
    frame.current!.querySelectorAll<HTMLElement>("[data-at]").forEach((el) => {
      const [u, v] = el.dataset.at!.split(",").map(Number);
      el.style.transform = `translate(${x + u * k}px, ${y + v * k}px)`;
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
      const W = el.clientWidth, H = el.clientHeight, inset = W >= 1200 && !tower ? 380 : 0; // room for the preview card
      const [head, foot] = W >= 900 ? [tower ? 190 : 200, 60] : [175, 55]; // room for the towers above their footprints, and their names below
      const [cx, cy, w, h] = view === "tower" ? [spots[tower!].at[0], spots[tower!].at[1], 760, 300] : VIEWS[view === "both" && W < 700 ? "qibla" : view];
      const k = Math.max(Math.min((W - inset) / w, (H - head - foot) / h), W / city.w, H / city.h);
      const hold = (v: number, size: number, box: number) => Math.min(0, Math.max(box - size, v)); // the plan always fills the frame
      return { k, x: hold((W - inset) / 2 - cx * k, city.w * k, W), y: hold((head + H - foot) / 2 - cy * k, city.h * k, H) };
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
  const sky = (slug: string) => stages[slug].sky[0];

  return (
    <div className={`cmap view-${view}`}>
      <div className="cmap-frame" ref={frame} dir="ltr">
        <div className="cmap-plan" ref={plan} aria-hidden="true">
          <img src={pub("/media/map/plan.svg")} alt="" loading="lazy" decoding="async" draggable={false} />
          <svg viewBox={`0 0 ${city.w} ${city.h}`}>{Object.entries(spots).map(([slug, s]) => s.shape && <path key={slug} d={s.shape} fill={sky(slug)} />)}</svg>
        </div>

        <div className="cmap-names" aria-hidden="true">
          {city.streets.map((s) => <span key={s.name.en} className="cmap-street" data-at={s.at}><i style={{ rotate: `${s.turn}deg` }}>{pick(s.name)}</i></span>)}
          {city.landmarks.map((m) => <span key={m.name.en} className={`cmap-mark ${m.left ? "is-left" : ""}`} data-at={m.at}><i>{pick(m.name)}</i></span>)}
          <span className="cmap-bay" data-at="600,325"><i>{t.map.bay}</i></span>
        </div>

        <ul className="cmap-towers" aria-label={t.map.select}>
          {properties.map((q) => {
            const s = spots[q.slug], on = q.slug === active;
            return (
              <li key={q.slug} data-at={s.at} className={`mk ${on ? "is-on" : ""} ${q.twin ? (q.slug.endsWith("1") ? "is-right" : "is-left") : ""}`} style={{ zIndex: on ? 3000 : s.at[1] }}>
                <button type="button" aria-pressed={on} aria-label={`${pick(q.name)}, ${pick(q.address)}`}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse" && !tower) setActive(q.slug); }}
                  onFocus={() => { if (!tower) setActive(q.slug); }}
                  onClick={() => { if (tower) return; if (on && window.matchMedia("(hover: hover)").matches) card.current?.click(); else setActive(q.slug); }}
                  tabIndex={tower ? -1 : undefined}>
                  <span className="mk-tower" style={{ aspectRatio: cutOf(q.slug).ratio }}><Cutout slug={q.slug} sizes="120px" /></span>
                  <span className="mk-name" dir={lang === "ar" ? "rtl" : "ltr"}>{pick(stages[q.slug].name)}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <svg className="cmap-north" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(42 20 20)"><path d="M20 4v32M13 12l7-8 7 8" fill="none" stroke="currentColor" strokeWidth="1.6" /></g><text x="37" y="5" fontSize="12" fontWeight="600" textAnchor="middle" fill="currentColor">N</text></svg>
        <p className="cmap-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>, Overture Maps</p>
      </div>

      {!tower && (
        <>
          <div className="cmap-views" role="group" aria-label={t.map.views}>
            {(["both", "qibla", "sharq"] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => show(v)}>{v === "both" ? t.map.both : pick(districts[v])}</button>)}
          </div>
          <Go className="cmap-card" ref={card} to={href(`/towers/${active}`)} style={skyVars(active)}>
            <span className="cmap-card-text" key={active + lang} aria-live="polite">
              <span className="cmap-card-name display">{pick(p.name)}</span>
              <span>{pick(p.address)}</span>
              <span>{p.spaceTypes.filter((x) => x !== "full-floor" && x !== "headquarters").map((x) => pick(spaceTypeLabels[x])).join(lang === "ar" ? "، " : ", ")}</span>
              {!spots[active].exact && <span className="cmap-near">{t.map.near}</span>}
              <span className="more">{t.home.enter}<Arrow /></span>
            </span>
            <span className="cmap-card-tower" key={active}><Cutout slug={active} sizes="(min-width: 900px) 300px, 40vw" /></span>
          </Go>
        </>
      )}
    </div>
  );
}
