/**
 * One motion vocabulary for the whole site, in the spirit of Apple's product pages:
 *  - riseIn / riseOnScroll: content rises a little and comes into focus out of a soft blur;
 *  - wordsIn: a display title does the same, word by word;
 *  - frameIn: a photograph's rounded frame opens out as it scrolls into view;
 *  - settle: the photograph inside settles from a slight zoom while it scrolls (scrubbed).
 * Call these inside useGsap / mm.add(MQ.motion) so they are reverted on route change and skipped
 * entirely for reduced motion.
 */
import { gsap, ScrollTrigger } from "./motion";

type Targets = string | Element | Element[] | NodeListOf<Element> | null;

const FROM = { autoAlpha: 0, y: 32, filter: "blur(10px)" };
const TO = { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.15, ease: "power3.out", clearProps: "filter" };

const list = (t: Targets, scope?: Element | null) =>
  t ? gsap.utils.toArray<HTMLElement>(t as gsap.DOMTarget, scope ?? undefined) : [];

/** On load (content above the fold). */
export function riseIn(t: Targets, vars: gsap.TweenVars = {}) {
  const els = list(t);
  if (els.length) gsap.fromTo(els, FROM, { ...TO, stagger: 0.08, ...vars });
}

/** As elements scroll into view; neighbours that arrive together are staggered together. */
export function riseOnScroll(t: Targets, scope?: Element | null, start = "top 88%") {
  const els = list(t, scope);
  if (!els.length) return;
  gsap.set(els, FROM);
  ScrollTrigger.batch(els, {
    start, once: true,
    onEnter: (batch) => gsap.to(batch, { ...TO, stagger: 0.08, overwrite: true }),
  });
}

/** Words of a <Words> title (".wi" spans), one after another. */
export function wordsIn(t: Targets, vars: gsap.TweenVars = {}) {
  const els = list(t);
  if (!els.length) return;
  gsap.fromTo(els, { autoAlpha: 0, yPercent: 35, filter: "blur(8px)" },
    { autoAlpha: 1, yPercent: 0, filter: "blur(0px)", duration: 1.1, ease: "power3.out", stagger: 0.06, clearProps: "filter", ...vars });
}

/** A media frame opens from a smaller rounded card to its full size while it scrolls into view. */
export function frameIn(t: Targets, scope?: Element | null) {
  list(t, scope).forEach((el) =>
    gsap.fromTo(el, { clipPath: "inset(7% 5% 7% 5% round 28px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: 0.6 },
    }));
}

/** The picture inside a frame settles from a slight zoom while it scrolls. */
export function settle(t: Targets, scope?: Element | null) {
  list(t, scope).forEach((el) =>
    gsap.fromTo(el, { scale: 1.16 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "top 30%", scrub: 0.6 },
    }));
}
