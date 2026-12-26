import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n";
import { prefersReducedMotion } from "./motion";

/** How far a card stands from the start of its row, whichever way the page reads. */
export const offset = (row: HTMLElement, card: Element) => {
  const a = row.getBoundingClientRect(), b = card.getBoundingClientRect(), s = getComputedStyle(row), pad = parseFloat(s.paddingInlineStart);
  return s.direction === "rtl" ? b.right - a.right + pad : b.left - a.left - pad;
};

/**
 * A row that is swiped, scrolled, or moved with two arrows. `key`: what stands in it; when that changes the row starts over, at the card `start` names if there is one.
 * All its photographs are fetched when the visitor comes within a screen of it, so that no card is empty when it is swiped in.
 */
export function useRail(key: string, start?: () => string, onAt?: (slug: string) => void) {
  const rail = useRef<HTMLUListElement>(null), [end, setEnd] = useState<[boolean, boolean]>([true, false]), { lang } = useI18n();
  const move = (d: number) => {
    const el = rail.current!, far = [...el.children].map((c) => Math.abs(offset(el, c)) * Math.sign(offset(el, c) * (lang === "ar" ? -1 : 1))), page = el.clientWidth * 0.72;
    const to = d > 0 ? Math.max(...far.filter((x) => x > 8 && x <= page), Math.min(...far.filter((x) => x > 8), page)) : Math.min(...far.filter((x) => x < -8 && x >= -page), Math.max(...far.filter((x) => x < -8), -page));
    el.scrollBy({ left: to * (lang === "ar" ? -1 : 1), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  useEffect(() => {
    const el = rail.current!, slug = start?.(), li = slug && el.querySelector(`[data-slug="${slug}"]`);
    el.scrollLeft = 0; if (li) el.scrollBy({ left: offset(el, li), behavior: "instant" });
    let id = 0;
    const read = () => {
      id = 0; const x = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth; setEnd([x < 8, x > max - 8]);
      onAt?.(x < 8 ? "" : ([...el.children].find((c) => Math.abs(offset(el, c)) < c.clientWidth / 2) as HTMLElement | undefined)?.dataset.slug ?? "");
    };
    const on = () => { id ||= requestAnimationFrame(read); };
    read(); el.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    const fetchAll = () => el.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && window.scrollY > 0) { near.disconnect(); fetchAll(); } }, { rootMargin: "100% 0px" });
    const go = () => near.observe(el);
    if (window.scrollY > 0) go(); else window.addEventListener("scroll", go, { passive: true, once: true });
    return () => { cancelAnimationFrame(id); near.disconnect(); window.removeEventListener("scroll", go); el.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [key, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return { rail, end, move };
}
