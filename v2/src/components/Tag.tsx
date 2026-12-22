import { useEffect, useRef, type ReactNode } from "react";
import { live, tags, type Tag as T } from "../lib/stage";
/** Something in the page that follows a point of the 3D model. */
export default function Tag({ kind, id, children, className = "" }: { kind: T["kind"]; id: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = { el: ref.current!, kind, id }; tags.add(t); live.wake(); return () => { tags.delete(t); }; }, [kind, id]);
  return <div ref={ref} className={`tag is-${kind} ${className}`} data-id={id} style={{ visibility: "hidden" }}>{children}</div>;
}
