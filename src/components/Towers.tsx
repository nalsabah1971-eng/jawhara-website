import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { bySlug, properties } from "../data/properties";
import { riwaq, riwaqPhoto } from "../data/riwaq";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import type { SpaceType } from "../data/types";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { asset } from "../lib/media";
import { prefersReducedMotion } from "../lib/motion";
import { setNeed, useNeed, type Need } from "../lib/need";
import { track } from "../lib/track";
import { free, unitsFor, useInventory } from "../lib/units";
import Ask from "./Ask";
import Bay from "./Bay";
import BriefLine from "./BriefLine";
import Go from "./Go";
import { Arrow } from "./Bits";

let kept = ""; // the chosen tower, for a change of language and for coming back
const WIDE = "(min-width: 900px)";
const watch = (l: () => void) => { const m = matchMedia(WIDE); m.addEventListener("change", l); return () => m.removeEventListener("change", l); };
/** Null while the finished page from the server is taken over: it holds both arrangements, and the style sheet shows the right one. */
const useWide = () => useSyncExternalStore<boolean | null>(watch, () => matchMedia(WIDE).matches, () => null);

/** What the choice comes to, in words that are true without a list of free units: which towers have this kind of space, and where. */
export function Result({ need, n, children }: { need: Need; n: number; children?: ReactNode }) {
  const { t, pick } = useI18n(), f = t.home.find;
  return <p className="fd-n" aria-live="polite"><b>{n ? f.result(n, need.space ? f.offers[need.space] : "", need.district ? pick(districts[need.district]) : "") : t.leasing.none}</b> {n > 0 && (need.area ? f.size(need.area) : f.plain)}{children}</p>;
}

const now = (picked: string, matches: { slug: string }[]) => (!matches.length || matches.some((p) => p.slug === picked) ? picked : matches[0].slug);

/**
 * The space finder and the seven towers in one place. The sentence says what is needed; the list shows all seven, the ones that
 * offer it first; the chosen one is shown beside the list, opening through a window cut to its own footprint. On phones the
 * chosen tower opens inside the list. A photograph is fetched when its tower is chosen or about to be, never before.
 */
export default function Towers() {
  const { t, pick, href, lang } = useI18n(), f = t.home.find, { need, matches } = useNeed(), wide = useWide(), inv = useInventory();
  const [picked, setPicked] = useState(kept || (matches[0]?.slug ?? properties[0].slug)), [seen, setSeen] = useState<string[]>(() => [now(picked, matches)]);
  const active = now(picked, matches);
  const [shown, setShown] = useState(active);
  const stage = useRef<HTMLDivElement>(null), run = useRef<Animation | null>(null), z = useRef(1), want = useRef(active), last = useRef(active), touch = useRef<[number, number] | null>(null);
  const fit = unitsFor(free(inv.units), need), order = [...matches, ...properties.filter((p) => !matches.includes(p))];

  const near = useCallback((slug: string) => setSeen((s) => (s.includes(slug) ? s : [...s, slug])), []);
  const choose = (slug: string) => { if (slug !== active) track("property_select", { tower: slug }); near(slug); kept = slug; setPicked(slug); };
  useEffect(() => { near(active); want.current = active; }, [active, near]);
  useEffect(() => { // the photograph is in the page: open it as soon as it is decoded
    const box = stage.current; if (!wide || !box || last.current === active || !seen.includes(active)) return;
    const el = box.querySelector<HTMLElement>(`[data-slug="${active}"]`), img = el?.querySelector("img"); if (!el || !img) return;
    img.loading = "eager";
    const open = () => {
      if (want.current !== active || last.current === active) return; // another one was chosen while this one arrived
      run.current?.finish(); last.current = active; setShown(active);
      el.style.zIndex = String(++z.current);
      if (prefersReducedMotion()) return;
      const w = box.clientWidth, h = box.clientHeight, [cx, cy] = stages[active].from;
      img.animate([{ scale: "1.07" }, { scale: "1" }], { duration: 1300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
      run.current = el.animate([{ clipPath: aperture(active, 0.02, w, h, cx, cy) }, { clipPath: aperture(active, 1, w, h, cx, cy) }], { duration: 700, easing: "cubic-bezier(0.6, 0, 0.15, 1)" });
    };
    img.decode().then(open, open);
  }, [active, seen, wide]);
  useEffect(() => () => { run.current?.cancel(); last.current = ""; }, [wide]);
  const step = (d: number) => { const i = matches.findIndex((p) => p.slug === active); if (matches.length > 1) choose(matches[(i + d + matches.length) % matches.length].slug); };

  const detail = (slug: string) => { const p = bySlug(slug)!; return (
    <div className="fd-text">
      <p className="display fd-name">{pick(p.name)}</p>
      <p>{pick(districts[p.district])}{lang === "ar" ? "، " : ". "}{pick(p.tagline)}</p>
      <p className="fd-act"><Ask towers={[slug]} label={`${f.ask}: ${pick(p.name)}`}>{f.ask}</Ask><Go className="more ulink" to={href(`/towers/${slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go></p>
    </div>
  ); };
  const bay = (slug: string, h: string) => <Bay id={riwaqPhoto(slug)} axis={riwaq.find((r) => r.slug === slug)!.axis} h={h} alt={asset(riwaqPhoto(slug)).alt[lang]} />;

  return (
    <section className="fd" id="towers" aria-labelledby="fd-h" data-place="finder">
      <div className="fd-side">
        <h2 id="fd-h" className="fd-h">{f.title}</h2>
        <BriefLine need={need} onNeed={setNeed} />
        <Result need={need} n={matches.length}>{fit.length > 0 && <> <Go className="ulink" to={href("/leasing")}>{t.units.title}: {t.units.count(fit.length)}</Go></>}</Result>
        <ul className="fd-list" aria-label={f.list}>
          {order.map((p) => { const on = p.slug === active, off = !matches.includes(p); return (
            <li key={p.slug} className={`${on ? "is-on" : ""} ${off ? "is-off" : ""}`}>
              <button type="button" aria-pressed={wide ? on : undefined} aria-expanded={wide ? undefined : on} onClick={() => choose(p.slug)} onPointerEnter={(e) => { if (e.pointerType === "mouse") near(p.slug); }} onFocus={() => { if (wide) near(p.slug); }}>
                <span className="display">{pick(p.name)}</span><span>{pick(districts[p.district])}{off && need.space && !p.spaceTypes.includes(need.space as SpaceType) ? `${lang === "ar" ? "، " : ", "}${f.off}` : ""}</span>
              </button>
              {wide !== true && on && <div className="fd-open"><div className="fd-pic">{bay(p.slug, "60vh")}</div>{detail(p.slug)}</div>}
            </li>
          ); })}
        </ul>
      </div>
      {wide !== false && (
        <div className="fd-stage" onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
          onTouchEnd={(e) => { if (!touch.current) return; const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) step((dx < 0 ? 1 : -1) * (lang === "ar" ? -1 : 1)); }}>
          <div className="fd-film" ref={stage}>{seen.map((slug) => <div key={slug} data-slug={slug} className="fd-slide" aria-hidden={slug !== shown} style={{ zIndex: slug === seen[0] && last.current === slug ? 1 : 0 }}>{bay(slug, "min(100vh, 56rem)")}</div>)}</div>
          <div className="fd-shade" />
          <div className="fd-now" key={shown}>{detail(shown)}</div>
        </div>
      )}
    </section>
  );
}
