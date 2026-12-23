import { gsap } from "./motion";

/** Page transition: a sheet of stone rises over the page, the route changes behind it, and it goes on up. Short, and the same everywhere. */
let panel: HTMLDivElement | null = null;
let covering = false;
let safety = 0;

export function cover(change: () => void) {
  if (covering) return;
  covering = true;
  panel ??= document.body.appendChild(Object.assign(document.createElement("div"), { className: "cover", ariaHidden: "true" }));
  gsap.killTweensOf(panel);
  gsap.fromTo(panel, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.34, ease: "power3.inOut", onComplete: () => { change(); safety = window.setTimeout(uncover, 2500); } });
}
/** Called once the new route has rendered. */
export function uncover() {
  if (!covering || !panel) return;
  covering = false;
  window.clearTimeout(safety);
  gsap.to(panel, { yPercent: -100, duration: 0.5, ease: "power3.inOut", onComplete: () => { gsap.set(panel, { autoAlpha: 0 }); } });
}
