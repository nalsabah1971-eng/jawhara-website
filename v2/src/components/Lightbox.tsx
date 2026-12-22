import { useEffect, useRef, useState } from "react";
import { AnimatePresence, domAnimation, LazyMotion, m, useReducedMotion } from "motion/react";
import { asset, pub } from "@shared/media";
import { hold } from "../lib/scroll";
import { num, useWords } from "../lib/use";
import Icon from "./Icon";
export function useBox(ids: string[]) { const [at, set] = useState<number | null>(null); return { ids, at, open: set, close: () => set(null), move: (d: number) => set((i) => (i === null ? i : (i + d + ids.length) % ids.length)) }; }
export default function Lightbox({ box }: { box: ReturnType<typeof useBox> }) {
  const { w, pick, dir, lang } = useWords(), { at, ids } = box, ref = useRef<HTMLDivElement>(null), from = useRef<Element | null>(null), calm = useReducedMotion(), way = useRef(1), on = at !== null, swipe = useRef<number | null>(null);
  const go = (d: number) => { way.current = d; box.move(d); }, act = useRef({ go, close: box.close }); act.current = { go, close: box.close };
  useEffect(() => {
    if (!on) return; from.current = document.activeElement; hold(true); ref.current?.focus();
    const key = (e: KeyboardEvent) => { const s = dir === "rtl" ? -1 : 1; if (e.key === "Escape") act.current.close(); if (e.key === "ArrowRight") act.current.go(s); if (e.key === "ArrowLeft") act.current.go(-s); if (e.key === "Tab" && ref.current) { const b = [...ref.current.querySelectorAll("button")], i = b.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } };
    document.addEventListener("keydown", key); return () => { document.removeEventListener("keydown", key); hold(false); (from.current as HTMLElement | null)?.focus({ preventScroll: true }); };
  }, [on, dir]);
  const a = on ? asset(ids[at]) : null, x = dir === "rtl" ? -1 : 1;
  return (
    <LazyMotion features={domAnimation}><AnimatePresence>{a && on && (
      <m.div className="box" ref={ref} role="dialog" aria-modal="true" aria-label={pick(a.alt)} tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: calm ? 0 : 0.3 }}
        onPointerDown={(e) => { swipe.current = e.clientX; }} onPointerUp={(e) => { const d = swipe.current === null ? 0 : e.clientX - swipe.current; swipe.current = null; if (Math.abs(d) > 50) go((d < 0 ? 1 : -1) * x); }}>
        <m.img key={ids[at]} src={pub(`${a.base}-${a.widths[a.widths.length - 1]}.webp`)} alt={pick(a.alt)} draggable={false} initial={calm ? false : { opacity: 0, x: 60 * way.current * x }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} style={{ backgroundColor: a.color, aspectRatio: a.ratio }} />
        <p>{pick(a.alt)}<span>{num(lang, `${at + 1} / ${ids.length}`)}</span></p>
        <div><button type="button" onClick={() => go(-1)} aria-label={w.gallery.prev}><Icon n="back" flip /></button><button type="button" onClick={() => go(1)} aria-label={w.gallery.next}><Icon n="go" flip /></button><button type="button" onClick={box.close} aria-label={w.gallery.close}><Icon n="x" /></button></div>
      </m.div>)}</AnimatePresence></LazyMotion>
  );
}
