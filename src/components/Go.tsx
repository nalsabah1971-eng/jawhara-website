import type { ComponentProps, MouseEvent } from "react";
import { Link, useLocation, useNavigate, useResolvedPath } from "react-router-dom";
import { cover, fly, onPicture } from "../lib/transition";
import { prefersReducedMotion } from "../lib/motion";
import { toneOf } from "../stage/useStage";

/** Internal link. The next page opens over the current one through its aperture (lib/transition.ts). */
export default function Go({ onClick, ...props }: ComponentProps<typeof Link>) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const to = useResolvedPath(props.to);
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
    if (to.pathname.replace(/\/$/, "") === pathname.replace(/\/$/, "")) return; // same page: plain hash / query change
    e.preventDefault();
    if (toneOf(to.pathname) && document.querySelector(".stage.is-live") && onPicture()) { fly(() => navigate(props.to)); return; }
    const slug = /\/towers\/([^/]+)/.exec(to.pathname)?.[1];
    const r = e.currentTarget.getBoundingClientRect(), key = e.detail === 0; // a keyboard "click" has no position
    cover(slug, key ? { x: r.left + r.width / 2, y: Math.min(Math.max(r.top + r.height / 2, 0), innerHeight) } : { x: e.clientX, y: e.clientY }, () => navigate(props.to));
  };
  return <Link {...props} onClick={go} />;
}
