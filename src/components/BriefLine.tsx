import { useEffect, useRef, useState } from "react";
import { districts, spacePhrases } from "../data/site";
import type { District, SpaceType } from "../data/types";
import { useI18n } from "../lib/i18n";
import { isSet, NONE, type Need } from "../lib/need";

interface Props { need: Need; onNeed: (n: Need) => void; onEnter?: () => void }

/** The leasing filter as a sentence: "We are looking for [office space] in [Sharq], about [250] m²". */
export default function BriefLine({ need, onNeed, onEnter }: Props) {
  const { t, pick, lang } = useI18n(), h = t.home, l = t.leasing;
  return (
    <div className="bline display" role="group" aria-label={h.leaseTitle}>
      <span>{h.lineA}</span>{" "}
      <Pick label={l.step1} value={need.space} onChange={(v) => onNeed({ ...need, space: v as SpaceType | "" })} any={h.anySpace} options={Object.entries(spacePhrases).map(([k, v]) => [k, pick(v)])} />{" "}
      <span>{h.lineB}</span>{" "}
      <span className="bkeep"><Pick label={l.step2} value={need.district} onChange={(v) => onNeed({ ...need, district: v as District | "" })} any={h.anyDistrict} options={Object.entries(districts).map(([k, v]) => [k, pick(v)])} />{lang === "ar" ? "،" : ","}</span>{" "}
      <span className="barea">{l.areaA}{" "}
        <input inputMode="numeric" enterKeyHint="search" autoComplete="off" maxLength={5} placeholder={lang === "ar" ? "٢٥٠" : "250"} aria-label={l.areaLabel} value={need.area} onChange={(e) => onNeed({ ...need, area: e.target.value.replace(/[^0-9٠-٩]/g, "") })} onKeyDown={(e) => { if (e.key === "Enter" && onEnter) { e.preventDefault(); e.currentTarget.blur(); onEnter(); } }} />{" "}{l.areaB}
        <button type="button" className={`bclear ${isSet(need) ? "is-on" : ""}`} tabIndex={isSet(need) ? 0 : -1} aria-hidden={!isSet(need)} aria-label={l.clear} title={l.clear} onClick={() => onNeed(NONE)}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.2" /></svg></button>
      </span>
    </div>
  );
}

/**
 * A word of the sentence that can be changed. It is a real <select>: on a phone it opens the phone's own wheel, and the
 * keyboard and screen readers use it as they use any other. Only the mouse gets the list drawn here.
 */
export function Pick({ label, value, onChange, any, options }: { label: string; value: string; onChange: (v: string) => void; any: string; options: string[][] }) {
  const [open, setOpen] = useState<null | { up: boolean; end: boolean; max: number }>(null);
  const box = useRef<HTMLSpanElement>(null), select = useRef<HTMLSelectElement>(null), mouse = useRef(false);
  const all = [["", any], ...options];
  useEffect(() => {
    if (!open) return;
    const at = scrollY, away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(null); }, moved = () => { if (Math.abs(scrollY - at) > 60) setOpen(null); };
    addEventListener("pointerdown", away); addEventListener("scroll", moved, { passive: true });
    return () => { removeEventListener("pointerdown", away); removeEventListener("scroll", moved); };
  }, [open]);
  const toggle = () => {
    if (open) { setOpen(null); return; }
    const r = box.current!.getBoundingClientRect(), high = all.length * 46 + 24, wide = 300, above = r.top - 132 /* clear of the navigation */, below = innerHeight - r.bottom - 36, up = below < high && above > below;
    setOpen({ up, max: Math.max(140, up ? above : below), end: document.documentElement.dir === "rtl" ? r.right < wide : innerWidth - r.left < wide });
  };
  return (
    <span className={`bpick ${open ? "is-open" : ""}`} ref={box}>
      <span aria-hidden="true">{options.find(([k]) => k === value)?.[1] ?? any}</span>
      <select ref={select} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => setOpen(null)}
        onPointerDown={(e) => { mouse.current = e.pointerType === "mouse"; }}
        onMouseDown={(e) => { if (!mouse.current || e.button !== 0) return; e.preventDefault(); select.current!.focus({ preventScroll: true }); toggle(); }}
        onKeyDown={() => setOpen(null)}>
        {all.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {open && (
        <span className={`bpanel ${open.up ? "is-up" : ""} ${open.end ? "is-end" : ""}`} aria-hidden="true" data-lenis-prevent style={{ maxHeight: open.max }}>
          {all.map(([k, v]) => <span key={k} className={k === value ? "is-on" : ""} onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(k); setOpen(null); }}>{v}</span>)}
        </span>
      )}
    </span>
  );
}
