import { aperture } from "./aperture";
import { gsap } from "./motion";

/** Page transition: the next page's window opens from the point that was touched, the route changes behind it, then it lifts away. */
let panel: HTMLDivElement | null = null;
let covering = false;
let safety = 0;

export function cover(slug: string | undefined, at: { x: number; y: number }, change: () => void) {
  if (covering) return;
  covering = true;
  panel ??= document.body.appendChild(Object.assign(document.createElement("div"), { className: "cover", ariaHidden: "true" }));
  const el = panel, w = innerWidth, h = innerHeight, o = { p: 0 };
  gsap.killTweensOf(el);
  gsap.set(el, { yPercent: 0, autoAlpha: 1, clipPath: aperture(slug, 0, w, h, at.x / w, at.y / h) });
  gsap.to(o, { p: 1, duration: 0.26, ease: "power1.in", onUpdate: () => { el.style.clipPath = aperture(slug, o.p, w, h, at.x / w, at.y / h); },
    onComplete: () => { el.style.clipPath = "none"; change(); safety = window.setTimeout(uncover, 2500); } });
}
/** Between two pages that open on the skyline: no cover. The words go, the camera travels (src/stage). */
let flying = 0;
export const onPicture = () => [...document.querySelectorAll(".sees")].some((el) => { const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > innerHeight * 0.55; });
export function fly(change: () => void) {
  if (flying || covering) return;
  document.documentElement.classList.add("flying");
  flying = window.setTimeout(() => { change(); flying = window.setTimeout(land, 1500); }, 300);
}
const land = () => { clearTimeout(flying); flying = 0; document.documentElement.classList.remove("flying"); };
/** Called once the new route has rendered. */
export function uncover() {
  if (flying) land();
  if (!covering || !panel) return;
  covering = false;
  window.clearTimeout(safety);
  gsap.to(panel, { yPercent: -100, duration: 0.42, ease: "power3.out", onComplete: () => { gsap.set(panel, { autoAlpha: 0 }); } });
}
