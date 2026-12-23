import { useEffect, useLayoutEffect, type DependencyList } from "react";
import { landings } from "../data/landings";
import { stripLang } from "../lib/i18n";
import { ask, see, type Want } from "./bus";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
let leaving = 0;
/** The page's picture. Kept for a moment after the page goes, so that the next page can take the camera over where it is. */
export function useStage(w: Want, deps: DependencyList) {
  useIso(() => { clearTimeout(leaving); ask(w); }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useIso(() => {
    clearTimeout(leaving);
    // The picture rests while no part of the page is open on to it.
    const open = new Set<Element>(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? open.add(e.target) : open.delete(e.target))); see(open.size > 0); });
    document.querySelectorAll(".sees").forEach((el) => io.observe(el)); see(true);
    return () => { io.disconnect(); leaving = window.setTimeout(() => ask(null), 900); };
  }, []);
}
/** Is the first screen of this address dark or light? Known before the picture is there, so that the words are right from the first paint. */
export function toneOf(path: string): "dark" | "light" | "" {
  const p = stripLang(path).replace(/\/$/, "") || "/", tower = /^\/towers\/([^/]+)$/.exec(p)?.[1];
  if (tower) return /salwa|pearl/.test(tower) ? "dark" : "light";
  if (p === "/privacy") return "";
  return p === "/portfolio" || p === "/leasing" || landings.some((l) => p === `/${l.slug}`) ? "light" : "dark";
}
