import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type DependencyList, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: "power3.out", duration: 0.9 });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const EASE = { arch: "expo.inOut", out: "expo.out", soft: "power2.out" } as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Lenis ⇄ GSAP: one clock, one scroll position ---------- */

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true });
  else window.scrollTo(0, 0);
}
export function scrollToEl(target: string | HTMLElement, offset = 0) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.2 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
export function scrollToY(y: number, smooth = true) {
  if (lenis) lenis.scrollTo(y, smooth ? { duration: 1.4 } : { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
}
export function lockScroll(locked: boolean) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.classList.toggle("is-locked", locked);
}

const MotionCtx = createContext({ reduced: false });
export const useMotion = () => useContext(MotionCtx);

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduced-motion", reduced);
    if (reduced) return; // native scrolling, no smoothing
    const instance = new Lenis({ lerp: 0.15, wheelMultiplier: 1, smoothWheel: true, autoRaf: false });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      instance.destroy();
      lenis = null;
    };
  }, [reduced]);

  // Fonts and lazy images change layout height: keep ScrollTrigger measurements honest.
  useEffect(() => {
    let raf = 0;
    const refresh = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => ScrollTrigger.refresh()); };
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { window.removeEventListener("load", refresh); cancelAnimationFrame(raf); };
  }, []);

  return <MotionCtx.Provider value={{ reduced }}>{children}</MotionCtx.Provider>;
}

/**
 * Scoped GSAP: everything created inside `fn` (tweens, ScrollTriggers, matchMedia) is
 * reverted on unmount / dependency change. `mm` gives responsive + reduced-motion branches.
 */
export function useGsap<T extends HTMLElement>(
  fn: (ctx: { scope: T; mm: gsap.MatchMedia; reduced: boolean }) => void | (() => void),
  deps: DependencyList = [],
): RefObject<T | null> {
  const scope = useRef<T>(null);
  const { reduced } = useMotion();
  useLayoutEffect(() => {
    if (!scope.current) return;
    const mm = gsap.matchMedia(scope.current);
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => { cleanup = fn({ scope: scope.current!, mm, reduced }); }, scope.current);
    return () => { cleanup?.(); mm.revert(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ...deps]);
  return scope;
}

export const MQ = {
  desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
  mobile: "(max-width: 899.98px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
};
