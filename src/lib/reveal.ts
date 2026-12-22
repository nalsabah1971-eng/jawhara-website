/**
 * One motion vocabulary: things are BUILT upwards.
 * Page openings are CSS animations (styles/base.css): they start with the first paint, before any script has run.
 *  lines / rise   the same two movements for the menu
 *  settle  text further down the page moves its last few pixels as it enters
 *  unveil  a photograph opens from a slightly smaller window while it settles from a slight zoom
 * Rule for everything on scroll: it is fully visible BEFORE its cue. A fast flick, a missed event or a slow
 * phone can therefore never leave an empty section, only one that did not move.
 * Always called inside useGsap + MQ.motion: reverted on route change, absent with reduced motion.
 */
import { gsap, ScrollTrigger } from "./motion";
type T = string | Element | Element[] | NodeListOf<Element>;
const all = (t: T) => gsap.utils.toArray<HTMLElement>(t as gsap.DOMTarget);

export function lines(t: T, vars: gsap.TweenVars = {}) {
  const els = all(t); if (!els.length) return;
  gsap.fromTo(els, { yPercent: 112 }, { yPercent: 0, duration: 1.05, ease: "power4.out", stagger: 0.09, ...vars });
}

export function rise(t: T, vars: gsap.TweenVars = {}) {
  const els = all(t); if (!els.length) return;
  gsap.fromTo(els, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, ...vars });
}
/** Skip anything already on screen or above it: it must not jump when the page is measured. */
const below = (els: HTMLElement[]) => els.filter((el) => el.getBoundingClientRect().top > innerHeight);
export function settle(t: T) {
  const els = below(all(t)); if (!els.length) return;
  gsap.set(els, { y: 30 });
  ScrollTrigger.batch(els, { start: "top bottom", once: true, onEnter: (b) => gsap.to(b, { y: 0, duration: 1, ease: "power3.out", stagger: 0.06, overwrite: true, clearProps: "transform" }) });
}
export function unveil(t: T) {
  below(all(t)).forEach((el) => {
    const pic = el.querySelector("picture, video");
    gsap.set(el, { clipPath: "inset(9% 5% 0% 5%)" }); if (pic) gsap.set(pic, { scale: 1.1 });
    ScrollTrigger.create({ trigger: el, start: "top 94%", once: true, onEnter: () => {
      gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.out", clearProps: "clipPath" });
      if (pic) gsap.to(pic, { scale: 1, duration: 1.6, ease: "expo.out", clearProps: "transform" });
    } });
  });
}
/** A photograph moves a little slower than the page. Its box must clip. */
export function drift(t: T, by = 6) {
  all(t).forEach((el) => gsap.fromTo(el, { yPercent: -by, scale: 1 + by / 50 }, { yPercent: by, ease: "none", scrollTrigger: { trigger: el.closest("section, a, .ph")!, start: "top bottom", end: "bottom top", scrub: true } }));
}
