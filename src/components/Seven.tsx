import { useRef } from "react";
import { properties } from "../data/properties";
import { districts } from "../data/site";
import { stages } from "../data/stages";
import { aperture } from "../lib/aperture";
import { useI18n } from "../lib/i18n";
import { MQ, ScrollTrigger, scrollToY, useGsap } from "../lib/motion";
import Go from "./Go";
import Photo from "./Photo";
import { Arrow } from "./Bits";

const STEP = 0.55;  // screens of scrolling per tower
const OPEN = 560;   // ms for a window to open. It takes this long however slowly or quickly the page is scrolled
const EASE = "cubic-bezier(0.6, 0, 0.15, 1)", SOFT = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Pixels of scrolling per tower, measured rather than assumed: browser bars change the height of a phone screen. */
const step = (el: HTMLElement) => (el.offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight) / (properties.length - 1);

/**
 * The seven, one after another in a frame that stays still. Scrolling chooses the tower; the change itself runs on the clock:
 * the next tower opens inside the one before it, through a window cut to its own footprint, and is always finished, never left half open.
 * Scrolling back closes it the same way. The browser runs the movement, so nothing else on the page can make it stutter.
 */
export default function Seven() {
  const { t, pick, href, lang } = useI18n();
  const n = properties.length, num = (x: number) => x.toLocaleString(lang === "ar" ? "ar-KW-u-nu-arab" : "en");
  const jump = useRef<number | null>(null);

  const scope = useGsap<HTMLElement>(({ scope: el, mm }) => {
    mm.add(MQ.motion, () => {
      const frame = el.querySelector<HTMLElement>(".seven-frame")!, scenes = [...el.querySelectorAll<HTMLElement>(".sc")];
      const dots = [...el.querySelectorAll<HTMLElement>(".seven-index button")], count = el.querySelector<HTMLElement>(".seven-count b")!;
      const ready = scenes.map(() => false); // a tower opens only once its photographs are decoded
      ready[0] = true;
      const after: Animation[] = [];
      /** The one change under way: `top` opens over `base`, or closes back to it. Never two at once, however fast the page is thrown. */
      let run: { a: Animation; top: number; base: number; open: boolean } | null = null, now = 0, want = 0, live = true;

      const mark = (k: number) => { frame.dataset.on = properties[k].slug; dots.forEach((d, i) => d.setAttribute("aria-current", String(i === k))); count.textContent = num(k + 1); };
      const paint = () => scenes.forEach((s, i) => { s.style.visibility = (run ? i === run.top || i === run.base : i === now) ? "visible" : "hidden"; });
      const enter = (s: HTMLElement) => {
        after.splice(0).forEach((x) => x.finish());
        s.querySelectorAll<HTMLElement>(".sc-main img, .sc-side img").forEach((m) => after.push(m.animate([{ transform: "scale(1.09)" }, { transform: "none" }], { duration: 1300, easing: SOFT, fill: "backwards" })));
        s.querySelectorAll<HTMLElement>(".sc-text > *").forEach((m, k) => after.push(m.animate([{ opacity: 0, transform: "translateY(1.6rem)" }, { opacity: 1, transform: "none" }], { duration: 850, easing: SOFT, fill: "backwards", delay: 150 + k * 50 })));
      };
      const show = (k: number) => {
        want = k;
        while (k > now && !ready[k]) k--;
        if (!ready[k]) return;
        if (run) {
          const goal = run.open ? run.top : run.base;
          if (k === goal) return;
          if (k === (run.open ? run.base : run.top)) { run.open = !run.open; run.a.updatePlaybackRate(run.open ? 1 : -1.2); mark(k); } // changed direction on the way
          else run.a.updatePlaybackRate(run.open ? 2 : -2); // wanted further on: finish this one quickly, then go straight there
          return;
        }
        if (k === now) return;
        const open = k > now, top = open ? k : now, base = open ? now : k, slug = properties[top].slug, { kind, from: [cx, cy] } = stages[slug].scene;
        const w = frame.clientWidth, h = frame.clientHeight, x = lang === "ar" && ["ledge", "night", "climb"].includes(kind) ? 1 - cx : cx;
        const a = scenes[top].animate([{ clipPath: aperture(slug, 0.02, w, h, x, cy) }, { clipPath: aperture(slug, 1, w, h, x, cy) }], { duration: OPEN, easing: EASE, fill: "both" });
        if (!open) { a.currentTime = OPEN; a.playbackRate = -1.2; }
        run = { a, top, base, open }; paint(); mark(k); if (open) enter(scenes[top]);
        a.onfinish = () => { if (!live || !run) return; now = run.open ? run.top : run.base; run = null; paint(); a.cancel(); show(want); };
      };
      const read = () => { const k = Math.max(0, Math.min(n - 1, Math.floor(-el.getBoundingClientRect().top / step(el) + 0.5))); if (jump.current !== null) { if (k !== jump.current) return; jump.current = null; } show(k); };
      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onUpdate: read, onRefresh: read, onLeave: read, onLeaveBack: read });
      mark(0); paint(); read();

      let wait = 0;
      const decoded = (img: HTMLImageElement) => { img.loading = "eager"; return img.decode().catch(() => (img.complete ? undefined : new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }))); };
      const fetchAll = () => { wait = window.setTimeout(() => scenes.forEach((s, i) => {
        const pics = [...s.querySelectorAll<HTMLImageElement>("img")].filter((m) => m.offsetParent); // on phones the second photograph is not shown
        Promise.all(pics.map(decoded)).then(() => { ready[i] = true; if (live) show(want); });
      }), 300); };
      if (document.readyState === "complete") fetchAll(); else window.addEventListener("load", fetchAll, { once: true });
      return () => { live = false; clearTimeout(wait); window.removeEventListener("load", fetchAll); st.kill(); run?.a.cancel(); after.forEach((a) => a.cancel()); scenes.forEach((s) => { s.style.visibility = ""; }); };
    });
  }, [lang]);

  const goTo = (i: number) => { const el = scope.current!; jump.current = i; scrollToY(el.getBoundingClientRect().top + scrollY + i * step(el) + 2, false); };

  return (
    <section className="seven" ref={scope} style={{ "--len": (n - 1) * STEP } as React.CSSProperties} aria-label={t.map.select}>
      <div className="seven-frame">
        {properties.map((p, i) => {
          const s = stages[p.slug], sc = s.scene, split = !!sc.side;
          return (
            <article key={p.slug} className={`sc sc-${sc.kind}`} onFocus={(e) => { if (e.target.matches(":focus-visible")) goTo(i); }}>
              <Photo sync className="sc-main" shot={sc.main} fill={split ? { w: 46, h: 100, mw: 100, mh: 100 } : { w: 100, h: 100 }} />
              {sc.side && <Photo sync className="sc-side" shot={sc.side} fill={{ w: 50, h: 48, mw: 1, mh: 1 }} />}
              <div className="sc-shade" />
              <div className="sc-text">
                <h2 className="display sc-name"><Go to={href(`/towers/${p.slug}`)}>{pick(s.name)}</Go></h2>
                <p className="sc-tag">{pick(p.tagline)}</p>
<p className="sc-lease"><b>{t.home.toLease(pick(districts[p.district]))}</b> {p.spaceTypes.map((x) => t.home.kinds[x]).filter(Boolean).join(lang === "ar" ? "، " : ", ")}</p>
                <p className="sc-more"><Go className="btn" to={`${href(`/towers/${p.slug}`)}#enquire`} aria-label={`${t.tower.viewing}: ${pick(p.name)}`}>{t.tower.viewing}<Arrow /></Go><Go className="more" to={href(`/towers/${p.slug}`)} aria-label={`${t.home.enter}: ${pick(p.name)}`}>{t.home.enter}<Arrow /></Go></p>
              </div>
              <span className="sc-other" aria-hidden="true"><bdi lang={lang === "ar" ? "en" : "ar"}>{s.name[lang === "ar" ? "en" : "ar"]}</bdi></span>
            </article>
          );
        })}
        <ol className="seven-index">{properties.map((p, i) => <li key={p.slug}><button type="button" aria-label={pick(p.name)} onClick={() => goTo(i)}><span>{pick(stages[p.slug].name)}</span></button></li>)}</ol>
        <p className="seven-count"><bdi><b>{num(1)}</b> / {num(n)}</bdi><Go to={href("/portfolio")}>{t.home.allTowers}</Go></p>
      </div>
    </section>
  );
}
