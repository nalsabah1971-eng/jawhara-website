import type { ComponentProps, MouseEvent } from "react";
import { Link, useLocation, useNavigate, useResolvedPath } from "react-router-dom";
import { cover } from "../lib/transition";
import { prefersReducedMotion } from "../lib/motion";

/** Internal link. The next page comes in behind a short cover (lib/transition.ts). */
export default function Go({ onClick, ...props }: ComponentProps<typeof Link>) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const to = useResolvedPath(props.to);
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
    if (to.pathname.replace(/\/$/, "") === pathname.replace(/\/$/, "")) return; // same page: plain hash / query change
    e.preventDefault();
    cover(() => navigate(props.to));
  };
  return <Link {...props} onClick={go} />;
}
