import type { ReactNode } from "react";

/** Word-level split for reveal animation. Whole words only, so Arabic shaping is never broken. */
export function Words({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={`words ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span className="w"><span className="wi">{w}</span></span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

export const Arrow = () => (
  <svg className="arr" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

export const ArrowUpRight = () => (
  <svg className="arr" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 13 13 3M5 3h8v8" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/** The feather mark, drawn from the real logo's alpha so it can take any colour. */
export const Mark = ({ className = "" }: { className?: string }) => <span className={`mark ${className}`} aria-hidden="true" />;

export function Ltr({ children }: { children: ReactNode }) {
  return <span className="ltr num">{children}</span>;
}
