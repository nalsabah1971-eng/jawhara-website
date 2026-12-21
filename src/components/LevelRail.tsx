import { useEffect, useRef } from "react";
import { useI18n } from "../lib/i18n";

/** Scroll position read as a lift indicator: ground floor at the top of the page, level 07 at the end. */
export default function LevelRail() {
  const { t } = useI18n();
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (num.current) num.current.textContent = String(Math.round(p * 7)).padStart(2, "0");
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    update();
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="rail" aria-hidden="true">
      <span className="rail-label">{t.level}</span>
      <span className="rail-num num" ref={num}>00</span>
      <span className="rail-track"><span className="rail-bar" ref={bar} /></span>
      <span className="rail-max num">07</span>
    </div>
  );
}
