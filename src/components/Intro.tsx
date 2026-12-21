import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, lockScroll, prefersReducedMotion } from "../lib/motion";
import { finishIntro } from "../lib/intro";
import { useI18n } from "../lib/i18n";
import { Mark } from "./Bits";

const HEIGHTS = [0.62, 0.78, 0.55, 0.9, 0.84, 0.68, 0.74]; // abstract skyline — not a model of the real towers
const KEY = "jawhara:visited";

/**
 * Opening sequence: seven survey lines rise into an abstract skyline, the mark arrives,
 * then the seven panels lift like shutters to reveal the page. ~3s on a first visit,
 * under a second for returning visitors, skippable, and absent with reduced motion.
 */
export default function Intro() {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [gone, setGone] = useState(() => prefersReducedMotion());

  useLayoutEffect(() => {
    if (gone) { finishIntro(); return; }
    const el = root.current!;
    let returning = false;
    try { returning = !!localStorage.getItem(KEY); localStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    lockScroll(true);
    const ctx = gsap.context(() => {
      const end = () => { lockScroll(false); setGone(true); };
      const out = gsap.timeline({ paused: true, onStart: finishIntro, onComplete: end })
        .to(".intro-core", { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" })
        .to(".intro-line", { autoAlpha: 0, duration: 0.3 }, "<")
        .to(".intro-col", { yPercent: -101, duration: 1.05, ease: "expo.inOut", stagger: { each: 0.055, from: "center" } }, "-=0.2");

      const main = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (returning) {
        main.from(".intro-mark", { autoAlpha: 0, y: 20, duration: 0.5 }).add(() => { out.play(); }, "+=0.15");
      } else {
        const count = { v: 0 };
        main
          .from(".intro-line", { scaleY: 0, duration: 1.3, stagger: 0.08, ease: "expo.inOut" })
          .to(count, { v: 7, duration: 1.5, ease: "power2.inOut", onUpdate: () => { const n = el.querySelector(".intro-count"); if (n) n.textContent = String(Math.round(count.v)).padStart(2, "0"); } }, 0)
          .from(".intro-mark", { autoAlpha: 0, y: 30, duration: 0.9 }, 0.7)
          .from(".intro-word .wi", { yPercent: 110, duration: 0.9, stagger: 0.06 }, 1.0)
          .add(() => { out.play(); }, "+=0.45");
      }
      tl.current = out;
      (el as HTMLDivElement & { _main?: gsap.core.Timeline })._main = main;
    }, el);
    return () => { ctx.revert(); lockScroll(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gone) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function skip() {
    const el = root.current as (HTMLDivElement & { _main?: gsap.core.Timeline }) | null;
    el?._main?.kill();
    tl.current?.timeScale(2.2).play();
  }

  if (gone) return null;
  return (
    <div className="intro" ref={root} role="presentation">
      <div className="intro-cols" aria-hidden="true">
        {HEIGHTS.map((h, i) => (
          <div className="intro-col" key={i}>
            <span className="intro-line" style={{ height: `${h * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="intro-core">
        <Mark className="intro-mark" />
        <p className="intro-word display" aria-hidden="true">
          {t.intro.line.split(" ").map((w, i) => (
            <span className="w" key={i}><span className="wi">{w}</span>{" "}</span>
          ))}
        </p>
      </div>
      <span className="intro-count num" aria-hidden="true">00</span>
      <button className="intro-skip label bare" onClick={skip}>{t.intro.skip}</button>
    </div>
  );
}
