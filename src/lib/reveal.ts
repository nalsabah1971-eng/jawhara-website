/**
 * One motion vocabulary: things are BUILT upwards.
 *  lines   a line of type rises from behind its own baseline   (<Line>)
 *  rise    a block of text settles into place
 *  unveil  a photograph is uncovered from the ground up while it settles from a slight zoom
 * Always called inside useGsap + MQ.motion: reverted on route change, absent with reduced motion.
 */
import { gsap, ScrollTrigger } from "./motion";
type T = string | Element | Element[] | NodeListOf<Element>;
const all = (t: T) => gsap.utils.toArray<HTMLElement>(t as gsap.DOMTarget);

export function lines(t: T, vars: gsap.TweenVars = {}) {
  const els = all(t); if (!els.length) return;
  gsap.fromTo(els, { yPercent: 112 }, { yPercent: 0, duration: 1.05, ease: "power4.out", stagger: 0.09, ...vars });
}
export function linesOnScroll(t: T) { all(t).forEach((el) => lines(el, { scrollTrigger: { trigger: el.parentElement, start: "top 90%" } })); }

export function rise(t: T, vars: gsap.TweenVars = {}) {
  const els = all(t); if (!els.length) return;
  gsap.fromTo(els, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, ...vars });
}
export function riseOnScroll(t: T) {
  const els = all(t); if (!els.length) return;
  gsap.set(els, { autoAlpha: 0, y: 26 });
  ScrollTrigger.batch(els, { start: "top 90%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, overwrite: true }) });
}
export function unveil(t: T) {
  all(t).forEach((el) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%" } });
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "power4.inOut", clearProps: "clipPath" });
    const pic = el.querySelector("img, video"); if (pic) tl.fromTo(pic, { scale: 1.14 }, { scale: 1, duration: 1.7, ease: "power3.out" }, 0.1);
  });
}
