import { bySlug, properties } from "../data/properties";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, ScrollTrigger, scrollToY, useGsap } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import { Arrow } from "./Bits";

const STEP = 0.42; // screens of scrolling per tower
/** Pixels of scrolling per tower, measured rather than assumed: browser bars change the height of a phone screen. */
const step = (el: HTMLElement) => (el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight) / (properties.length - 1);
const HOLD = 0.26;  // share of each step during which the tower simply stands there

/**
 * The seven, one after another in a frame that stays still. Scrolling opens each tower inside the one before it, through a
 * window cut to its own footprint. The picture on screen is a pure function of the scroll position: however fast the page
 * moves there is always a building in the frame, and scrolling itself is never held or redirected.
 */
export default function Seven() {
  const { t, pick, href, lang } = useI18n();
  const n = properties.length, num = (x: number) => x.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en");

  const scope = useGsap<HTMLElement>(({ scope: el, mm }) => {
    mm.add(MQ.motion, () => {
      const frame = el.querySelector<HTMLElement>(".seven-frame")!, scenes = [...el.querySelectorAll<HTMLElement>(".sc")], main = scenes.map((s) => s.querySelector<HTMLElement>(".sc-main img")!), dots = [...el.querySelectorAll<HTMLElement>(".seven-index button")], count = el.querySelector<HTMLElement>(".seven-count b")!;
      // A tower opens only once its photograph is decoded. Until then the one before it stays in the frame.
      const ready = main.map((_, i) => i === 0);
      let now = -1, live = true;
      const draw = () => {
        const w = frame.clientWidth, h = frame.clientHeight, pos = Math.max(0, Math.min(n - 1, -el.getBoundingClientRect().top / step(el)));
        const at = scenes.map((_, i) => (!ready[i] ? 0 : i === 0 ? 1 : Math.max(0, Math.min(1, (pos - (i - 1) - HOLD) / (1 - HOLD)))));
        const base = at.lastIndexOf(1); // the last tower that fills the frame: it covers all before it
        scenes.forEach((s, i) => {
          const p = at[i];
          s.style.visibility = p > 0 && i >= base ? "visible" : "hidden";
          if (p <= 0 || i < base) return;
          const e = p * p * (1.6 - 0.6 * p), [cx, cy] = stages[properties[i].slug].scene.from;
          s.style.clipPath = p >= 1 ? "none" : aperture(properties[i].slug, 0.03 + 0.97 * e, w, h, cx, cy);
          const out = Math.max(0, Math.min(1, pos - i));
          main[i].style.transform = `scale(${(1.14 - 0.14 * p + 0.05 * out).toFixed(4)})`;
        });
        const k = Math.round(pos + 0.12); if (k !== now) { now = k; dots.forEach((d, i) => d.setAttribute("aria-current", String(i === k))); count.textContent = num(k + 1); }
      };
      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: draw, onRefresh: draw });
      draw();
      let wait = 0;
      const decoded = (img: HTMLImageElement) => { img.loading = "eager"; return img.decode().catch(() => new Promise((r) => img.addEventListener("load", r, { once: true }))); };
      const fetchAll = () => { wait = window.setTimeout(() => scenes.forEach((s, i) => {
        const pics = [...s.querySelectorAll<HTMLImageElement>("img")].filter((m) => m.offsetParent); // on phones the second photograph is not shown
        Promise.all(pics.map(decoded)).then(() => { ready[i] = true; if (live) draw(); });
      }), 700); };
      if (document.readyState === "complete") fetchAll(); else window.addEventListener("load", fetchAll, { once: true });
      return () => { live = false; clearTimeout(wait); window.removeEventListener("load", fetchAll); st.kill(); scenes.forEach((s) => { s.style.visibility = s.style.clipPath = ""; }); gsap.set(main, { clearProps: "transform" }); };
    });
  }, [lang]);

  const goTo = (i: number, smooth = true) => { const el = scope.current!; scrollToY(el.getBoundingClientRect().top + scrollY + i * step(el) + 2, smooth); };

  return (
    <section className="seven" ref={scope} style={{ "--len": (n - 1) * STEP } as React.CSSProperties} aria-label={t.map.select}>
      <div className="seven-frame">
        {properties.map((p, i) => {
          const s = stages[p.slug], sc = s.scene, split = !!sc.side;
          return (
            <article key={p.slug} className={`sc sc-${sc.kind}`} onFocus={(e) => { if (e.target.matches(":focus-visible")) goTo(i, false); }}>
              <Photo sync className="sc-main" shot={sc.main} fill={split ? { w: 46, h: 100, mw: 100, mh: 100 } : { w: 100, h: 100 }} />
              {sc.side && <Photo sync className="sc-side" shot={sc.side} fill={{ w: 50, h: 48, mw: 1, mh: 1 }} />}
              <div className="sc-shade" />
              <div className="sc-text">
                <h2 className="display sc-name"><Go to={href(`/towers/${p.slug}`)}>{pick(s.name)}</Go></h2>
                <p className="sc-tag">{pick(p.tagline)}</p>
                <p className="sc-more"><span>{pick(districts[p.district])}</span><Go className="more" to={href(`/towers/${p.slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go></p>
              </div>
              <span className="sc-other" aria-hidden="true"><bdi lang={lang === "ar" ? "en" : "ar"}>{s.name[lang === "ar" ? "en" : "ar"]}</bdi></span>
            </article>
          );
        })}
        <ol className="seven-index">{properties.map((p, i) => <li key={p.slug}><button type="button" aria-label={pick(p.name)} onClick={() => goTo(i)}><span>{pick(stages[bySlug(p.slug)!.slug].name)}</span></button></li>)}</ol>
        <p className="seven-count"><bdi><b>{num(1)}</b> / {num(n)}</bdi><Go to={href("/portfolio")}>{t.home.allTowers}</Go></p>
      </div>
    </section>
  );
}
