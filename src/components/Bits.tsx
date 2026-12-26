import type { ReactNode } from "react";

/** A line of display type that can rise from behind its baseline. Whole lines only, so Arabic shaping is never broken. */
export const Line = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`ln ${className}`}><span className="ln-i">{children}</span></span>
);
export const Arrow = () => (
  <svg className="arr" viewBox="0 0 20 12" fill="none" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" /></svg>
);
/** The feather mark, drawn from the real logo's alpha so it can take any colour. */
export const Mark = ({ className = "" }: { className?: string }) => <span className={`mark ${className}`} aria-hidden="true" />;
export const Ltr = ({ children }: { children: ReactNode }) => <span className="ltr">{children}</span>;

/** The two buttons that move a row (lib/rail.ts). Away when the whole row is in sight. */
export const Arrows = ({ end, move, back, next }: { end: [boolean, boolean]; move: (d: number) => void; back: string; next: string }) => end[0] && end[1] ? null : (
  <div className="fd-go">
    <button type="button" className="is-back" disabled={end[0]} aria-label={back} onClick={() => move(-1)}><Arrow /></button>
    <button type="button" disabled={end[1]} aria-label={next} onClick={() => move(1)}><Arrow /></button>
  </div>
);
