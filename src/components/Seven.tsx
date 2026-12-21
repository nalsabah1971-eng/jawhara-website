import { useRef } from "react";
import { Link } from "react-router-dom";
import { properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import { useI18n } from "../lib/i18n";
import { gsap, MQ, ScrollTrigger, getLenis, useGsap } from "../lib/motion";
import { setHandoff } from "../lib/transition";
import Picture from "./Picture";
import { Arrow } from "./Bits";

/**
 * SIGNATURE — "Seven elevations".
 * Desktop: the page's vertical scroll walks a street of seven façades (pinned, scrubbed,
 * never captured: scroll past either end and the page simply continues).
 * Touch / narrow: a native swipe carousel with scroll-snap. Reduced motion: the same, static.
 * Selecting a façade hands its photograph to the tower page (shared-element transition).
 */
export default function Seven() {
  const { t, href, pick, dir } = useI18n();
  const st = useRef<ScrollTrigger | null>(null);

  const scope = useGsap<HTMLElement>(({ mm, scope }) => {
    mm.add(MQ.desktop, () => {
      const track = scope.querySelector<HTMLElement>(".seven-track")!;
      const sign = dir === "rtl" ? 1 : -1;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const walk = gsap.to(track, {
        x: () => sign * dist(), ease: "none",
        scrollTrigger: {
          trigger: ".seven-pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => {
            const i = Math.min(6, Math.round(self.progress * 6));
            scope.querySelectorAll(".seven-tick").forEach((el, n) => el.classList.toggle("is-on", n === i));
            const bar = scope.querySelector<HTMLElement>(".seven-progress i");
            if (bar) bar.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      st.current = walk.scrollTrigger!;
      gsap.utils.toArray<HTMLElement>(".seven-panel", scope).forEach((panel) => {
        const common = { trigger: panel, containerAnimation: walk, start: "left right", end: "right left", scrub: true } as const;
        gsap.fromTo(panel.querySelector(".seven-img .pic"), { xPercent: -6 * sign * -1 }, { xPercent: 6 * sign * -1, ease: "none", scrollTrigger: common });
        gsap.fromTo(panel.querySelector(".seven-num"), { xPercent: 28 * -sign }, { xPercent: -28 * -sign, ease: "none", scrollTrigger: common });
        gsap.from(panel.querySelectorAll(".seven-rise"), {
          y: 30, autoAlpha: 0, filter: "blur(10px)", duration: 1, stagger: 0.08, ease: "power3.out", clearProps: "filter",
          scrollTrigger: { trigger: panel, containerAnimation: walk, start: "left 72%", toggleActions: "play none none reverse" },
        });
      });
      return () => { st.current = null; };
    });
  }, [dir]);

  function goTo(i: number) {
    const trg = st.current;
    if (trg) {
      const y = trg.start + ((trg.end - trg.start) * i) / 6;
      const l = getLenis();
      if (l) l.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y });
    } else {
      scope.current?.querySelectorAll<HTMLElement>(".seven-panel")[i]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  return (
    <section className="seven on-paper2" id="collection" ref={scope} aria-labelledby="seven-title">
      <div className="seven-pin">
        <header className="seven-head wrap">
          <div>
            <p className="label">{t.home.sevenLabel}</p>
            <h2 id="seven-title" className="display">{t.home.sevenTitle}</h2>
          </div>
          <p className="seven-hint muted"><span className="only-fine">{t.home.sevenHint}</span><span className="only-coarse">{t.home.sevenHintTouch}</span></p>
        </header>

        <div className="seven-viewport">
          <ol className="seven-track">
            {properties.map((p) => (
              <li className="seven-panel" key={p.slug}>
                <Link
                  to={href(`/towers/${p.slug}`)}
                  className="seven-img"
                  onClick={(e) => setHandoff(e.currentTarget, p.media.hero)}
                  aria-label={`${pick(p.name)} — ${t.home.enter}`}
                >
                  <Picture id={p.media.hero} fill sizes="(min-width: 900px) 34vh, 64vw" />
                </Link>
                <div className="seven-text">
                  <span className="seven-num display num" aria-hidden="true">{p.index}</span>
                  <p className="label seven-rise">{pick(districts[p.district])}</p>
                  <h3 className="display seven-name seven-rise">
                    <Link to={href(`/towers/${p.slug}`)} onClick={(e) => setHandoff(e.currentTarget.closest(".seven-panel")?.querySelector(".seven-img") ?? null, p.media.hero)}>{pick(p.name)}</Link>
                  </h3>
                  <p className="seven-tag seven-rise">{pick(p.tagline)}</p>
                  <ul className="seven-types seven-rise" aria-label={t.tower.spaces}>
                    {p.spaceTypes.filter((s) => s !== "full-floor" && s !== "headquarters").map((s) => <li key={s}>{pick(spaceTypeLabels[s])}</li>)}
                  </ul>
                  <Link className="seven-enter seven-rise" to={href(`/towers/${p.slug}`)} tabIndex={-1} aria-hidden="true"
                    onClick={(e) => setHandoff(e.currentTarget.closest(".seven-panel")?.querySelector(".seven-img") ?? null, p.media.hero)}>
                    {t.home.enter}<Arrow />
                  </Link>
                </div>
              </li>
            ))}
            <li className="seven-end">
              <Link className="btn" to={href("/portfolio")}>{t.home.allTowers}<Arrow /></Link>
            </li>
          </ol>
        </div>

        <nav className="seven-nav wrap" aria-label={t.home.sevenTitle}>
          <span className="seven-progress" aria-hidden="true"><i /></span>
          <ol>
            {properties.map((p, i) => (
              <li key={p.slug}>
                <button className={`seven-tick ${i === 0 ? "is-on" : ""}`} onClick={() => goTo(i)}>
                  <span className="num">{p.index}</span><span className="seven-tick-name">{pick(p.name)}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
