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
