import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { calm } from "./use";
gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;
/** Wheel scrolling glides; touch keeps the phone's own scrolling, which is better than any imitation. */
export function startScroll() {
  if (lenis || calm() || !matchMedia("(pointer: fine)").matches) return;
  lenis = new Lenis({ lerp: 0.115, anchors: true }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis?.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
export const toTop = () => { lenis?.scrollTo(0, { immediate: true, force: true }); window.scrollTo({ top: 0, behavior: "instant" }); };
export const hold = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); document.documentElement.classList.toggle("is-held", on); };
export { gsap, ScrollTrigger };
