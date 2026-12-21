import { gsap } from "./motion";

/** Page transition: one panel rises to cover, the route changes behind it, then it leaves upwards. */
let panel: HTMLDivElement | null = null;
let covering = false;
export const isCovering = () => covering;

export function cover(background: string, change: () => void) {
  if (covering) return;
  covering = true;
  panel ??= document.body.appendChild(Object.assign(document.createElement("div"), { className: "cover", ariaHidden: "true" }));
  panel.style.background = background;
  gsap.killTweensOf(panel);
  gsap.fromTo(panel, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.5, ease: "power3.inOut", onComplete: () => { change(); safety = window.setTimeout(uncover, 4000); } });
}
let safety = 0;
/** Called once the new route has rendered. */
export function uncover() {
  if (!covering || !panel) return;
  covering = false;
  window.clearTimeout(safety);
  gsap.to(panel, { yPercent: -100, duration: 0.7, delay: 0.05, ease: "power3.inOut", onComplete: () => { gsap.set(panel, { autoAlpha: 0 }); } });
}
