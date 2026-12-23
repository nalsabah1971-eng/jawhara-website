import { useEffect, useRef, type ReactNode } from "react";
import { useI18n } from "../lib/i18n";
import { onBoxes } from "../stage/bus";

/** Links or buttons that lie exactly over the seven towers, in the order of `figures`, wherever the camera has put them. `hold`: the camera is among the towers. */
export default function Hits({ children, off, hold, className = "" }: { children: ReactNode; off?: boolean; hold?: () => boolean; className?: string }) {
  const { t } = useI18n(), box = useRef<HTMLDivElement>(null), held = useRef(hold); held.current = hold;
  useEffect(() => {
    const f = (b: Float32Array) => {
      if (held.current?.()) return;
      const els = box.current?.children; if (!els) return;
      let floor = 0; for (let i = 0; i < els.length; i++) floor = Math.max(floor, b[i * 4 + 1] + b[i * 4 + 3]);
      for (let i = 0; i < els.length; i++) { const s = (els[i] as HTMLElement).style; s.transform = `translate(${b[i * 4].toFixed(1)}px, ${b[i * 4 + 1].toFixed(1)}px)`; s.width = `${b[i * 4 + 2].toFixed(1)}px`; s.height = `${(floor - b[i * 4 + 1]).toFixed(1)}px`; }
    };
    onBoxes(f); return () => onBoxes(f, true);
  }, []);
  return <div className={`sky-hits ${off ? "" : "is-on"} ${className}`} ref={box} role="group" aria-label={t.map.select} inert={off}>{children}</div>;
}
