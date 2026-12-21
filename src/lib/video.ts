import { pub } from "./media";
import manifest from "../data/video.manifest.json";

export interface Chapter { slug: string; start: number; end: number }
export interface Clip { base: string; duration: number; sources: string[]; chapters?: Chapter[] }

const m = manifest as unknown as { loops: Record<string, Clip>; film: Clip | null; intro?: Clip | null };
export const loopFor = (name: string): Clip | null => m.loops[name] ?? null;
export const film = (): Clip | null => m.film;
export const intro = (): Clip | null => m.intro ?? null;
export const heroFilm = (): Clip | null => (m as { hero?: Clip | null }).hero ?? null;

/** Background video is an enhancement: never on reduced motion or data-saver connections. */
export function videoAllowed() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? ""));
}
export const isSmall = () => window.matchMedia("(max-width: 899.98px)").matches;

/** Attach sources only once the element is near the viewport; play while visible, pause when not. */
export function lazyVideo(video: HTMLVideoElement, clip: Clip, onState?: (playing: boolean) => void) {
  let attached = false;
  let userPaused = false;
  const attach = () => {
    if (attached) return;
    attached = true;
    const add = (src: string, type: string) => { const s = document.createElement("source"); s.src = src; s.type = type; video.appendChild(s); };
    if (isSmall()) add(`${pub(clip.base)}-540.mp4`, "video/mp4");
    else { add(`${pub(clip.base)}-720.webm`, "video/webm"); add(`${pub(clip.base)}-720.mp4`, "video/mp4"); }
    video.load();
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { attach(); if (!userPaused) video.play().catch(() => {}); }
    else video.pause();
  }, { rootMargin: "200px 0px", threshold: 0.01 });
  io.observe(video);
  const sync = () => onState?.(!video.paused);
  video.addEventListener("play", sync); video.addEventListener("pause", sync);
  return {
    toggle() { if (video.paused) { userPaused = false; attach(); video.play().catch(() => {}); } else { userPaused = true; video.pause(); } },
    dispose() { io.disconnect(); video.removeEventListener("play", sync); video.removeEventListener("pause", sync); video.pause(); video.removeAttribute("src"); video.innerHTML = ""; video.load(); },
  };
}
